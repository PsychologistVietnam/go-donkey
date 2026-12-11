
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import JourneyMap from "../map/JourneyMap";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import { usePosts } from "../../pages/blog/usePosts";
import "./JourneyUpdates.css";

// ====================================
// DEMO LOCATION
// ====================================

const initialLocation = {
  city: "Đất Mũi",
  country: "Vietnam",
  position: [8.6084, 104.7187],
  status: "walking",
  updatedAt: null,
};

// Only two supported activities
const activities = {
  walking: {
    label: "Walking",
    icon: "fa-person-walking",
    description: "Currently walking across Vietnam",
  },
  resting: {
    label: "Resting",
    icon: "fa-mug-hot",
    description: "Taking a break from the journey",
  },
};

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
  const [location, setLocation] = useState(initialLocation);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapRequested, setMapRequested] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 600px)").matches);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 600px)");
    const updateMobile = () => setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener("change", updateMobile);
    return () => mediaQuery.removeEventListener("change", updateMobile);
  }, []);

  const activity = activities[location.status];
  const renderMap = !isMobile || mapRequested;

  function toggleActivity() {
    setLocation((previous) => ({
      ...previous,
      status:
        previous.status === "walking"
          ? "resting"
          : "walking",
      updatedAt: new Date().toISOString(),
    }));
  }

  return (
    <section
      className="updates"
      aria-label="Latest Go Donkey updates"
    >
      <div className="updates__container">
        <div className="updates__grid">

          {/* =====================
              OUR ROUTE
          ===================== */}

          <article
            className="updates__card updates__card--route"
            id="journey-preview"
          >
            <div className="updates__heading">
              <div className="updates__heading-info">
                <i
                  className="fa-solid fa-route"
                  aria-hidden="true"
                />
                <h2 className="updates__title">
                  Our Route
                </h2>
              </div>

              <p className="updates__subtitle">
                Follow the journey across Vietnam
              </p>
            </div>

            <button
              type="button"
              className="updates__map-toggle"
              aria-controls="journey-preview-map"
              aria-expanded={mapOpen}
              onClick={() => {
                setMapRequested(true);
                setMapOpen((open) => !open);
              }}
            >
              <span>{mapOpen ? "Hide map" : "Show map"}</span>
              <i
                className={`fa-solid fa-chevron-${mapOpen ? "up" : "down"}`}
                aria-hidden="true"
              />
            </button>

            <div
              id="journey-preview-map"
              className={`updates__map${mapOpen ? "" : " updates__map--collapsed"}`}
            >
              {renderMap && (
                <JourneyMap
                  location={location}
                  activity={activity}
                  height="100%"
                  isVisible={!isMobile || mapOpen}
                />
              )}

              <span className="updates__demo">
                DEMO
              </span>
            </div>

            <div className="updates__location">
              <div className="updates__location-top">
                <span className="updates__location-label">
                  <i
                    className="fa-solid fa-location-dot"
                    aria-hidden="true"
                  />
                  Current location
                </span>

                <strong className="updates__location-city">
                  {location.city}
                </strong>
              </div>

              <div className="updates__location-bottom">
                <span
                  className={`updates__activity updates__activity--${location.status}`}
                >
                  <i
                    className={`fa-solid ${activity.icon}`}
                    aria-hidden="true"
                  />
                  {activity.label}
                </span>

                <button
                  type="button"
                  className="updates__test-button"
                  onClick={toggleActivity}
                  title="Demo only: change activity"
                >
                  Switch status
                </button>
              </div>
            </div>

            <div className="updates__footer">
              <Link
                to={getLocalizedPath("journey", language)}
                className="updates__view"
              >
                View Journey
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
                <h2 className="updates__title">
                  Latest Blog
                </h2>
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
                        <h3>{post.title}</h3>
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
                <h2 className="updates__title">
                  Latest Videos
                </h2>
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
