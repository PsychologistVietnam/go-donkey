import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compileFunction } from "node:vm";
import { createError } from "../server/utils/createError.js";
import { isValidBlockFormatting } from "../shared/postFormatting.js";

// Không import MySQL pool hoặc gọi Cloudinary thật. Mọi thao tác xóa dùng dữ liệu trong RAM.
async function load(path, dependencies, names) {
    dependencies = { isValidBlockFormatting, ...dependencies };
    const source = (await readFile(new URL(path, import.meta.url), "utf8"))
        .replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;[ \t]*\r?\n/gm, "")
        .replace(/^export /gm, "");
    return compileFunction(`${source}\nreturn {${names}};`, Object.keys(dependencies))(...Object.values(dependencies));
}

const paragraph = { type: "paragraph", text: "Keep this text" };
const imageBlock = (ids) => ({
    type: "images", layout: ids.length === 1 ? "normal" : "gallery",
    images: ids.map((mediaId) => ({ mediaId, alt: "Image" })),
});
const serialized = (...blocks) => JSON.stringify({ version: 1, blocks });

async function fixture(options = {}) {
    const events = [];
    let post = options.missing ? null : {
        id: "2", coverMediaId: "10", status: "published", content: serialized(paragraph, imageBlock(["10", "20"])),
    };
    if (options.noImages && post) {
        post.coverMediaId = null;
        post.content = serialized(paragraph);
    }
    const related = [{ id: "3", coverMediaId: "30", content: serialized(paragraph, imageBlock(["30"])) }];
    const assets = options.noImages ? [] : [{ id: "10", publicId: "cover" }, { id: "20", publicId: "inline" }];
    let metadataDeleted = false;
    let cloudFailure = options.cloudFailure ?? false;
    let dbFailure = options.dbFailure ?? false;
    let metadataFailure = options.metadataFailure ?? false;
    const connection = {};
    const api = await load("../server/services/postService.js", {
        createError,
        async withPostTransaction(work) {
            const before = structuredClone({ post, metadataDeleted });
            events.push("begin");
            try { const result = await work(connection); events.push("commit"); return result; }
            catch (error) {
                ({ post, metadataDeleted } = before);
                events.push("rollback");
                throw error;
            }
        },
        async findPostById(id) { assert.equal(id === "2" || id === "999", true); return structuredClone(post); },
        async findImageAssetsByIds(ids) {
            assert.deepEqual(new Set(ids), new Set(options.noImages ? [] : ["10", "20"]));
            return options.missingMetadata ? assets.slice(0, 1) : assets;
        },
        updatePostById() { assert.fail("DELETE must not archive posts or update another post"); },
        async removeCloudinaryImages(items) {
            assert.deepEqual(events, []); // Chưa mở transaction hoặc thay đổi MySQL khi gọi Cloudinary.
            assert.equal(post.status, "published");
            assert.equal(metadataDeleted, false); // publicId vẫn còn nếu cần retry.
            events.push({ cloud: items });
            return items.map((asset) => ({ ...asset, success: !cloudFailure }));
        },
        async deletePostById(id, conn) {
            assert.equal(conn, connection);
            if (dbFailure) throw new Error("DB delete failed");
            events.push("deletePost"); post = null;
        },
        async deleteImageAssetsByIds(ids, conn) {
            assert.equal(conn, connection);
            if (metadataFailure) throw new Error("Metadata delete failed");
            events.push({ deleteMetadata: ids }); metadataDeleted = true;
        },
    }, "deletePost");
    return {
        ...api, events,
        state: () => ({ post, related, metadataDeleted }),
        recover: () => { cloudFailure = false; dbFailure = false; metadataFailure = false; events.length = 0; },
    };
}

test("DELETE removes the post and its own cover/inline assets without archiving or editing another post", async () => {
    const api = await fixture();
    const related = structuredClone(api.state().related);
    assert.deepEqual(await api.deletePost("2"), { id: "2", deletedImages: 2 });
    const state = api.state();
    assert.equal(state.post, null);
    assert.equal(state.metadataDeleted, true);
    assert.deepEqual(state.related, related);
    assert.equal(api.events.filter((event) => event.cloud).length, 1);
    assert.deepEqual(api.events.find((event) => event.cloud).cloud.map((asset) => asset.publicId), ["cover", "inline"]);
});

test("Invalid IDs and missing posts do not invoke cloud deletion", async () => {
    const api = await fixture({ missing: true });
    await assert.rejects(api.deletePost("0"), { code: "INVALID_POST_ID" });
    await assert.rejects(api.deletePost("2 OR 1=1"), { code: "INVALID_POST_ID" });
    assert.deepEqual(api.events, []);
    assert.equal(await api.deletePost("999"), null);
    assert.ok(!api.events.some((event) => event.cloud));
});

test("A text-only post can be deleted without affecting other posts", async () => {
    const api = await fixture({ noImages: true });
    const related = structuredClone(api.state().related);
    assert.deepEqual(await api.deletePost("2"), { id: "2", deletedImages: 0 });
    assert.deepEqual(api.state().related, related);
});

test("Frontend DELETE helper requires an Admin token, sends no upload body and surfaces failed cleanup", async () => {
    let responseStatus = true;
    const api = await load("../client/src/pages/blog/postApi.js", {
        async fetch(url, options) {
            assert.equal(url, "/posts/2");
            assert.equal(options.method, "DELETE");
            assert.equal(options.headers.Authorization, "Bearer test-token");
            assert.equal(options.body, undefined);
            return { ok: responseStatus, json: async () => responseStatus
                ? { success: true, id: "2", deletedImages: 2 }
                : { success: false, message: "Retry DELETE" } };
        },
    }, "deletePost");
    await assert.rejects(api.deletePost("2", ""), /Admin login required/);
    assert.equal((await api.deletePost("2", "test-token")).deletedImages, 2);
    responseStatus = false;
    await assert.rejects(api.deletePost("2", "test-token"), /Retry DELETE/);
});

