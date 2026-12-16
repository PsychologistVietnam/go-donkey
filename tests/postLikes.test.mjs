import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compileFunction } from "node:vm";
import { once } from "node:events";
import express from "express";
import { createError } from "../server/utils/createError.js";
import { isValidBlockFormatting } from "../shared/postFormatting.js";
import { hashVisitorId } from "../server/utils/visitorIdentity.js";
import { identifyVisitor } from "../server/middleware/visitorMiddleware.js";

// Đọc source thật, thay dependencies để không import pool và không truy cập DB chính.
async function load(path, dependencies, exports) {
    dependencies = { isValidBlockFormatting, ...dependencies };
    const source = (await readFile(new URL(path, import.meta.url), "utf8"))
        .replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;?[ \t]*\r?\n/gm, "")
        .replace(/^export /gm, "");
    return compileFunction(`${source}\nreturn {${exports}};`, Object.keys(dependencies))(...Object.values(dependencies));
}

const likedCookie = "a".repeat(64);
const otherCookie = "b".repeat(64);
const post = {
    id: "2", slug: "published-story", title: "Published story",
    content: JSON.stringify({ version: 1, blocks: [{ type: "paragraph", text: "Story text" }] }),
};

async function fixture() {
    const queries = [];
    const models = await load("../server/models/postLikeModel.js", {
        db: { async execute(sql, parameters) {
            queries.push({ sql, parameters });
            assert.match(sql.trim(), /^SELECT/); // GET tuyệt đối không được ghi lượt like.
            if (sql.includes("COUNT(*)")) return [[{ likeCount: "2" }]];
            const [postId, hash] = parameters;
            return [postId === "2" && hash.equals(hashVisitorId(likedCookie)) ? [{ 1: 1 }] : []];
        } },
    }, "countLikesByPostId,hasLikedPost");
    const service = await load("../server/services/postService.js", {
        ...models, createError,
        findPublishedPost: async (slug) => slug === post.slug ? structuredClone(post) : null,
        addLike() { assert.fail("Reading post must not add a like"); },
        findImagesByIds() { assert.fail("No images in this fixture"); },
    }, "getPublishedPost");
    const controller = await load("../server/controllers/postController.js", service, "getPost");
    return { ...models, ...service, ...controller, queries };
}

test("Model looks up a visitor using both primary-key columns and returns a boolean", async () => {
    const api = await fixture();
    const hash = hashVisitorId(likedCookie);
    assert.equal(await api.hasLikedPost("2", hash), true);
    assert.equal(await api.hasLikedPost("2", hashVisitorId(otherCookie)), false);
    assert.match(api.queries[0].sql, /post_id = \? AND visitor_hash = \?/);
    assert.match(api.queries[0].sql, /LIMIT 1/);
    assert.deepEqual(api.queries[0].parameters, ["2", hash]);
});

test("Published post includes current visitor's liked state and preserves count/content", async () => {
    const api = await fixture();
    const liked = await api.getPublishedPost(post.slug, hashVisitorId(likedCookie));
    const unliked = await api.getPublishedPost(post.slug, hashVisitorId(otherCookie));
    assert.equal(liked.liked, true);
    assert.equal(unliked.liked, false);
    assert.equal(liked.likeCount, 2);
    assert.equal(unliked.likeCount, 2);
    assert.deepEqual(liked.content, JSON.parse(post.content));
    assert.equal(liked.visitorHash, undefined);
    assert.ok(!JSON.stringify(liked).includes(likedCookie));
});

test("Missing/draft posts do not query visitor likes, and invalid inputs are rejected", async () => {
    const api = await fixture();
    const hash = hashVisitorId(likedCookie);
    assert.equal(await api.getPublishedPost("draft-story", hash), null);
    assert.equal(api.queries.length, 0);
    await assert.rejects(api.getPublishedPost("", hash), { code: "INVALID_SLUG" });
    for (const invalid of [undefined, "hex-string", Buffer.alloc(31), Buffer.alloc(33)]) {
        await assert.rejects(api.getPublishedPost(post.slug, invalid), { code: "INVALID_VISITOR" });
    }
    assert.equal(api.queries.length, 0);
});

test("GET with cookie returns true/false per visitor; no cookie creates identity without adding likes", async (t) => {
    const api = await fixture();
    const app = express();
    app.get("/posts/:slug", identifyVisitor, api.getPost);
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const url = `http://127.0.0.1:${server.address().port}/posts/${post.slug}`;
    for (const [cookie, expected] of [[likedCookie, true], [otherCookie, false]]) {
        const response = await fetch(url, { headers: { Cookie: `gd_visitor=${cookie}` } });
        assert.equal(response.status, 200);
        assert.equal(response.headers.get("cache-control"), "no-store");
        assert.equal(response.headers.get("set-cookie"), null);
        const data = await response.json();
        assert.equal(data.post.liked, expected);
        assert.equal(data.post.likeCount, 2);
    }
    const fresh = await fetch(url);
    assert.equal(fresh.status, 200);
    assert.match(fresh.headers.get("set-cookie"), /gd_visitor=[a-f0-9]{64};/);
    assert.match(fresh.headers.get("set-cookie"), /HttpOnly/);
    assert.equal((await fresh.json()).post.liked, false);
    const missing = await fetch(url.replace(post.slug, "not-found"));
    assert.equal(missing.status, 404);
    assert.equal(missing.headers.get("cache-control"), "no-store");
});

test("Database errors are forwarded instead of inventing liked: false", async () => {
    const failure = new Error("Database unavailable");
    const { hasLikedPost } = await load("../server/models/postLikeModel.js", {
        db: { execute: async () => { throw failure; } },
    }, "hasLikedPost");
    await assert.rejects(hasLikedPost("2", hashVisitorId(likedCookie)), (error) => error === failure);
});

test("Frontend like helper sends the cookie with an empty POST and accepts only confirmed server counts", async () => {
    const api = await load("../client/src/pages/blog/postApi.js", {
        async fetch(url, options) {
            assert.equal(url, "/posts/a%2Fb/like");
            assert.equal(options.method, "POST");
            assert.equal(options.credentials, "same-origin");
            assert.equal(options.cache, "no-store");
            assert.equal(options.body, undefined);
            return { ok: true, json: async () => ({ success: true, liked: true, likeCount: 8 }) };
        },
    }, "likePost");
    assert.deepEqual(await api.likePost("a/b"), { liked: true, likeCount: 8 });
});

test("Frontend distinguishes rate limiting and rejects malformed successful responses", async () => {
    let response = { ok: false, status: 429 };
    const api = await load("../client/src/pages/blog/postApi.js", { fetch: async () => response }, "likePost");
    await assert.rejects(api.likePost("story"), { status: 429 });
    for (const data of [
        { success: true, liked: false, likeCount: 2 },
        { success: true, liked: true, likeCount: -1 },
        { success: true, liked: true, likeCount: "2" },
        { success: true, liked: true, likeCount: 1.5 },
    ]) {
        response = { ok: true, json: async () => data };
        await assert.rejects(api.likePost("story"), /Invalid like response/);
    }
});
