import vi from "./posts.vi.json";
import nl from "./posts.nl.json";

const publishedCopy = { vi, nl };
const translatedSlugs = new Set([
  "a-new-adventure-begins-our-website-launch",
  "the-beginning-of-our-3500-km-journey-for-hope",
]);

export function localizePost(post, language) {
  const copy = publishedCopy[language];
  if (!post || !copy || !translatedSlugs.has(post.slug)) return post;

  const translate = (text) => typeof text === "string" && Object.hasOwn(copy, text) ? copy[text] : text;
  const localized = {
    ...post,
    title: translate(post.title),
    excerpt: translate(post.excerpt),
    imageAlt: translate(post.imageAlt),
  };

  if (Array.isArray(post.content?.blocks)) {
    localized.content = {
      ...post.content,
      blocks: post.content.blocks.map((block) => {
        if (block.type === "list") {
          return {
            ...block,
            items: block.items.map((item, index) => block.itemRuns?.[index]?.length ? item : translate(item)),
          };
        }
        if ((block.type === "paragraph" || block.type === "heading") && !block.runs?.length) {
          return { ...block, text: translate(block.text) };
        }
        return block;
      }),
    };
  }

  return localized;
}
