import test from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile, open, unlink, access } from "node:fs/promises";
import { compileFunction } from "node:vm";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { basename, dirname, resolve, join } from "node:path";
import { once } from "node:events";
import express from "express";
import { uploadImages } from "../server/middleware/imgUploadMiddleware.js";
import { removeTemporaryImages } from "../server/services/mediaService.js";
import { createError } from "../server/utils/createError.js";
import { createSlug } from "../server/utils/slug.js";
import { isValidBlockFormatting } from "../shared/postFormatting.js";

// Dependencies giả: không import MySQL pool, không gọi Cloudinary thật.
async function load(path, dependencies, names) {
    dependencies = { isValidBlockFormatting, ...dependencies };
    const source = (await readFile(new URL(path, import.meta.url), "utf8"))
        .replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;[ \t]*\r?\n/gm, "")
        .replace(/^export /gm, "");
    return compileFunction(`${source}\nreturn {${names}};`, Object.keys(dependencies))(...Object.values(dependencies));
}

const assets = [0, 1, 2].map((n) => ({ publicId: `test-${n}`, src: `https://example.com/${n}.jpg` }));
async function fixture(options = {}) {
    const events = [];
    const connection = {};
    const api = await load("../server/services/postService.js", {
        createError, createSlug, warn() {},
        findImagesByIds: async () => [{ id: "99", src: "https://example.com/old.jpg" }],
        async uploadPostImages() { events.push("upload"); return assets.slice(0, options.count ?? 3); },
        async createImage(input, conn) {
            assert.equal(conn, connection);
            events.push({ media: input });
            if (options.mediaError) throw options.mediaError;
            return { mediaId: String(events.filter((item) => item.media).length), src: input.src };
        },
        async createPost(input, conn) {
            assert.equal(conn, connection);
            events.push({ post: input });
            if (options.postError) throw options.postError;
            return { insertId: 7 };
        },
        async withPostTransaction(work) {
            events.push("begin");
            try {
                const result = await work(connection);
                if (options.commitError) throw options.commitError;
                events.push("commit");
                return result;
            } catch (error) { events.push("rollback"); throw error; }
        },
        async removeCloudinaryImages(items) { events.push({ cleanup: items }); },
    }, "createDraftPost");
    return { ...api, events };
}

test("Creation saves cover + inline images + post in the same transaction", async () => {
    const { createDraftPost, events } = await fixture();
    const content = { version: 1, blocks: [{ type: "paragraph", text: "Story" }] };
    const result = await createDraftPost("1", { title: "Story", content }, { cover: [{}], images: [{}, {}] });
    assert.equal(events[0], "upload");
    assert.equal(events[1], "begin");
    assert.equal(events.at(-1), "commit");
    const saved = events.find((item) => item.post).post;
    assert.equal(saved.coverMediaId, "1");
    const stored = JSON.parse(saved.content);
    assert.equal(stored.blocks[1].layout, "gallery");
    assert.deepEqual(stored.blocks[1].images.map((image) => image.mediaId), ["2", "3"]);
    assert.equal(stored.blocks[1].images[0].src, undefined);
    assert.equal(result.image, assets[0].src);
    assert.equal(result.content.blocks[1].images[1].src, assets[2].src);
    assert.equal(content.blocks.length, 1); // Không mutate input.
});

test("One image is cover only; two images produce one normal inline block", async () => {
    for (const count of [1, 2]) {
        const { createDraftPost } = await fixture({ count });
        const result = await createDraftPost("1", { title: "Story" }, { cover: [{}], images: Array(count - 1).fill({}) });
        assert.equal(result.content.blocks.length, count - 1);
        if (count === 2) assert.equal(result.content.blocks[0].layout, "normal");
    }
});

test("Images sent without cover stay inline and never become the thumbnail automatically", async () => {
    const { createDraftPost, events } = await fixture({ count: 2 });
    const result = await createDraftPost("1", { title: "Story" }, { images: [{}, {}] });
    assert.equal(result.image, null);
    assert.equal(events.find((event) => event.post).post.coverMediaId, null);
    assert.equal(result.content.blocks[0].layout, "gallery");
    assert.equal(result.content.blocks[0].images.length, 2);
});

