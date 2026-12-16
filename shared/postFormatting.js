// Whitelist dùng chung cho API, editor và trang public. Không nhận HTML tuỳ ý.
export const POST_FONTS = ["Poppins", "Arial", "Georgia", "Times New Roman", "Verdana", "Courier New"];
export const POST_FONT_SIZES = [10, 13, 16, 18, 24, 32, 48];
export const POST_ALIGNMENTS = ["left", "center", "right", "justify"];

export function isSafePostLink(value) {
  if (typeof value !== "string" || value.length > 2048 || /[\s\u0000-\u001f\u007f\\]/.test(value)) return false;
  if (!/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(value)) return false;
  try { return ["http:", "https:", "mailto:"].includes(new URL(value, "https://godonkey.org").protocol); }
  catch { return false; }
}

export function isValidTextRuns(runs, text) {
  if (!Array.isArray(runs) || runs.length === 0 || runs.length > 2000) return false;
  const fields = ["text", "bold", "italic", "underline", "strike", "font", "size", "color", "href"];
  return runs.every((run) => run && typeof run === "object" && !Array.isArray(run) &&
    Object.keys(run).every((key) => fields.includes(key)) && typeof run.text === "string" &&
    ["bold", "italic", "underline", "strike"].every((key) => run[key] === undefined || typeof run[key] === "boolean") &&
    (run.font === undefined || POST_FONTS.includes(run.font)) &&
    (run.size === undefined || POST_FONT_SIZES.includes(run.size)) &&
    (run.color === undefined || (typeof run.color === "string" && /^#[0-9a-f]{6}$/i.test(run.color))) &&
    (run.href === undefined || isSafePostLink(run.href))) && runs.map((run) => run.text).join("") === text;
}

export function isValidBlockFormatting(block) {
  if (block.align !== undefined && !POST_ALIGNMENTS.includes(block.align)) return false;
  if (block.level !== undefined && (block.type !== "heading" || ![2, 3, 4].includes(block.level))) return false;
  if (block.ordered !== undefined && (block.type !== "list" || typeof block.ordered !== "boolean")) return false;
  if (block.runs !== undefined && (!["paragraph", "heading"].includes(block.type) || !isValidTextRuns(block.runs, block.text))) return false;
  if (block.itemRuns !== undefined && (block.type !== "list" || !Array.isArray(block.itemRuns) ||
    block.itemRuns.length !== block.items?.length || !block.itemRuns.every((runs, i) => isValidTextRuns(runs, block.items[i])))) return false;
  return true;
}

export function postRunStyle(run) {
  return {
    ...(run.bold ? { fontWeight: 700 } : {}),
    ...(run.italic ? { fontStyle: "italic" } : {}),
    ...(run.underline || run.strike ? { textDecoration: [run.underline && "underline", run.strike && "line-through"].filter(Boolean).join(" ") } : {}),
    ...(POST_FONTS.includes(run.font) ? { fontFamily: run.font } : {}),
    ...(POST_FONT_SIZES.includes(run.size) ? { fontSize: `${run.size}px` } : {}),
    ...(typeof run.color === "string" && /^#[0-9a-f]{6}$/i.test(run.color) ? { color: run.color } : {}),
  };
}
