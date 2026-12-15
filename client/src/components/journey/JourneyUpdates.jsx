
import { Link, useLocation } from "react-router-dom";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import { usePosts } from "../../pages/blog/usePosts";
import "./JourneyUpdates.css";

function PublishedDate({ value, language }) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return null;
  const locale = language === "vi" ? "vi-VN" : language === "nl" ? "nl-NL" : "en-GB";
  return (
    <time dateTime={value}>
      {new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Ho_Chi_Minh",
      }).format(date)}
    </time>
  );
}

// ====================================
// MAIN SECTION
// ====================================

export default function JourneyUpdates() {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  // Cùng nguồn dữ liệu với trang Blog; chỉ đọc các bài đã xuất bản, mới nhất trước.
  const { posts, loading: postsLoading, error: postsError } = usePosts(1, 3);

  return (
    <section
      className="updates"
      aria-labelledby="updates-section-title"
    >
      <div className="updates__container">
        <div className="updates__section-heading">
          <h2 className="updates__section-title" id="updates-section-title">
            News from the journey
          </h2>
          <p>Meet-ups, stories and moments from the road through Vietnam.</p>
        </div>

        <div className="updates__grid">

          {/* =====================
              UPCOMING EVENTS
          ===================== */}

          <article
            className="updates__card updates__card--events"
          >
            <div className="updates__heading">
              <div className="updates__heading-info">
                <i
                  className="fa-regular fa-calendar-days"
                  aria-hidden="true"
                />
                <h3 className="updates__title">
                  Upcoming Events
                </h3>
              </div>

              <p className="updates__subtitle">
                Be part of our journey
              </p>
            </div>

            <div className="updates__events">
              <div className="updates__event">
                <time className="updates__event-date" dateTime="2027-09-04">
                  <span>SEP</span>
                  <strong>04</strong>
                </time>
                <div className="updates__event-copy">
                  <h4>Expedition Kick-off</h4>
                  <p>Đất Mũi, Cà Mau</p>
                </div>
              </div>
              <div className="updates__event">
                <span className="updates__event-icon"><i className="fa-solid fa-school" aria-hidden="true" /></span>
                <div className="updates__event-copy">
                  <h4>School Presentations</h4>
                  <p>Dates to be announced</p>
                </div>
              </div>
              <div className="updates__event">
                <span className="updates__event-icon"><i className="fa-solid fa-people-group" aria-hidden="true" /></span>
                <div className="updates__event-copy">
                  <h4>Community Meet-ups</h4>
                  <p>Coming soon</p>
                </div>
              </div>
            </div>

            <div className="updates__footer">
              <Link
                to={getLocalizedPath("visits", language)}
                className="updates__view"
              >
                View All Events
                <i
                  className="fa-solid fa-arrow-right"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>

          {/* =====================
              LATEST BLOG
          ===================== */}

          <article className="updates__card updates__card--blog">
            <div className="updates__heading">
              <div className="updates__heading-info">
                <i
                  className="fa-solid fa-pen"
                  aria-hidden="true"
                />
                <h3 className="updates__title">
                  Latest Blog
                </h3>
              </div>

              <p className="updates__subtitle">
                Stories from our journey
              </p>
            </div>

            {postsLoading ? (
              <div className="updates__empty" role="status">
                <p>Loading stories…</p>
              </div>
            ) : postsError ? (
              <div className="updates__empty" role="alert">
                <p>Stories could not be loaded. Please try again later.</p>
              </div>
            ) : posts.length > 0 ? (
              <div className="updates__posts">
                {posts.map((post) => (
                  <article
                    className="updates__post"
                    key={post.id}
                  >
                    <Link
                      className={`updates__post-link${post.image ? "" : " updates__post-link--text"}`}
                      to={getLocalizedPath(`stories/blog/${post.slug}`, language)}
                    >
                      {post.image && (
                        <img
                          className="updates__post-image"
                          src={post.image}
                          alt={post.imageAlt ?? post.title}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                      <div className="updates__post-copy">
                        <PublishedDate value={post.publishedAt} language={language} />
                        <h4>{post.title}</h4>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="updates__empty">
                <i className="fa-solid fa-feather" aria-hidden="true" />
                <p>New stories are coming soon.</p>
              </div>
            )}

            <div className="updates__footer">
              <Link
                to={getLocalizedPath("stories/blog", language)}
                className="updates__view"
              >
                View All
                <i
                  className="fa-solid fa-arrow-right"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>

          {/* =====================
              LATEST VIDEOS
          ===================== */}

          <article className="updates__card updates__card--videos">
            <div className="updates__heading">
              <div className="updates__heading-info">
                <i
                  className="fa-solid fa-circle-play"
                  aria-hidden="true"
                />
                <h3 className="updates__title">
                  Latest Videos
                </h3>
              </div>

              <p className="updates__subtitle">
                Moments from the journey
              </p>
            </div>

            <div className="updates__empty">
              <i className="fa-solid fa-video" aria-hidden="true" />
              <p>New videos are coming soon.</p>
            </div>

            <div className="updates__footer">
              <Link
                to={getLocalizedPath("blog", language)}
                className="updates__view"
              >
                View All
                <i
                  className="fa-solid fa-arrow-right"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>

        </div>
      </div>
    </section>
  );
}