test("Existing content images keep their resolved URLs when new files are added", async () => {
    const { createDraftPost } = await fixture({ count: 1 });
    const result = await createDraftPost("1", { title: "Story", content: {
        version: 1, blocks: [{ type: "images", layout: "normal", images: [{ mediaId: "99", alt: "Old" }] }],
    } }, { cover: [{}] });
    assert.equal(result.content.blocks[0].images[0].src, "https://example.com/old.jpg");
});

test("Invalid fields or unavailable media do not start uploads or writes", async () => {
    const { createDraftPost, events } = await fixture();
    for (const input of [{ title: " " }, { title: "Story", authorId: "99" }, { title: "Story", content: null }, {
        title: "Story", content: { version: 1, blocks: [{ type: "images", layout: "normal", images: [{ mediaId: "999", alt: "" }] }] },
    }]) await assert.rejects(createDraftPost("1", input, { cover: [{}] }), { code: "INVALID_POST_DATA" });
    assert.deepEqual(events, []);
});

test("Metadata failure, post failure and slug exhaustion roll back and clean cloud assets", async () => {
    for (const options of [
        { mediaError: new Error("Metadata failed") },
        { postError: new Error("Post failed") },
        { postError: Object.assign(new Error("Duplicate"), { code: "ER_DUP_ENTRY", sqlMessage: "key 'uq_posts_slug'" }) },
    ]) {
        const { createDraftPost, events } = await fixture(options);
        await assert.rejects(createDraftPost("1", { title: "Story" }, { cover: [{}] }));
        assert.equal(events.at(-2), "rollback");
        assert.deepEqual(events.at(-1), { cleanup: assets });
        assert.ok(!events.includes("commit"));
    }
});

test("An uncertain commit preserves cloud assets for reconciliation", async () => {
    const error = Object.assign(new Error("Commit disconnected"), { preserveUploadedImages: true });
    const { createDraftPost, events } = await fixture({ commitError: error });
    await assert.rejects(createDraftPost("1", { title: "Story" }, { cover: [{}] }), (caught) => caught === error);
    assert.ok(!events.some((item) => item.cleanup));
});

test("Transaction commits only after work; every failure releases the connection", async () => {
    for (const failure of [null, "begin", "work", "commit"]) {
        const events = [];
        const connection = Object.fromEntries(["beginTransaction", "commit", "rollback"].map((method) => [method, async () => {
            events.push(method);
            if ((failure === "begin" && method === "beginTransaction") || failure === method) throw new Error(failure);
        }]));
        connection.release = () => events.push("release");
        const { withPostTransaction } = await load("../server/models/postModel.js", {
            db: { getConnection: async () => connection }, createError, warn() {},
        }, "withPostTransaction");
        const run = withPostTransaction(async () => { events.push("work"); if (failure === "work") throw new Error("work"); return 7; });
        if (failure) {
            await assert.rejects(run, (error) => Boolean(error.preserveUploadedImages) === (failure === "commit"));
            assert.ok(events.includes("rollback"));
        } else assert.equal(await run, 7);
        assert.equal(events.at(-1), "release");
    }
});

test("Post and image Models use the supplied transaction, parameterize values and keep BIGINT IDs as strings", async () => {
    const queries = [];
    const connection = { async execute(sql, values) {
        queries.push({ sql, values });
        return /SELECT/.test(sql) ? [[{ mediaId: "9007199254740993", src: "https://example.com/x.jpg" }]] : [{ insertId: 7 }];
    } };
    const { createImage } = await load("../server/models/mediaModel.js", {}, "createImage");
    const { createPost } = await load("../server/models/postModel.js", {}, "createPost");
    const image = await createImage({ uploadedBy: "1", publicId: "public-id", src: "https://example.com/x.jpg", alt: "Title" }, connection);
    assert.equal(image.mediaId, "9007199254740993");
    await createPost({ authorId: "1", title: "Title", slug: "title", content: "{}", coverMediaId: image.mediaId }, connection);
    assert.deepEqual(queries.at(-1).values, ["1", "Title", "title", null, "{}", image.mediaId]);
    assert.match(queries.at(-1).sql, /cover_media_id/);
});

