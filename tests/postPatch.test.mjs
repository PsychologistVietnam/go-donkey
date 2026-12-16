import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compileFunction } from "node:vm";
import { createError } from "../server/utils/createError.js";
import { isValidBlockFormatting } from "../shared/postFormatting.js";
import { createSlug } from "../server/utils/slug.js";
import express from "express";
import { once } from "node:events";
import { access } from "node:fs/promises";
import { uploadImages } from "../server/middleware/imgUploadMiddleware.js";
import { removeTemporaryImages } from "../server/services/mediaService.js";

// Thay dependencies, không import connection pool và không kết nối database chính.
async function load(path, dependencies, exports) {
    dependencies = { isValidBlockFormatting, ...dependencies };
    const source = (await readFile(new URL(path, import.meta.url), "utf8"))
        .replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;[ \t]*\r?\n/gm, "")
        .replace(/^export /gm, "");
    return compileFunction(`${source}\nreturn {${exports}};`, Object.keys(dependencies))(
        ...Object.values(dependencies)
    );
}

const original = {
    id: "2", authorId: "1", title: "Old title", slug: "old-title", excerpt: "Summary",
    content: JSON.stringify({ version: 1, blocks: [{ type: "paragraph", text: "Original text" }] }),
    status: "draft", publishedAt: null, image: "https://example.com/cover.jpg", imageAlt: "Cover"
};

async function serviceFixture({ post = original, failure = null } = {}) {
    const writes = [];
    let stored = structuredClone(post);
    const api = await load("../server/services/postService.js", {
        createError, createSlug,
        async findPostById() { return stored; },
        async updatePostById(id, changes) {
            if (failure) throw failure;
            writes.push({ id, changes: { ...changes } });
            if (stored) stored = { ...stored, ...changes };
            return { affectedRows: 0 }; // Không dùng affectedRows để suy ra bài không tồn tại.
        },
        async findImagesByIds() { return [{ id: "12", src: "https://example.com/12.jpg" }]; },
    }, "updatePost");
    return { ...api, writes };
}

test("Title-only PATCH preserves slug, content, status, author and cover", async () => {
    const { updatePost, writes } = await serviceFixture();
    const result = await updatePost("2", { title: "  New title  " });
    assert.deepEqual(writes, [{ id: "2", changes: { title: "New title" } }]);
    assert.equal(result.title, "New title");
    for (const field of ["slug", "excerpt", "status", "authorId", "image", "publishedAt"]) {
        assert.equal(result[field], original[field]);
    }
    assert.deepEqual(result.content, JSON.parse(original.content));
});

test("An explicit null clears excerpt; an explicit slug is normalized", async () => {
    const { updatePost, writes } = await serviceFixture();
    const result = await updatePost("2", { excerpt: null, slug: "\u0110\u00e0 L\u1ea1t!" });
    assert.deepEqual(writes[0].changes, { excerpt: null, slug: "da-lat" });
    assert.equal(result.title, original.title);
    assert.equal(result.excerpt, null);
    assert.equal(result.slug, "da-lat");
});

test("Content is serialized for SQL and image URLs are resolved for the response", async () => {
    const { updatePost, writes } = await serviceFixture();
    const content = { version: 1, blocks: [{ type: "images", layout: "normal", images: [{ mediaId: "12", alt: "Road" }] }] };
    const result = await updatePost("2", { content });
    assert.deepEqual(writes[0].changes, { content: JSON.stringify(content) });
    assert.equal(result.content.blocks[0].images[0].src, "https://example.com/12.jpg");
    assert.equal(content.blocks[0].images[0].src, undefined);
});

test("Rejects bad or forbidden fields before invoking the update Model", async () => {
    const { updatePost, writes } = await serviceFixture();
    const invalid = [
        null, [], {}, { authorId: "99" }, { cover_media_id: "12" },
        JSON.parse('{"__proto__":{}}'), { constructor: "x" },
        { title: null }, { title: " " }, { title: "a".repeat(256) },
        { slug: "!!!" }, { slug: 42 }, { excerpt: false }, { excerpt: "a".repeat(2001) },
        { content: null }, { content: { version: 2, blocks: [] } },
        { status: "deleted" }, { status: ["published"] }, { title: undefined }
    ];
    for (const input of invalid) {
        await assert.rejects(updatePost("2", input), { code: "INVALID_POST_DATA" });
    }
    await assert.rejects(updatePost("0", { title: "New" }), { code: "INVALID_POST_ID" });
    assert.equal(writes.length, 0);
});

test("Rejects missing media before updating the post", async () => {
    const { updatePost, writes } = await serviceFixture();
    await assert.rejects(updatePost("2", {
        content: { version: 1, blocks: [{ type: "images", layout: "normal", images: [{ mediaId: "99", alt: "Missing" }] }] }
    }), { code: "INVALID_POST_DATA" });
    assert.equal(writes.length, 0);
});

