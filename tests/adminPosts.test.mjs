import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compileFunction } from "node:vm";
import { once } from "node:events";
import express, { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { createError } from "../server/utils/createError.js";
import { requireAdmin } from "../server/middleware/roleMiddleware.js";
import { isValidBlockFormatting } from "../shared/postFormatting.js";

// Thay dependencies để kiểm tra source thật mà không mở connection đến DB chính.
async function load(path, dependencies, names) {
  dependencies = { isValidBlockFormatting, ...dependencies };
  const source = (await readFile(new URL(path, import.meta.url), "utf8"))
    .replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;?[ \t]*\r?\n/gm, "")
    .replace(/^export default .+;?\s*$/gm, "")
    .replace(/^export /gm, "");
  return compileFunction(`${source}\nreturn {${names}};`, Object.keys(dependencies))(...Object.values(dependencies));
}

test("Admin list model uses bounded parameters and retains all statuses without returning content", async () => {
  const queries = [];
  const model = await load("../server/models/postModel.js", {
    db: { async execute(sql, parameters) {
      queries.push({ sql, parameters });
      return [sql.includes("COUNT(*)") ? [{ total: "14" }] : [{ id: "1", status: "draft" }]];
    } },
  }, "findAdminPosts,countAdminPosts");
  assert.equal((await model.findAdminPosts(12, 12))[0].status, "draft");
  assert.equal(await model.countAdminPosts(), 14);
  assert.deepEqual(queries[0].parameters, [12, 12]);
  assert.match(queries[0].sql, /LIMIT \? OFFSET \?/);
  assert.doesNotMatch(queries[0].sql, /WHERE|p\.content/);
});

test("Admin pagination rejects invalid queries before touching models", async () => {
  const calls = [];
  const service = await load("../server/services/postService.js", {
    createError,
    findAdminPosts: async (...args) => { calls.push(args); return [{ id: "1", status: "draft" }]; },
    countAdminPosts: async () => 14,
  }, "listAdminPosts");
  for (const page of ["0", "-1", "1.5", "1001", ["1"], "1 OR 1=1"]) {
    await assert.rejects(service.listAdminPosts(page, "12"), { code: "INVALID_PAGINATION" });
  }
  await assert.rejects(service.listAdminPosts("1", "51"), { code: "INVALID_PAGINATION" });
  assert.equal(calls.length, 0);
  const result = await service.listAdminPosts("2", "12");
  assert.deepEqual(calls, [[12, 12]]);
  assert.deepEqual(result.pagination, { page: 2, limit: 12, total: 14, totalPages: 2 });
});

test("Actual route protects /posts/admin and matches it ahead of public slug", async (t) => {
  let reads = 0;
  const { requireAuth } = await load("../server/middleware/authMiddleware.js", {
    verifyAccessToken: async (token) => ({ sub: token === "admin-fixture" ? "1" : "2" }),
    findByID: async () => ({ username: "fixture", is_active: 1 }),
    findRolesByUserID: async (id) => [id === "1" ? "admin" : "tracker"],
  }, "requireAuth");
  const { listAdminPosts } = await load("../server/controllers/postController.js", {
    listAdminPostsService: async (page) => {
      reads++;
      if (page === "bad") throw createError("Invalid pagination", "INVALID_PAGINATION");
      return { posts: [{ id: "1", status: "draft" }], pagination: { total: 1 } };
    },
  }, "listAdminPosts");
  const unused = (req, res) => res.sendStatus(418);
  const { router } = await load("../server/routes/postRoutes.js", {
    Router, rateLimit, requireAuth, requireAdmin, listAdminPosts,
    listPosts: unused, getPost: unused, createPost: unused, getAdminPost: unused,
    updatePost: unused, deletePost: unused, likePost: unused,
    uploadImages: unused, identifyVisitor: unused,
  }, "router");
  const app = express();
  app.use("/posts", router);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/posts/admin`;
  assert.equal((await fetch(url)).status, 401);
  assert.equal((await fetch(url, { headers: { Authorization: "Bearer tracker-fixture" } })).status, 403);
  assert.equal(reads, 0);
  const response = await fetch(url, { headers: { Authorization: "Bearer admin-fixture" } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal((await response.json()).posts[0].status, "draft");
  const invalid = await fetch(`${url}?page=bad`, { headers: { Authorization: "Bearer admin-fixture" } });
  assert.equal(invalid.status, 400);
});

test("Admin controller forwards database failures rather than returning an empty list", async () => {
  const failure = new Error("fixture connection failed");
  const { listAdminPosts } = await load("../server/controllers/postController.js", {
    listAdminPostsService: async () => { throw failure; },
  }, "listAdminPosts");
  let received;
  await listAdminPosts({ query: {} }, { set() {} }, (err) => { received = err; });
  assert.equal(received, failure);
});
