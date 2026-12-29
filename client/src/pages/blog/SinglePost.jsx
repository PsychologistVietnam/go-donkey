import { useSiteCopy } from "../../routing/useSiteCopy";
import { Link, useParams } from "react-router-dom";
import { getLocalizedPath } from "../../routing/paths";
import { usePost } from "./usePost";
import { usePosts } from "./usePosts";
import PostLikeButton from "./PostLikeButton";
import PostText from "./PostText";
import { POST_ALIGNMENTS } from "../../../../shared/postFormatting.js";

function PostDate({ date, locale }) {
  const formatLocale = locale === "vi" ? "vi-VN" : locale === "nl" ? "nl-NL" : "en-GB";
  const dateValue = date?.length === 10 ? `${date}T00:00:00` : date;
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return null;
  const label = new Intl.DateTimeFormat(formatLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(parsed);

  return <time dateTime={date}>{label}</time>;
}

function ArticleBlock({ block, locale }) {
  const style = POST_ALIGNMENTS.includes(block.align) ? { textAlign: block.align } : undefined;
  if (block.type === "paragraph") return <p style={style}><PostText text={block.text} runs={block.runs} /></p>;
  if (block.type === "heading") {
    const Heading = block.level === 3 ? "h3" : block.level === 4 ? "h4" : "h2";
    return <Heading style={style}><PostText text={block.text} runs={block.runs} /></Heading>;
  }
  if (block.type === "list") {
    const List = block.ordered ? "ol" : "ul";
    return <List style={style}>{block.items.map((item, index) => <li key={index}><PostText text={item} runs={block.itemRuns?.[index]} /></li>)}</List>;
  }
  if (block.type === "link") {
    return <p><Link to={getLocalizedPath(block.page, locale)}>{block.label}</Link></p>;
  }
  if (block.type === "images") {
    return (
      <div className={`single-post__images single-post__images--${block.layout}`}>
        {block.images.map((image) => (
          <figure key={image.mediaId}>
            <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        ))}
      </div>
    );
  }
  if (block.type === "image" && block.src) {
    return (
      <figure>
        <img src={block.src} alt={block.alt ?? ""} loading="lazy" decoding="async" />
        {block.caption && <figcaption>{block.caption}</figcaption>}
      </figure>
    );
  }
  return null;
}

function PostLoading() {
  const t = useSiteCopy();
  return (
    <section className="page stories-page single-post" aria-label={t("Loading story")} aria-busy="true">
      <div className="page__container single-post__container">
        <p className="single-post__breadcrumb" role="status">{t("Loading story…")}</p>
        <div className="single-post__layout" aria-hidden="true">
          <div className="single-post__article">
            <div className="single-post__placeholder single-post__placeholder--cover" />
            <div className="single-post__header">
              <div className="single-post__placeholder single-post__placeholder--title" />
              <div className="single-post__placeholder single-post__placeholder--meta" />
            </div>
            <div className="single-post__body">
              <div className="single-post__placeholder single-post__placeholder--paragraph" />
              <div className="single-post__placeholder single-post__placeholder--paragraph" />
            </div>
          </div>
          <div className="single-post__sidebar">
            <div className="single-post__placeholder single-post__placeholder--meta" />
            <div className="single-post__placeholder single-post__placeholder--paragraph" />
          </div>
        </div>
      </div>
    </section>
  );
}

function SinglePost() {
  const t = useSiteCopy();
  const { locale, slug } = useParams();
  const archivePath = getLocalizedPath("stories/blog", locale);
  const { post, loading, error } = usePost(slug);
  const { posts } = usePosts(1, 4);


  if (loading) {
    return <PostLoading />;
  }

  if (error) {
    return (
      <section className="page stories-page single-post" aria-labelledby="post-error-title">
        <div className="page__container single-post__not-found">
          <h1 id="post-error-title">{t("Could not load this story")}</h1>
          <p role="alert">{error}</p>
          <Link className="page__button" to={archivePath}>{t("Explore More Stories")}</Link>
        </div>
      </section>
    );
  }

  if (!post) {
    return (
      <section className="page stories-page single-post" aria-labelledby="post-not-found-title">
        <div className="page__container single-post__not-found">
          <h1 id="post-not-found-title">{t("Story not found")}</h1>
          <p>{t("We couldn't find this story. It may have moved or the link may be incorrect.")}</p>
          <Link className="page__button" to={archivePath}>{t("Explore More Stories")}</Link>
        </div>
      </section>
    );
  }

  const postIndex = posts.findIndex((item) => String(item.id) === String(post.id));
  const previousPost = postIndex > 0 ? posts[postIndex - 1] : null;
  const nextPost = postIndex >= 0 ? posts[postIndex + 1] : null;
  const moreStories = posts.filter((item) => String(item.id) !== String(post.id)).slice(0, 3);

  return (
    <section className="page stories-page single-post" aria-labelledby="post-title">
      <div className="page__container single-post__container">
        <nav className="single-post__breadcrumb" aria-label={t("Breadcrumb")}>
          <ol>
            <li><Link to={getLocalizedPath("blog", locale)}>{t("Blog & Video")}</Link></li>
            <li><Link to={archivePath}>{t("Our Stories")}</Link></li>
            <li aria-current="page">{post.title}</li>
          </ol>
        </nav>

        <div className="single-post__layout">
          <article className="single-post__article">
            {post.image && (
              <figure className="single-post__cover">
                <img
                  src={post.image}
                  alt={post.imageAlt ?? post.title}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </figure>
            )}
            <header className="single-post__header">
              <span className="single-post__category">{post.category}</span>
              <h1 id="post-title">{post.title}</h1>
              <div className="single-post__header-details">
                <div className="single-post__meta">
                  <PostDate date={post.publishedAt} locale={locale} />
                  {post.location && <span>{post.location}</span>}
                </div>
                <PostLikeButton
                  key={post.slug}
                  slug={post.slug}
                  initialLiked={post.liked}
                  initialLikeCount={post.likeCount}
                  locale={locale}
                />
              </div>
            </header>

            <div className="single-post__body">
              {post.content.blocks?.length
                ? post.content.blocks.map((block, index) => <ArticleBlock key={index} block={block} locale={locale} />)
                : <p>{post.excerpt}</p>}
            </div>

            {(previousPost || nextPost) && (
              <nav className="single-post__adjacent" aria-label={t("Previous and next stories")}>
                {previousPost && (
                  <Link className="single-post__adjacent-link--previous" to={getLocalizedPath(`stories/blog/${previousPost.slug}`, locale)}>
                    <span className="single-post__adjacent-label">
                      <i className="fa-solid fa-arrow-left" aria-hidden="true" />{t("Previous Post")}</span>
                    <strong>{previousPost.title}</strong>
                  </Link>
                )}
                {nextPost && (
                  <Link className="single-post__adjacent-link--next" to={getLocalizedPath(`stories/blog/${nextPost.slug}`, locale)}>
                    <span className="single-post__adjacent-label">{t("Next Post")}<i className="fa-solid fa-arrow-right" aria-hidden="true" />
                    </span>
                    <strong>{nextPost.title}</strong>
                  </Link>
                )}
              </nav>
            )}
          </article>

          <aside className="single-post__sidebar" aria-labelledby="more-stories-title">
            <h2 id="more-stories-title">{t("More Stories")}</h2>
            <div className="single-post__related-list">
              {moreStories.map((item) => (
                <article className={`single-post__related${item.image ? "" : " single-post__related--text"}`} key={item.id}>
                  <Link to={getLocalizedPath(`stories/blog/${item.slug}`, locale)}>
                    {item.image && <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />}
                    <div>
                      <h3>{item.title}</h3>
                      <PostDate date={item.publishedAt} locale={locale} />
                    </div>
                  </Link>
                </article>
              ))}
            </div>
            <Link className="page__button" to={archivePath}>{t("Explore More Stories")}</Link>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default SinglePost;
