import { isSafePostLink, postRunStyle } from "../../../../shared/postFormatting.js";

/** React escape text; chỉ render styles và link đã whitelist, không render raw HTML. */
export default function PostText({ text, runs }) {
  if (!runs) return text;
  return runs.map((run, index) => {
    const content = <span style={postRunStyle(run)}>{run.text}</span>;
    return run.href && isSafePostLink(run.href)
      ? <a key={index} href={run.href} rel="noopener noreferrer">{content}</a>
      : <span key={index}>{content}</span>;
  });
}
