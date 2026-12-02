import { Link, useParams } from "react-router-dom";
import { getLocalizedPath } from "../../routing/paths";
import { blogPosts } from "./blogPosts";

function PostDate({ date, locale }) {
  const formatLocale = locale === "vi" ? "vi-VN" : locale === "nl" ? "nl-NL" : "en-GB";
  const label = new Intl.DateTimeFormat(formatLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

  return <time dateTime={date}>{label}</time>;
}

function ArticleBlock({ block, locale }) {
  if (block.type === "paragraph") return <p>{block.text}</p>;
  if (block.type === "heading") return <h2>{block.text}</h2>;
  if (block.type === "list") {
    return <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
  }
  if (block.type === "link") {
    return <p><Link to={getLocalizedPath(block.page, locale)}>{block.label}</Link></p>;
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

function SinglePost() {
  const { locale, slug } = useParams();
  const archivePath = getLocalizedPath("stories/blog", locale);
  const postIndex = blogPosts.findIndex((item) => item.slug === slug);
  const post = blogPosts[postIndex];

  if (!post) {
    return (
      <section className="page stories-page single-post" aria-labelledby="post-not-found-title">
        <div className="page__container single-post__not-found">
          <h1 id="post-not-found-title">Story not found</h1>
          <p>We couldn't find this story. It may have moved or the link may be incorrect.</p>
          <Link className="page__button" to={archivePath}>Explore More Stories</Link>
        </div>
      </section>
    );
  }

  const previousPost = blogPosts[postIndex - 1];
  const nextPost = blogPosts[postIndex + 1];
  const moreStories = [
    ...blogPosts.slice(postIndex + 1),
    ...blogPosts.slice(0, postIndex),
  ].slice(0, 3);

  return (
    <section className="page stories-page single-post" aria-labelledby="post-title">
      <div className="page__container single-post__container">
        <nav className="single-post__breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li><Link to={getLocalizedPath("blog", locale)}>Blog &amp; Video</Link></li>
            <li><Link to={archivePath}>Our Stories</Link></li>
            <li aria-current="page">{post.title}</li>
          </ol>
        </nav>

        <div className="single-post__layout">
          <article className="single-post__article">
            <header className="single-post__header">
              <span className="single-post__category">{post.category}</span>
              <h1 id="post-title">{post.title}</h1>
              <div className="single-post__meta">
                <PostDate date={post.date} locale={locale} />
                {post.location && <span>{post.location}</span>}
              </div>
            </header>

            <div className="single-post__body">
              {post.body?.length
                ? post.body.map((block, index) => <ArticleBlock key={index} block={block} locale={locale} />)
                : <p>{post.excerpt}</p>}
            </div>

            {(previousPost || nextPost) && (
              <nav className="single-post__adjacent" aria-label="Previous and next stories">
                {previousPost && (
                  <Link className="single-post__adjacent-link--previous" to={getLocalizedPath(`stories/blog/${previousPost.slug}`, locale)}>
                    <span className="single-post__adjacent-label">
                      <i className="fa-solid fa-arrow-left" aria-hidden="true" />
                      Previous Post
                    </span>
                    <strong>{previousPost.title}</strong>
                  </Link>
                )}
                {nextPost && (
                  <Link className="single-post__adjacent-link--next" to={getLocalizedPath(`stories/blog/${nextPost.slug}`, locale)}>
                    <span className="single-post__adjacent-label">
                      Next Post
                      <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                    </span>
                    <strong>{nextPost.title}</strong>
                  </Link>
                )}
              </nav>
            )}
          </article>

          <aside className="single-post__sidebar" aria-labelledby="more-stories-title">
            <h2 id="more-stories-title">More Stories</h2>
            <div className="single-post__related-list">
              {moreStories.map((item) => (
                <article className={`single-post__related${item.image ? "" : " single-post__related--text"}`} key={item.id}>
                  <Link to={getLocalizedPath(`stories/blog/${item.slug}`, locale)}>
                    {item.image && <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />}
                    <div>
                      <h3>{item.title}</h3>
                      <PostDate date={item.date} locale={locale} />
                    </div>
                  </Link>
                </article>
              ))}
            </div>
            <Link className="page__button" to={archivePath}>Explore More Stories</Link>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default SinglePost;