async function mediaFixture(upload, destroy = async () => ({ result: "ok" })) {
    const warnings = [];
    const api = await load("../server/services/mediaService.js", {
        open, unlink, basename, dirname, resolve, tmpdir, randomUUID,
        cloudinary: { config: () => ({ cloud_name: "test", api_key: "test", api_secret: "test" }), uploader: { upload, destroy } },
        warn: (message) => warnings.push(message),
    }, "uploadPostImages,removeCloudinaryImages");
    return { ...api, warnings };
}

test("Cloudinary workers wait for in-flight uploads before cleaning failed batches, including timed-out IDs", async (t) => {
    const path = join(tmpdir(), `go-donkey-image-${randomUUID()}`);
    await writeFile(path, Buffer.from([0xff, 0xd8, 0xff, 0, 0]));
    t.after(() => unlink(path));
    const attempted = [], deleted = [];
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    const api = await mediaFixture(async (_, options) => {
        attempted.push(options.public_id);
        if (attempted.length === 1) { await gate; throw new Error("Timeout after upload"); }
        release();
        return { secure_url: "https://example.com/x.jpg" };
    }, async (id) => { deleted.push(id); return { result: "ok" }; });
    await assert.rejects(api.uploadPostImages(Array(3).fill({ path, size: 5 })), { uploadStatus: 502 });
    assert.deepEqual(deleted.sort(), attempted.sort());
});

test("Invalid magic bytes reject all files before any cloud upload", async (t) => {
    const path = join(tmpdir(), `go-donkey-image-${randomUUID()}`);
    await writeFile(path, "not an image");
    t.after(() => unlink(path));
    const api = await mediaFixture(() => assert.fail("Must not upload"));
    await assert.rejects(api.uploadPostImages([{ path, size: 12 }]), { uploadStatus: 400 });
});

test("Cleanup retries failures and logs IDs that still need manual reconciliation", async () => {
    let attempts = 0;
    const api = await mediaFixture(() => {}, async () => { attempts++; throw new Error("Unavailable"); });
    const results = await api.removeCloudinaryImages([{ publicId: "test-pending" }]);
    assert.equal(attempts, 2);
    assert.match(api.warnings[0], /test-pending/);
    assert.deepEqual(results, [{ publicId: "test-pending", success: false }]);
});

test("Cloud deletion treats already-missing assets as success and invalidates CDN copies", async () => {
    const api = await mediaFixture(() => {}, async (id, options) => {
        assert.equal(id, "already-deleted");
        assert.equal(options.invalidate, true);
        return { result: "not found" };
    });
    assert.deepEqual(await api.removeCloudinaryImages([{ publicId: "already-deleted" }]), [
        { publicId: "already-deleted", success: true },
    ]);
});

test("Multipart creation parses fields, rejects malformed/duplicate JSON, enforces limits, and always removes temp files", async (t) => {
    const files = [];
    let calls = 0;
    const { createPost } = await load("../server/controllers/postController.js", {
        async removeTemporaryImages(uploaded = []) {
            files.push(...(Array.isArray(uploaded) ? uploaded : Object.values(uploaded).flat()).map((file) => file.path));
            await removeTemporaryImages(uploaded);
        },
        async createDraftPost(_, input, uploaded) {
            calls++;
            assert.equal(input.title, "Story");
            assert.deepEqual(input.content, { version: 1, blocks: [] });
            assert.equal(typeof uploaded, "object");
            return { id: "7", status: "draft" };
        },
        createError,
    }, "createPost");
    const app = express();
    app.use(express.json({ limit: "16kb" }));
    app.post("/posts", (req, res, next) => { req.auth = { id: "1" }; next(); }, uploadImages, createPost);
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const url = `http://127.0.0.1:${server.address().port}/posts`;
    for (const [content, expected] of [[JSON.stringify({ version: 1, blocks: [] }), 201], ["{bad", 400], ["duplicate", 400]]) {
        const body = new FormData();
        body.append("title", "Story");
        body.append("content", content);
        if (content === "duplicate") body.append("content", "{}");
        body.append("images", new Blob(["test-image"]), "image.jpg");
        const response = await fetch(url, { method: "POST", body });
        assert.equal(response.status, expected);
        assert.equal(response.headers.get("cache-control"), "no-store");
        await response.json();
    }
    assert.equal(calls, 1);
    const jsonResponse = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Story", content: { version: 1, blocks: [] } }),
    });
    assert.equal(jsonResponse.status, 201);
    await jsonResponse.json();
    assert.equal(calls, 2);
    // Response có thể tới trước finally; đợi một lượt event loop cho unlink hoàn tất.
    await new Promise((resolve) => setImmediate(resolve));
    for (const path of files) await assert.rejects(access(path), { code: "ENOENT" });
    const tooLarge = new FormData();
    tooLarge.append("title", "Story");
    tooLarge.append("images", new Blob([new Uint8Array(5 * 1024 * 1024 + 1)]), "large.jpg");
    assert.equal((await fetch(url, { method: "POST", body: tooLarge })).status, 413);
    const tooMany = new FormData();
    for (let i = 0; i < 6; i++) tooMany.append("images", new Blob(["x"]), "x.jpg");
    assert.equal((await fetch(url, { method: "POST", body: tooMany })).status, 400);
    const longField = new FormData();
    longField.append("title", "a".repeat(16 * 1024 + 1));
    assert.equal((await fetch(url, { method: "POST", body: longField })).status, 413);
    const malformed = await fetch(url, {
        method: "POST", headers: { "Content-Type": "multipart/form-data" }, body: "missing boundary",
    });
    assert.equal(malformed.status, 400);
    assert.equal((await malformed.json()).message, "Invalid multipart body");
});

