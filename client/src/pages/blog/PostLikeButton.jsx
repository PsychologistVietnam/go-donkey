import { useEffect, useId, useRef, useState } from "react";
import { likePost } from "./postApi";

const labels = {
  en: {
    like: "Like this story", liked: "Liked", saving: "Saving…", singular: "like", plural: "likes",
    error: "Couldn't save your like. Please try again.", limited: "Too many attempts. Please try again in a minute.",
  },
  vi: {
    like: "Thích bài viết", liked: "Đã thích", saving: "Đang gửi…", singular: "lượt thích", plural: "lượt thích",
    error: "Chưa thể lưu lượt thích. Bạn thử lại nhé.", limited: "Bạn thao tác quá nhiều lần. Hãy thử lại sau một phút.",
  },
  nl: {
    like: "Vind ik leuk", liked: "Leuk gevonden", saving: "Versturen…", singular: "like", plural: "likes",
    error: "Je like kon niet worden opgeslagen. Probeer het opnieuw.", limited: "Te veel pogingen. Probeer het over een minuut opnieuw.",
  },
};

/** State riêng cho nút; key theo slug ở trang cha giúp không mang trạng thái sang bài khác. */
export default function PostLikeButton({ slug, initialLiked, initialLikeCount, locale }) {
  const [reaction, setReaction] = useState({ liked: initialLiked === true, likeCount: initialLikeCount });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const requestRef = useRef(null);
  const errorId = useId();
  const language = Object.hasOwn(labels, locale) ? locale : "en";
  const text = labels[language];

  // Hủy request khi rời bài; kết quả của bài cũ không cập nhật vào nút của bài mới.
  useEffect(() => () => requestRef.current?.abort(), []);

  async function handleLike() {
    // Ref khóa ngay lập tức, kể cả hai lần click tới trước lúc React render disabled.
    if (reaction.liked || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setSaving(true);
    setError(null);
    try {
      const result = await likePost(slug, controller.signal);
      if (!controller.signal.aborted) setReaction(result);
    } catch (error) {
      if (!controller.signal.aborted) setError(error.status === 429 ? "limited" : "error");
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  }

  return (
    <div className="single-post__reactions">
      <div className="single-post__like-row">
        <button
          type="button"
          className={`single-post__like-button${reaction.liked ? " single-post__like-button--liked" : ""}`}
          onClick={handleLike}
          disabled={saving || reaction.liked}
          aria-pressed={reaction.liked}
          aria-busy={saving}
          aria-describedby={error ? errorId : undefined}
        >
          <i className={`${reaction.liked ? "fa-solid" : "fa-regular"} fa-thumbs-up`} aria-hidden="true" />
          <span>{saving ? text.saving : reaction.liked ? text.liked : text.like}</span>
        </button>
        <p className="single-post__like-count" role="status" aria-live="polite" aria-atomic="true">
          {new Intl.NumberFormat(language).format(reaction.likeCount)} {reaction.likeCount === 1 ? text.singular : text.plural}
        </p>
      </div>
      {error && <p className="single-post__like-error" id={errorId} role="alert">{text[error]}</p>}
    </div>
  );
}
