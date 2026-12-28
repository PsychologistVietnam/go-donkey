import { useSiteCopy } from "../../routing/useSiteCopy";
import { Link, useParams } from "react-router-dom";
import { getLocalizedPath } from "../../routing/paths";
import { usePosts } from "./usePosts";
import { videoPosts } from "./videoPosts";

function StoryCard({ item, featured = false, priority = false, to, video = false }) {
  const t = useSiteCopy();
  const content = (
    <>
      {item.image && (
        <div className="stories-page__image-wrap">
          <img src={item.image} alt={video ? t(item.imageAlt) : item.imageAlt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" />
          {video && (
            <span className="stories-page__play" aria-hidden="true">
              <i className="fa-solid fa-play" />
            </span>
          )}
        </div>
      )}
      <div className="stories-page__card-copy">
        <h3>{video ? t(item.title) : item.title}</h3>
        <p>{video ? t(item.excerpt) : item.excerpt}</p>
        {to && (
          <span className="stories-page__card-action">
            {t(video ? (item.youtubeUrl ? "Watch video" : "View preview") : "Read story")} <span aria-hidden="true">›</span>
          </span>
        )}
      </div>
    </>
  );

  return (
    <article className={`stories-page__card${featured ? " stories-page__card--featured" : ""}`}>
      {to ? (
        <Link className="stories-page__card-link" to={to}>{content}</Link>
      ) : (
        <div className="stories-page__card-link">{content}</div>
      )}
    </article>
  );
}

function StoryCollectionLoading() {
  const t = useSiteCopy();
  const placeholderCard = (featured = false) => (
    <div className={`stories-page__card${featured ? " stories-page__card--featured" : ""}`}>
      <div className="stories-page__card-link">
        <div className="stories-page__image-wrap stories-page__placeholder" />
        <div className="stories-page__card-copy">
          <div className="stories-page__placeholder stories-page__placeholder--heading" />
          <div className="stories-page__placeholder stories-page__placeholder--text" />
        </div>
      </div>
    </div>
  );

  return (
    <div role="status" aria-label={t("Loading stories")}>
      <p className="stories-page__loading-label">{t("Loading stories…")}</p>
      <div className="stories-page__collection-grid" aria-hidden="true">
        {placeholderCard(true)}
        <div className="stories-page__small-list">
          {placeholderCard()}
        </div>
      </div>
    </div>
  );
}

function StoryCollection({ id, title, description, items, viewAllPath, getItemPath, priority = false, loading = false, error = null, video = false }) {
  const t = useSiteCopy();
  return (
    <section className="stories-page__collection" aria-labelledby={`${id}-heading`}>
      <div className="stories-page__collection-heading">
        <div>
          <h2 id={`${id}-heading`}>{title}</h2>
          <p>{description}</p>
        </div>
        <Link className="stories-page__view-all" to={viewAllPath} aria-label={t("View all {name}", { name: title.toLowerCase() })}>{t("View all") + " "}<span aria-hidden="true">›</span>
        </Link>
      </div>
      {loading ? <StoryCollectionLoading /> : error ? <p role="alert">{t(error)}</p> : items.length > 0 ? <div className="stories-page__collection-grid" id={`${id}-items`}>
        <StoryCard item={items[0]} featured priority={priority} to={getItemPath(items[0])} video={video} />
        <div className="stories-page__small-list">
          {items.slice(1).map((item) => (
            <StoryCard item={item} key={item.id} to={getItemPath(item)} video={video} />
          ))}
        </div>
      </div> : <p>{t(video ? "No video diaries are available yet." : "No stories have been published yet.")}</p>}
    </section>
  );
}

function Blog() {
  const t = useSiteCopy();
  const { locale } = useParams();
  const { posts, loading, error } = usePosts(1, 2);
  const videoArchivePath = getLocalizedPath("stories/videos", locale);

  return (
    <section className="page stories-page stories-page--landing" aria-labelledby="blog-landing-title">
      <div className="page__container stories-page__content">
        <header className="stories-page__landing-heading">
          <h1 id="blog-landing-title">{t("Blog & Video")}</h1>
          <p>{t("Stories from the road, and the moments that make it meaningful.")}</p>
        </header>

        <div className="stories-page__landing-grid">
          <StoryCollection
            id="latest-posts"
            priority
            title={t("Latest blog posts")}
            description={t("Notes on the road ahead and the connections that make it meaningful.")}
            items={posts}
            loading={loading}
            error={error}
            viewAllPath={getLocalizedPath("stories/blog", locale)}
            getItemPath={(item) => getLocalizedPath(`stories/blog/${item.slug}`, locale)}
          />

          <StoryCollection
            id="video-diaries"
            title={t("Video diaries")}
            video
            description={t("Short visual stories from the Go Donkey journey.")}
            items={videoPosts.filter((item) => !item.isDemo)}
            viewAllPath={videoArchivePath}
            getItemPath={(item) => `${videoArchivePath}?video=${encodeURIComponent(item.id)}`}
          />
        </div>
      </div>
    </section>
  );
}

export default Blog;