test("Returns null for a missing post; unchanged values still return the post", async () => {
    const missing = await serviceFixture({ post: null });
    assert.equal(await missing.updatePost("999", { title: "New" }), null);
    const existing = await serviceFixture();
    assert.equal((await existing.updatePost("2", { title: original.title })).id, "2");
});

test("Maps only slug conflicts and preserves other database errors", async () => {
    const duplicate = Object.assign(new Error("Duplicate"), {
        code: "ER_DUP_ENTRY", sqlMessage: "Duplicate entry for key 'posts.uq_posts_slug'"
    });
    const conflict = await serviceFixture({ failure: duplicate });
    await assert.rejects(conflict.updatePost("2", { slug: "taken" }), { code: "POST_SLUG_CONFLICT" });
    const failure = Object.assign(new Error("Connection lost"), { code: "ECONNRESET" });
    const broken = await serviceFixture({ failure });
    await assert.rejects(broken.updatePost("2", { title: "New" }), (error) => error === failure);
});

test("Model generates only supplied assignments with parameterized values", async () => {
    const queries = [];
    const model = await load("../server/models/postModel.js", {
        createError,
        db: { async execute(sql, parameters) { queries.push({ sql, parameters }); return [{ affectedRows: 1 }]; } }
    }, "updatePostById");
    const title = "A title with ' quotes and ? placeholders";
    await model.updatePostById("2", { title });
    assert.deepEqual(queries[0], {
        sql: "UPDATE posts SET title = ? WHERE id = ?", parameters: [title, "2"]
    });
    await model.updatePostById("2", { content: "{}", excerpt: null });
    assert.deepEqual(queries[1].parameters, ["{}", null, "2"]);
    assert.doesNotMatch(queries[1].sql, /published_at|status|slug|title/);
    for (const status of ["draft", "published", "archived"]) {
        await model.updatePostById("2", { status });
        const query = queries.at(-1);
        assert.match(query.sql, /published_at = CASE/);
        assert.match(query.sql, /AND published_at IS NULL THEN UTC_TIMESTAMP\(\)/);
        assert.match(query.sql, /ELSE published_at END/);
        assert.deepEqual(query.parameters, [status, status, "2"]);
    }
    const count = queries.length;
    for (const input of [{}, null, { title: undefined }, { author_id: "99" }, { "title = NULL --": "x" }]) {
        await assert.rejects(model.updatePostById("2", input), { code: "INVALID_POST_DATA" });
    }
    assert.equal(queries.length, count);
});

function response() {
    return {
        headers: {},
        set(name, value) { this.headers[name] = value; },
        status(value) { this.statusCode = value; return this; },
        json(value) { this.body = value; return this; }
    };
}

test("Controller returns safe status codes and no-store", async () => {
    let outcome = original;
    const controller = await load("../server/controllers/postController.js", {
        async updatePostService() { if (outcome instanceof Error) throw outcome; return outcome; },
        removeTemporaryImages: async () => {}, createError,
    }, "updatePost");
    for (const [value, expected] of [
        [original, 200], [null, 404],
        [createError("Internal details", "INVALID_POST_DATA"), 400],
        [createError("Internal details", "INVALID_POST_ID"), 400],
        [createError("Internal details", "POST_SLUG_CONFLICT"), 409]
    ]) {
        outcome = value;
        const res = response();
        await controller.updatePost({ params: { id: "2" }, body: {}, auth: { id: "1" }, is: () => false }, res, assert.fail);
        assert.equal(res.statusCode, expected);
        assert.equal(res.headers["Cache-Control"], "no-store");
        assert.ok(!JSON.stringify(res.body).includes("Internal details"));
    }
    outcome = new Error("DB details");
    let forwarded;
    await controller.updatePost({ params: { id: "2" }, body: {}, auth: { id: "1" }, is: () => false }, response(), (error) => { forwarded = error; });
    assert.equal(forwarded, outcome);
});

test("PATCH route checks authentication and Admin role before the Controller", async () => {
    const auth = () => {};
    const admin = () => {};
    const handler = () => {};
    let handlers;
    let source = await readFile(new URL("../server/routes/postRoutes.js", import.meta.url), "utf8");
    source = source.replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;?[ \t]*\r?\n/gm, "").replace(/export default router\s*;/, "");
    const limiter = () => {};
    const parser = () => {};
    const dependencies = {
        Router: () => ({ get() {}, post() {}, delete() {}, patch(path, ...steps) { assert.equal(path, "/:id"); handlers = steps; } }),
        listPosts() {}, listAdminPosts() {}, getPost() {}, createPost() {}, getAdminPost() {}, deletePost() {}, updatePost: handler, likePost() {}, identifyVisitor() {},
        rateLimit: () => limiter, requireAuth: auth, requireAdmin: admin,
        uploadImages: parser,
    };
    compileFunction(source, Object.keys(dependencies))(...Object.values(dependencies));
    assert.deepEqual(handlers, [auth, admin, limiter, parser, handler]);
});

