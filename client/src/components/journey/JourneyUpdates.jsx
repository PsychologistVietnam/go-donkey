
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import JourneyMap from "../map/JourneyMap";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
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

// ====================================
// MAIN SECTION
// ====================================

export default function JourneyUpdates() {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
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
            className="updates__card"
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

          <article className="updates__card">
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

            <div className="updates__empty">
              <i className="fa-solid fa-feather" aria-hidden="true" />
              <p>New stories are coming soon.</p>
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

          {/* =====================
              LATEST VIDEOS
          ===================== */}

          <article className="updates__card">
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
