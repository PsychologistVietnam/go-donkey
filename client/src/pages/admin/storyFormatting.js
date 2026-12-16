import { POST_FONTS, POST_FONT_SIZES, isSafePostLink, postRunStyle } from "../../../../shared/postFormatting.js";

export function normalizeColor(value) {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
  const rgb = value.match(/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/);
  return rgb ? `#${rgb.slice(1).map((part) => Number(part).toString(16).padStart(2, "0")).join("")}` : undefined;
}

/** Chuyển DOM do trình duyệt sinh ra thành các text runs có whitelist. */
export function readInlineRuns(root) {
  const runs = [];
  function walk(node, inherited = {}) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent) runs.push({ text: node.textContent.replace(/\u00a0/g, " "), ...inherited });
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.tagName === "BR") { runs.push({ text: "\n", ...inherited }); return; }
    const marks = { ...inherited };
    const { style, tagName } = node;
    if (["B", "STRONG"].includes(tagName)) marks.bold = true;
    if (["I", "EM"].includes(tagName)) marks.italic = true;
    if (tagName === "U") marks.underline = true;
    if (["S", "STRIKE", "DEL"].includes(tagName)) marks.strike = true;
    if (style.fontWeight) {
      if (style.fontWeight === "bold" || Number(style.fontWeight) >= 600) marks.bold = true;
      else delete marks.bold;
    }
    if (style.fontStyle) { if (style.fontStyle === "italic") marks.italic = true; else delete marks.italic; }
    const decoration = style.textDecorationLine || style.textDecoration;
    if (decoration === "none") { delete marks.underline; delete marks.strike; }
    if (decoration.includes("underline")) marks.underline = true;
    if (decoration.includes("line-through")) marks.strike = true;
    const family = (style.fontFamily || node.getAttribute("face") || "").replace(/["']/g, "");
    const font = POST_FONTS.find((item) => item.toLowerCase() === family.toLowerCase());
    if (font) marks.font = font;
    const keywords = { "xx-small": 10, "x-small": 10, small: 13, medium: 16, large: 18, "x-large": 24, "xx-large": 32, "xxx-large": 48 };
    const size = style.fontSize.endsWith("px") ? Number.parseFloat(style.fontSize)
      : keywords[style.fontSize] ?? POST_FONT_SIZES[Number(node.getAttribute("size")) - 1];
    if (POST_FONT_SIZES.includes(size)) marks.size = size;
    const color = normalizeColor(style.color || node.getAttribute("color") || "");
    if (color) marks.color = color;
    if (tagName === "A" && isSafePostLink(node.getAttribute("href"))) marks.href = node.getAttribute("href");
    node.childNodes.forEach((child) => walk(child, marks));
  }
  walk(root);
  return runs;
}

/** Enter/BR thành paragraph; gộp runs cùng định dạng để tránh JSON dư thừa. */
export function splitTextRuns(runs) {
  const lines = [[]];
  for (const { text, ...marks } of runs) {
    const parts = text.split(/\r?\n/);
    parts.forEach((part, index) => {
      if (index) lines.push([]);
      if (!part) return;
      const line = lines.at(-1);
      const previous = line.at(-1);
      if (previous && JSON.stringify(Object.fromEntries(Object.entries(previous).filter(([key]) => key !== "text"))) === JSON.stringify(marks)) previous.text += part;
      else line.push({ text: part, ...marks });
    });
  }
  return lines.filter((line) => line.map((run) => run.text).join("").trim()).map((line) => ({
    text: line.map((run) => run.text).join(""),
    ...(line.some((run) => Object.keys(run).length > 1) ? { runs: line } : {}),
  }));
}

/** DOM được tạo từ text và attributes đã whitelist; không dùng innerHTML. */
export function appendFormattedText(node, text, runs) {
  if (!runs) { node.textContent = text; return; }
  for (const run of runs) {
    const span = document.createElement("span");
    span.textContent = run.text;
    Object.assign(span.style, postRunStyle(run));
    if (run.href && isSafePostLink(run.href)) {
      const link = document.createElement("a"); link.href = run.href; link.append(span); node.append(link);
    } else node.append(span);
  }
}