async function imageFixture({ missing = false, fail = false, uncertainCommit = false } = {}) {
    let stored = missing ? null : { ...structuredClone(original), coverMediaId: "10" };
    const media = new Map([["10", { id: "10", src: original.image }], ["12", { id: "12", src: "https://example.com/12.jpg" }]]);
    const events = [];
    const writes = [];
    const connection = {};
    let nextId = 20;
    const api = await load("../server/services/postService.js", {
        createError, createSlug, warn() {},
        findPostById: async () => structuredClone(stored),
        findImagesByIds: async (ids) => ids.map((id) => media.get(id)).filter(Boolean),
        async uploadPostImages(files) {
            events.push("upload");
            return files.map((_, index) => ({ publicId: `new-${index}`, src: `https://example.com/new-${index}.jpg` }));
        },
        async createImage(input, conn) {
            assert.equal(conn, connection);
            assert.equal(input.uploadedBy, "1");
            const row = { mediaId: String(nextId++), src: input.src };
            media.set(row.mediaId, { id: row.mediaId, src: row.src });
            return row;
        },
        async updatePostById(id, changes, conn) {
            assert.equal(conn, connection);
            if (fail) throw new Error("SQL failure");
            writes.push({ ...changes });
            stored = { ...stored, ...changes };
            if (changes.coverMediaId) {
                stored.image = media.get(changes.coverMediaId).src;
                stored.imageAlt = stored.title;
            }
        },
        async withPostTransaction(work) {
            events.push("begin");
            const before = structuredClone(stored);
            try {
                const result = await work(connection);
                if (uncertainCommit) throw Object.assign(new Error("Commit disconnected"), { preserveUploadedImages: true });
                events.push("commit");
                return result;
            } catch (error) { stored = before; events.push("rollback"); throw error; }
        },
        async removeCloudinaryImages(assets) { events.push({ cleanup: assets.map((asset) => asset.publicId) }); },
    }, "updatePost");
    return { ...api, events, writes };
}

test("Cover-only PATCH replaces cover/thumbnail without writing title, content or status; old cloud assets are retained", async () => {
    const { updatePost, writes, events } = await imageFixture();
    const result = await updatePost("2", {}, { cover: [{}] }, "1");
    assert.deepEqual(writes, [{ coverMediaId: "20" }]);
    assert.equal(result.image, "https://example.com/new-0.jpg");
    assert.equal(result.title, original.title);
    assert.equal(result.status, original.status);
    assert.deepEqual(result.content, JSON.parse(original.content));
    assert.deepEqual(events, ["upload", "begin", "commit"]);
});

test("Inline-only PATCH appends one image or gallery and never replaces cover", async () => {
    for (const count of [1, 3]) {
        const { updatePost, writes } = await imageFixture();
        const result = await updatePost("2", {}, { images: Array(count).fill({}) }, "1");
        assert.deepEqual(Object.keys(writes[0]), ["content"]);
        assert.equal(result.image, original.image);
        assert.equal(result.content.blocks[0].text, "Original text");
        const block = result.content.blocks[1];
        assert.equal(block.layout, count === 1 ? "normal" : "gallery");
        assert.equal(block.images.length, count);
        assert.equal(block.images[0].src, "https://example.com/new-0.jpg");
        assert.equal(JSON.parse(writes[0].content).blocks[1].images[0].src, undefined);
    }
});

test("PATCH can change text, cover and inline images together in one transaction", async () => {
    const { updatePost, writes } = await imageFixture();
    const result = await updatePost("2", {
        title: "New title", status: "published", content: { version: 1, blocks: [{ type: "paragraph", text: "New text" }] },
    }, { cover: [{}], images: [{}] }, "1");
    assert.equal(writes.length, 1);
    assert.equal(result.title, "New title");
    assert.equal(result.status, "published");
    assert.equal(result.image, "https://example.com/new-0.jpg");
    assert.equal(result.content.blocks[0].text, "New text");
    assert.equal(result.content.blocks[1].images[0].src, "https://example.com/new-1.jpg");
});

test("Unknown posts and invalid requests never upload; empty PATCH and replaceCover flag are rejected", async () => {
    const missing = await imageFixture({ missing: true });
    assert.equal(await missing.updatePost("999", {}, { cover: [{}] }, "1"), null);
    assert.deepEqual(missing.events, []);
    const existing = await imageFixture();
    for (const [input, files] of [
        [{}, {}], [{ replaceCover: true }, { cover: [{}] }],
        [{}, { cover: [{}, {}] }], [{}, { images: Array(6).fill({}) }],
        [{}, { other: [{}] }], [{ coverMediaId: "12" }, {}],
    ]) await assert.rejects(existing.updatePost("2", input, files, "1"), { code: "INVALID_POST_DATA" });
    assert.deepEqual(existing.events, []);
});

