import { useSiteCopy } from "../../routing/useSiteCopy";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { getLocalizedPath } from "../../routing/paths";
import { usePosts } from "./usePosts";

// Mỗi trang gồm một bài lớn và tối đa ba bài nhỏ, phân trang tại backend.
const POSTS_PER_PAGE = 4;

function PostDate({ date, locale }) {
  const formatLocale = locale === "vi" ? "vi-VN" : locale === "nl" ? "nl-NL" : "en-GB";
  const value = date?.length === 10 ? `${date}T00:00:00` : date;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  const label = new Intl.DateTimeFormat(formatLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(parsed);

  return <time dateTime={date}>{label}</time>;
}

function PostCard({ post, locale }) {
  const t = useSiteCopy();
  return (
    <article className={`blog-archive__card${post.image ? "" : " blog-archive__card--text"}`}>
      <Link className="blog-archive__card-link" to={getLocalizedPath(`stories/blog/${post.slug}`, locale)}>
        {post.image && (
          <div className="blog-archive__card-image">
            <img src={post.image} alt={post.imageAlt} loading="lazy" decoding="async" />
          </div>
        )}
        <div className="blog-archive__card-copy">
          <div className="blog-archive__meta">
            <span>{post.category}</span>
            <PostDate date={post.publishedAt} locale={locale} />
          </div>
          <h3>{post.title}</h3>
          <p>{post.excerpt}</p>
          <span className="blog-archive__read-more">{t("Read story") + " "}<span aria-hidden="true">↗</span></span>
        </div>
      </Link>
    </article>
  );
}

function BlogArchive() {
  const t = useSiteCopy();
  const { locale } = useParams();
  const [searchParams] = useSearchParams();
  const archivePath = getLocalizedPath("stories/blog", locale);
  const requestedPage = Number(searchParams.get("page") ?? 1);
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0 && requestedPage <= 1000
    ? requestedPage
    : 1;
  const { posts, pagination, loading, error } = usePosts(currentPage, POSTS_PER_PAGE);
  const featuredPost = posts[0];
  const visiblePosts = posts.slice(1);
  const totalPages = pagination?.totalPages ?? 0;
  const pagePath = (page) => page === 1 ? archivePath : `${archivePath}?page=${page}`;

  return (
    <section className="page stories-page blog-archive" aria-labelledby="archive-title">
      <div className="page__container">
        <h1 className="page__title" id="archive-title">{t("Our Stories")}</h1>

        {loading ? <p role="status">{t("Loading stories…")}</p> : error ? (
          <p role="alert">{error}</p>
        ) : featuredPost ? (
          <>
            <section className="blog-archive__featured" aria-labelledby="featured-post-title">
              <article className={`blog-archive__feature${featuredPost.image ? "" : " blog-archive__feature--text"}`}>
                <Link className="blog-archive__feature-link" to={getLocalizedPath(`stories/blog/${featuredPost.slug}`, locale)}>
                  {featuredPost.image && (
                    <div className="blog-archive__feature-image">
                      <img src={featuredPost.image} alt={featuredPost.imageAlt} loading="eager" fetchPriority="high" decoding="async" />
                    </div>
                  )}
                  <div className="blog-archive__feature-copy">
                    <span className="blog-archive__feature-label">{t("Featured story")}</span>
                    <div className="blog-archive__meta">
                      <span>{featuredPost.category}</span>
                      <PostDate date={featuredPost.publishedAt} locale={locale} />
                    </div>
                    <h2 id="featured-post-title">{featuredPost.title}</h2>
                    <p>{featuredPost.excerpt}</p>
                    <span className="blog-archive__read-more">{t("Read story") + " "}<span aria-hidden="true">↗</span></span>
                  </div>
                </Link>
              </article>
            </section>

            {visiblePosts.length > 0 && (
              <section className="blog-archive__more" aria-labelledby="more-stories-title">
                <h2 id="more-stories-title">{t("More from the journal")}</h2>
                <div className="blog-archive__grid">
                  {visiblePosts.map((post) => <PostCard key={post.id} post={post} locale={locale} />)}
                </div>

              </section>
            )}

                {totalPages > 1 && (
                  <nav className="blog-archive__pagination" aria-label={t("Blog pages")}>
                    {currentPage > 1 && <Link to={pagePath(currentPage - 1)}>{t("Previous")}</Link>}
                    <div className="blog-archive__page-numbers">
                      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                        <Link
                          key={page}
                          to={pagePath(page)}
                          aria-current={page === currentPage ? "page" : undefined}
                        >
                          {page}
                        </Link>
                      ))}
                    </div>
                    {currentPage < totalPages && <Link to={pagePath(currentPage + 1)}>{t("Next")}</Link>}
                  </nav>
                )}
          </>
        ) : (
          <div className="blog-archive__empty" role="status">
            <h2>{t("Stories are on their way")}</h2>
            <p>{t("There are no blog posts to show yet. Please check back soon.")}</p>
            {currentPage > 1 && <Link to={archivePath}>{t("Back to the first page")}</Link>}
          </div>
        )}
      </div>
    </section>
  );
}

export default BlogArchive;