test("Rollback failure discards the connection instead of returning it to the pool", async () => {
    let discarded = false;
    const connection = {
        async beginTransaction() {},
        async rollback() { throw new Error("Disconnected"); },
        release() { assert.fail("Must not reuse connection with unconfirmed rollback"); },
        destroy() { discarded = true; },
    };
    const { withPostTransaction } = await load("../server/models/postModel.js", {
        db: { getConnection: async () => connection }, warn() {},
    }, "withPostTransaction");
    const failure = new Error("Write failed");
    await assert.rejects(withPostTransaction(async () => { throw failure; }), (error) => error === failure);
    assert.equal(discarded, true);
});

test("Create route authenticates and authorizes before limiter, multipart parser and controller; standalone upload is removed", async () => {
    const routes = [];
    const dependencies = {
        Router: () => ({ get() {}, patch() {}, delete() {}, post(path, ...steps) { routes.push({ path, steps }); } }),
        listPosts() {}, listAdminPosts() {}, getPost() {}, getAdminPost() {}, updatePost() {}, createPost() {}, deletePost() {}, likePost() {}, identifyVisitor() {},
        rateLimit: () => "limiter", requireAuth() {}, requireAdmin() {}, uploadImages() {},
    };
    let source = await readFile(new URL("../server/routes/postRoutes.js", import.meta.url), "utf8");
    source = source.replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;?[ \t]*\r?\n/gm, "").replace(/export default router\s*;/, "");
    compileFunction(source, Object.keys(dependencies))(...Object.values(dependencies));
    assert.equal(routes.length, 2); // Create và public Like là hai POST riêng.
    assert.equal(routes[0].path, "/");
    assert.deepEqual(routes[0].steps, [dependencies.requireAuth, dependencies.requireAdmin, "limiter", dependencies.uploadImages, dependencies.createPost]);
});

test("Controller returns safe upload failures or forwards DB errors and cleans temp files in every case", async () => {
    let failure;
    let cleanups = 0;
    const { createPost } = await load("../server/controllers/postController.js", {
        createDraftPost: async () => { throw failure; },
        removeTemporaryImages: async () => { cleanups++; }, createError,
    }, "createPost");
    for (const status of [400, 502, 503, 409, 500]) {
        failure = status === 409 ? createError("Internal info", "POST_SLUG_CONFLICT")
            : status === 500 ? new Error("Sensitive DB details")
            : Object.assign(new Error("Safe upload error"), { uploadStatus: status });
        const res = { set() {}, status(value) { this.statusCode = value; return this; }, json(value) { this.body = value; } };
        let forwarded;
        await createPost({ auth: { id: "1" }, body: {}, is: () => false }, res, (error) => { forwarded = error; });
        if (status === 500) assert.equal(forwarded, failure);
        else {
            assert.equal(res.statusCode, status);
            assert.ok(!JSON.stringify(res.body).includes("Internal info"));
        }
    }
    assert.equal(cleanups, 5);
});