test("PATCH failures roll back and clean only newly uploaded assets; uncertain commits preserve assets", async () => {
    for (const uncertainCommit of [false, true]) {
        const api = await imageFixture({ fail: !uncertainCommit, uncertainCommit });
        await assert.rejects(api.updatePost("2", {}, { cover: [{}], images: [{}] }, "1"));
        assert.ok(api.events.includes("rollback"));
        const cleanup = api.events.find((item) => item.cleanup);
        if (uncertainCommit) assert.equal(cleanup, undefined);
        else assert.deepEqual(cleanup.cleanup, ["new-0", "new-1"]);
    }
});

test("Real multipart PATCH accepts cover-only, images-only, mixed fields and JSON; invalid requests clean temp files", async (t) => {
    const api = await imageFixture();
    const paths = [];
    const { updatePost } = await load("../server/controllers/postController.js", {
        createError, updatePostService: api.updatePost,
        async removeTemporaryImages(files = {}) {
            paths.push(...Object.values(files).flat().map((file) => file.path));
            await removeTemporaryImages(files);
        },
    }, "updatePost");
    const app = express();
    app.use(express.json());
    app.patch("/posts/:id", (req, res, next) => { req.auth = { id: "1" }; next(); }, uploadImages, updatePost);
    app.use((error, req, res, next) => { void next; res.status(500).json({ success: false }); });
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const url = `http://127.0.0.1:${server.address().port}/posts/2`;
    for (const field of ["cover", "images"]) {
        const body = new FormData();
        body.append(field, new Blob(["mock-image"]), "test.jpg");
        const response = await fetch(url, { method: "PATCH", body });
        assert.equal(response.status, 200);
        assert.equal(response.headers.get("cache-control"), "no-store");
        assert.equal((await response.json()).success, true);
    }
    const mixed = new FormData();
    mixed.append("title", "Updated title");
    mixed.append("slug", "updated-title");
    mixed.append("excerpt", "Updated excerpt");
    mixed.append("status", "draft");
    mixed.append("content", '{"version":1,"blocks":[]}');
    mixed.append("cover", new Blob(["mock-cover"]), "cover.jpg");
    mixed.append("images", new Blob(["mock-inline"]), "inline.jpg");
    const response = await fetch(url, { method: "PATCH", body: mixed });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).post.content.blocks[0].images.length, 1);
    for (const [value, duplicate] of [["{bad", false], ["{}", true]]) {
        const body = new FormData();
        body.append("content", value);
        if (duplicate) body.append("content", "{}");
        body.append("cover", new Blob(["mock-image"]), "test.jpg");
        assert.equal((await fetch(url, { method: "PATCH", body })).status, 400);
    }
    const duplicateCover = new FormData();
    duplicateCover.append("cover", new Blob(["x"]), "x.jpg");
    duplicateCover.append("cover", new Blob(["y"]), "y.jpg");
    assert.equal((await fetch(url, { method: "PATCH", body: duplicateCover })).status, 400);
    const empty = await fetch(url, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: "{}",
    });
    assert.equal(empty.status, 400);
    await empty.json();
    await new Promise((resolve) => setImmediate(resolve));
    for (const path of paths) await assert.rejects(access(path), { code: "ENOENT" });
});

test("Frontend helpers send cover and images under separate fields, and preserve JSON-only PATCH values", async () => {
    const calls = [];
    const api = await load("../client/src/pages/blog/postApi.js", {
        async fetch(url, options) {
            calls.push({ url, ...options });
            return { ok: true, json: async () => ({ post: { id: "2" } }) };
        },
    }, "createPost,updatePost");
    const cover = new Blob(["cover"]);
    const image = new Blob(["inline"]);
    await api.updatePost("2", {}, { cover }, "test-token");
    assert.equal(calls[0].url, "/posts/2");
    assert.equal(calls[0].method, "PATCH");
    assert.equal(calls[0].body.getAll("cover").length, 1);
    assert.equal(calls[0].body.getAll("images").length, 0);
    assert.equal(calls[0].headers["Content-Type"], undefined);
    await api.createPost({ title: "Story", content: { version: 1, blocks: [] } }, { cover, images: [image] }, "test-token");
    assert.equal(calls[1].method, "POST");
    assert.equal(calls[1].body.getAll("cover").length, 1);
    assert.equal(calls[1].body.getAll("images").length, 1);
    await api.updatePost("2", { excerpt: null }, {}, "test-token");
    assert.equal(calls[2].headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(calls[2].body), { excerpt: null });
});
