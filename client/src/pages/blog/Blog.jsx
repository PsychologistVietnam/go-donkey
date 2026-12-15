import { Link, useParams } from "react-router-dom";
import { getLocalizedPath } from "../../routing/paths";
import { usePosts } from "./usePosts";
import { videoPosts } from "./videoPosts";

function StoryCard({ item, featured = false, priority = false, to }) {
  const content = (
    <>
      {item.image && (
        <div className="stories-page__image-wrap">
          <img src={item.image} alt={item.imageAlt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" />
        </div>
      )}
      <div className="stories-page__card-copy">
        <span className="stories-page__category">{item.category}</span>
        <h3>{item.title}</h3>
        <p>{item.excerpt}</p>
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
    <div role="status" aria-label="Loading stories">
      <p className="stories-page__loading-label">Loading stories…</p>
      <div className="stories-page__collection-grid" aria-hidden="true">
        {placeholderCard(true)}
        <div className="stories-page__small-list">
          {[0, 1, 2].map((index) => <div key={index}>{placeholderCard()}</div>)}
        </div>
      </div>
    </div>
  );
}

function StoryCollection({ id, title, description, items, viewAllLabel, viewAllPath, getItemPath, priority = false, loading = false, error = null }) {
  return (
    <section className="stories-page__collection" aria-labelledby={`${id}-heading`}>
      <div className="stories-page__collection-heading">
        <div>
          <h2 id={`${id}-heading`}>{title}</h2>
          <p>{description}</p>
        </div>
        {viewAllPath ? (
          <Link className="stories-page__view-all" to={viewAllPath}>
            {viewAllLabel} <span aria-hidden="true">↗</span>
          </Link>
        ) : (
          <a className="stories-page__view-all" href={`#${id}-items`}>
            {viewAllLabel} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
      {loading ? <StoryCollectionLoading /> : error ? <p role="alert">{error}</p> : items.length > 0 ? <div className="stories-page__collection-grid" id={`${id}-items`}>
        <StoryCard item={items[0]} featured priority={priority} to={getItemPath?.(items[0])} />
        <div className="stories-page__small-list">
          {items.slice(1).map((item) => (
            <StoryCard item={item} key={item.id} to={getItemPath?.(item)} />
          ))}
        </div>
      </div> : <p>No stories have been published yet.</p>}
    </section>
  );
}

function Blog() {
  const { locale } = useParams();
  const { posts, loading, error } = usePosts(1, 4);

  return (
    <section className="page stories-page stories-page--landing" aria-labelledby="page-title">
      <header className="stories-page__hero">
        <div className="stories-page__hero-content">
          <span className="page__label">OUR STORIES</span>
          <h1 className="page__title" id="page-title">
            Blog &amp; Video
          </h1>
          <p className="page__description">
            Read the stories behind the journey and watch the moments that
            <br />
            bring our route across Vietnam to life.
          </p>
        </div>
      </header>

      <div className="page__container stories-page__content">
        <StoryCollection
          id="latest-posts"
          priority
          title="Latest Blog Posts"
          description="Notes on the road ahead and the connections that make it meaningful."
          items={posts}
          loading={loading}
          error={error}
          viewAllLabel="View All Posts"
          viewAllPath={getLocalizedPath("stories/blog", locale)}
          getItemPath={(item) => getLocalizedPath(`stories/blog/${item.slug}`, locale)}
        />

        <StoryCollection
          id="video-diaries"
          title="Video Diaries"
          description="Short visual stories from the Go Donkey journey."
          items={videoPosts.filter((item) => !item.isDemo)}
          viewAllLabel="View All Videos"
          viewAllPath={getLocalizedPath("stories/videos", locale)}
          getItemPath={() => getLocalizedPath("stories/videos", locale)}
        />

        <section className="stories-page__cta" aria-labelledby="stories-journey-heading">
          <div>
            <h2 id="stories-journey-heading">Follow the journey behind the stories</h2>
            <p>See where we plan to walk and why we are taking this path.</p>
          </div>
          <Link className="page__button" to={getLocalizedPath("journey", locale)}>
            Our Journey
          </Link>
        </section>
      </div>
    </section>
  );
}

export default Blog;