test("Missing metadata is rejected before any cloud or database deletion", async () => {
    const api = await fixture({ missingMetadata: true });
    await assert.rejects(api.deletePost("2"), { code: "POST_DELETE_CONFLICT" });
    assert.equal(api.state().post.status, "published");
    assert.deepEqual(api.events, []);
});

test("Cloud failure reports an error without changing MySQL or setting archived", async () => {
    const api = await fixture({ cloudFailure: true });
    await assert.rejects(api.deletePost("2"), { code: "POST_DELETE_INCOMPLETE" });
    assert.equal(api.state().post.status, "published");
    assert.equal(api.state().metadataDeleted, false);
    assert.ok(!api.events.includes("deletePost"));
    assert.ok(!api.events.includes("begin"));
    api.recover();
    assert.deepEqual(await api.deletePost("2"), { id: "2", deletedImages: 2 });
    assert.equal(api.state().post, null);
});

test("Final DB failure rolls back the post/metadata deletion; the same DELETE can be retried", async () => {
    const api = await fixture({ dbFailure: true });
    await assert.rejects(api.deletePost("2"), /DB delete failed/);
    assert.equal(api.state().post.status, "published");
    assert.equal(api.state().metadataDeleted, false);
    assert.equal(api.events.at(-1), "rollback");
    api.recover();
    assert.deepEqual(await api.deletePost("2"), { id: "2", deletedImages: 2 });
});

test("Metadata failure rolls back the post deletion in the same transaction", async () => {
    const api = await fixture({ metadataFailure: true });
    await assert.rejects(api.deletePost("2"), /Metadata delete failed/);
    assert.equal(api.state().post.id, "2");
    assert.equal(api.state().metadataDeleted, false);
    assert.equal(api.events.at(-1), "rollback");
});

test("Models delete only the supplied post and image IDs using parameterized queries", async () => {
    const calls = [];
    const conn = { async execute(sql, values) { calls.push({ sql, values }); return [[]]; } };
    const media = await load("../server/models/mediaModel.js", { db: conn },
        "findImageAssetsByIds,deleteImageAssetsByIds");
    const post = await load("../server/models/postModel.js", { db: conn }, "deletePostById");
    for (const method of Object.values(media)) await method([], conn);
    assert.equal(calls.length, 0);
    await media.findImageAssetsByIds(["10", "20"], conn);
    assert.match(calls.at(-1).sql, /cloudinary_public_id AS publicId/);
    await post.deletePostById("2", conn);
    assert.deepEqual(calls.at(-1), { sql: "DELETE FROM posts WHERE id = ?", values: ["2"] });
    await media.deleteImageAssetsByIds(["10", "20"], conn);
    assert.match(calls.at(-1).sql, /resource_type = 'image' AND id IN \(\?, \?\)/);
    assert.deepEqual(calls.at(-1).values, ["10", "20"]);
});

test("Controller returns 200/400/404/409/502, no-store and forwards unexpected DB failures", async () => {
    let outcome;
    const { deletePost } = await load("../server/controllers/postController.js", {
        async deletePostService() { if (outcome instanceof Error) throw outcome; return outcome; },
    }, "deletePost");
    for (const [value, status] of [
        [{ id: "2", deletedImages: 2 }, 200], [null, 404],
        [createError("Invalid post ID", "INVALID_POST_ID"), 400],
        [createError("Conflict", "POST_DELETE_CONFLICT"), 409],
        [createError("Retry deletion", "POST_DELETE_INCOMPLETE"), 502],
    ]) {
        outcome = value;
        const res = { headers: {}, set(name, value) { this.headers[name] = value; },
            status(value) { this.statusCode = value; return this; }, json(value) { this.body = value; } };
        await deletePost({ params: { id: "2" } }, res, assert.fail);
        assert.equal(res.statusCode, status);
        assert.equal(res.headers["Cache-Control"], "no-store");
        assert.equal(res.body.success, status === 200);
    }
    outcome = new Error("Sensitive DB details");
    let forwarded;
    await deletePost({ params: { id: "2" } }, { set() {} }, (error) => { forwarded = error; });
    assert.equal(forwarded, outcome);
});

test("DELETE route requires authentication and Admin role, and does not parse file uploads", async () => {
    let handlers;
    const dependencies = {
        Router: () => ({ get() {}, post() {}, patch() {}, delete(path, ...steps) { assert.equal(path, "/:id"); handlers = steps; } }),
        listPosts() {}, listAdminPosts() {}, getPost() {}, getAdminPost() {}, updatePost() {}, createPost() {}, deletePost() {}, likePost() {}, identifyVisitor() {},
        rateLimit: () => () => {}, requireAuth() {}, requireAdmin() {}, uploadImages() {},
    };
    let source = await readFile(new URL("../server/routes/postRoutes.js", import.meta.url), "utf8");
    source = source.replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;?[ \t]*\r?\n/gm, "").replace(/export default router\s*;/, "");
    compileFunction(source, Object.keys(dependencies))(...Object.values(dependencies));
    assert.deepEqual(handlers, [dependencies.requireAuth, dependencies.requireAdmin, dependencies.deletePost]);
});
