import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compileFunction } from "node:vm";
import { setImmediate } from "node:timers/promises";
import { createSlug } from "../server/utils/slug.js";
import { createError } from "../server/utils/createError.js";

// Chạy Service thật với Model giả, không import pool hoặc kết nối database chính.
const source = (await readFile(new URL("../server/services/postService.js", import.meta.url), "utf8"))
  .replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;[ \t]*\r?\n/gm, "")
  .replace(/^export /gm, "");

function makeService(createPost) {
  return compileFunction(`${source}\nreturn createDraftPost;`, [
    "createPost", "createSlug", "findImagesByIds", "createError"
  ])(createPost, createSlug, () => assert.fail("No media query for an empty draft"), createError);
}

function duplicate(key = "uq_posts_slug") {
  return Object.assign(new Error("Duplicate entry"), {
    code: "ER_DUP_ENTRY",
    sqlMessage: `Duplicate entry for key '${key}'`,
  });
}

test("Uses the original slug and preserves default draft data", async () => {
  const create = makeService(async (input) => {
    assert.equal(input.authorId, "1");
    assert.equal(input.title, "Go Donkey");
    assert.equal(input.slug, "go-donkey");
    assert.equal(input.excerpt, null);
    assert.deepEqual(JSON.parse(input.content), { version: 1, blocks: [] });
    return { insertId: 12 };
  });
  assert.deepEqual(await create("1", { title: "  Go Donkey  " }), {
    id: "12", title: "Go Donkey", slug: "go-donkey", status: "draft"
  });
});

test("Retries numbered suffixes and returns the slug that was inserted", async () => {
  const attempts = [];
  const create = makeService(async ({ slug }) => {
    attempts.push(slug);
    if (attempts.length <= 2) throw duplicate();
    return { insertId: 13 };
  });
  const result = await create("1", { title: "Go Donkey" });
  assert.deepEqual(attempts, ["go-donkey", "go-donkey-1", "go-donkey-2"]);
  assert.equal(result.slug, "go-donkey-2");
});

test("Keeps long slugs within 255 characters when suffixes grow", async () => {
  const attempts = [];
  const create = makeService(async ({ slug }) => {
    attempts.push(slug);
    assert.ok(slug.length <= 255);
    if (attempts.length <= 10) throw duplicate("posts.uq_posts_slug");
    return { insertId: 14 };
  });
  const result = await create("1", { title: "a".repeat(255) });
  assert.equal(result.slug, `${"a".repeat(252)}-10`);
});

test("Does not create doubled separators when truncating the base slug", async () => {
  let attempts = 0;
  const create = makeService(async () => {
    if (attempts++ === 0) throw duplicate();
    return { insertId: 15 };
  });
  const result = await create("1", { title: `${"a".repeat(252)}-ab` });
  assert.equal(result.slug, `${"a".repeat(252)}-1`);
});

test("Propagates other database errors without retrying", async () => {
  for (const failure of [duplicate("PRIMARY"), Object.assign(new Error("Connection lost"), { code: "ECONNRESET" })]) {
    let calls = 0;
    const create = makeService(async () => { calls++; throw failure; });
    await assert.rejects(create("1", { title: "Go Donkey" }), (error) => error === failure);
    assert.equal(calls, 1);
  }
});

test("Stops after 100 collisions with a conflict error", async () => {
  let calls = 0;
  const create = makeService(async () => { calls++; throw duplicate(); });
  await assert.rejects(create("1", { title: "Go Donkey" }), { code: "POST_SLUG_CONFLICT" });
  assert.equal(calls, 100);
});

test("Concurrent requests recover from a unique-index conflict", async () => {
  const saved = new Set();
  const create = makeService(async ({ slug }) => {
    await setImmediate();
    if (saved.has(slug)) throw duplicate();
    saved.add(slug);
    return { insertId: saved.size };
  });
  const results = await Promise.all([
    create("1", { title: "Go Donkey" }),
    create("1", { title: "Go Donkey" }),
  ]);
  assert.deepEqual(results.map((result) => result.slug).sort(), ["go-donkey", "go-donkey-1"]);
});
