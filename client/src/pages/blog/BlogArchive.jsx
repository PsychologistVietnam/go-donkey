import { Link, useParams, useSearchParams } from "react-router-dom";
import { getLocalizedPath } from "../../routing/paths";
import { blogPosts } from "./blogPosts";

const POSTS_PER_PAGE = 3;

function PostDate({ date, locale }) {
  const formatLocale = locale === "vi" ? "vi-VN" : locale === "nl" ? "nl-NL" : "en-GB";
  const label = new Intl.DateTimeFormat(formatLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

  return <time dateTime={date}>{label}</time>;
}

function PostCard({ post, locale }) {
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
            <PostDate date={post.date} locale={locale} />
          </div>
          <h3>{post.title}</h3>
          <p>{post.excerpt}</p>
          <span className="blog-archive__read-more">Read story <span aria-hidden="true">↗</span></span>
        </div>
      </Link>
    </article>
  );
}

function BlogArchive() {
  const { locale } = useParams();
  const [searchParams] = useSearchParams();
  const archivePath = getLocalizedPath("stories/blog", locale);
  const featuredPost = blogPosts[0];
  const otherPosts = blogPosts.slice(1);
  const totalPages = Math.ceil(otherPosts.length / POSTS_PER_PAGE);
  const requestedPage = Number(searchParams.get("page") ?? 1);
  const currentPage = Number.isInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, Math.max(totalPages, 1))
    : 1;
  const visiblePosts = otherPosts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE,
  );
  const pagePath = (page) => page === 1 ? archivePath : `${archivePath}?page=${page}`;

  return (
    <section className="page stories-page blog-archive" aria-labelledby="archive-title">
      <div className="page__container">
        <h1 className="page__title" id="archive-title">Our Stories</h1>

        {featuredPost ? (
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
                    <span className="blog-archive__feature-label">Featured story</span>
                    <div className="blog-archive__meta">
                      <span>{featuredPost.category}</span>
                      <PostDate date={featuredPost.date} locale={locale} />
                    </div>
                    <h2 id="featured-post-title">{featuredPost.title}</h2>
                    <p>{featuredPost.excerpt}</p>
                    <span className="blog-archive__read-more">Read story <span aria-hidden="true">↗</span></span>
                  </div>
                </Link>
              </article>
            </section>

            {otherPosts.length > 0 && (
              <section className="blog-archive__more" aria-labelledby="more-stories-title">
                <h2 id="more-stories-title">More from the journal</h2>
                <div className="blog-archive__grid">
                  {visiblePosts.map((post) => <PostCard key={post.id} post={post} locale={locale} />)}
                </div>

                {totalPages > 1 && (
                  <nav className="blog-archive__pagination" aria-label="Blog pages">
                    {currentPage > 1 && <Link to={pagePath(currentPage - 1)}>Previous</Link>}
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
                    {currentPage < totalPages && <Link to={pagePath(currentPage + 1)}>Next</Link>}
                  </nav>
                )}
              </section>
            )}
          </>
        ) : (
          <div className="blog-archive__empty" role="status">
            <h2>Stories are on their way</h2>
            <p>There are no blog posts to show yet. Please check back soon.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default BlogArchive;
