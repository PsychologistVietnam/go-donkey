import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compileFunction } from "node:vm";
import { isSafePostLink, isValidBlockFormatting, isValidTextRuns, postRunStyle } from "../shared/postFormatting.js";
import { createError } from "../server/utils/createError.js";

async function service(dependencies = {}) {
  const source = (await readFile(new URL("../server/services/postService.js", import.meta.url), "utf8"))
    .replace(/^import\s+[\s\S]*?\s+from\s+["'][^"']+["']\s*;[ \t]*\r?\n/gm, "").replace(/^export /gm, "");
  const values = { isValidBlockFormatting, createError, ...dependencies };
  return compileFunction(`${source}\nreturn {validatePostFields,parseStoredContent,getPublishedPost};`, Object.keys(values))(...Object.values(values));
}

const richParagraph = {
  type: "paragraph", text: "A story for HOPE", align: "center", runs: [
    { text: "A story ", font: "Georgia", size: 24, bold: true, italic: true, underline: true, color: "#225588" },
    { text: "for HOPE", href: "https://example.com/hope" },
  ],
};

test("Accepts old paragraphs and whitelisted rich text without changing their stored structure", async () => {
  const api = await service();
  const content = { version: 1, blocks: [{ type: "paragraph", text: "Old article" }, richParagraph,
    { type: "heading", level: 3, text: "Heading", runs: [{ text: "Heading", strike: true }] },
    { type: "list", ordered: true, items: ["One", "Two"], itemRuns: [[{ text: "One", bold: true }], [{ text: "Two" }]] },
  ] };
  assert.deepEqual(api.validatePostFields({ content }).content, content);
  assert.deepEqual(api.parseStoredContent(JSON.stringify(content)), content);
});

test("Rejects unsupported style, invalid runs, mismatched text and unsafe URLs at the API boundary", async () => {
  const api = await service();
  for (const run of [
    { text: "Safe", href: "javascript:alert(1)" }, { text: "Safe", href: "data:text/html,script" },
    { text: "Safe", size: 1000 }, { text: "Safe", font: "url(https://evil.example)" },
    { text: "Safe", color: { toString: "bad" } }, { text: "Safe", style: "position:fixed" },
    { text: "Different" }, { text: "Safe", onclick: "alert(1)" }, null,
  ]) {
    assert.throws(() => api.validatePostFields({ content: { version: 1, blocks: [{ type: "paragraph", text: "Safe", runs: [run] }] } }), { code: "INVALID_POST_DATA" });
  }
  assert.equal(isValidTextRuns([], ""), false);
  assert.equal(isValidBlockFormatting({ type: "heading", text: "x", level: 1 }), false);
  assert.equal(isValidBlockFormatting({ type: "paragraph", text: "x", align: "fixed" }), false);
  assert.equal(isValidBlockFormatting({ type: "list", items: ["One"], itemRuns: [] }), false);
});

test("Link whitelist permits normal web/mail/local URLs and blocks ambiguous or executable URLs", () => {
  for (const href of ["https://example.com/hope", "http://example.com", "mailto:hello@example.com", "/stories/blog/hope", "#hope"]) assert.equal(isSafePostLink(href), true, href);
  for (const href of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", "data:text/html,test", "//example.com", "/\\example.com", "https://example.com\n", "https://", null, {}]) assert.equal(isSafePostLink(href), false, String(href));
});

test("Public service returns validated formatting alongside visitor like state without dropping marks", async () => {
  const content = { version: 1, blocks: [richParagraph] };
  const api = await service({
    findPublishedPost: async () => ({ id: "1", content: JSON.stringify(content) }),
    countLikesByPostId: async () => 0, hasLikedPost: async () => false,
  });
  const result = await api.getPublishedPost("hope", Buffer.alloc(32));
  assert.deepEqual(result.content, content);
  assert.equal(result.likeCount, 0);
});

test("Public renderer styles contain only supported visual properties", () => {
  assert.deepEqual(postRunStyle({ bold: true, italic: true, underline: true, strike: true, font: "Georgia", size: 24, color: "#225588", position: "fixed" }), {
    fontWeight: 700, fontStyle: "italic", textDecoration: "underline line-through", fontFamily: "Georgia", fontSize: "24px", color: "#225588",
  });
  assert.deepEqual(postRunStyle({ font: "unsafe", size: 999, color: "url(https://example.com)" }), {});
});
