import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import JourneyMap from "../map/JourneyMap";
import JourneyPlanner from "./JourneyPlanner";
import useJourneyPlanner from "./useJourneyPlanner";
import { fullPlannedRoute, plannedRouteBounds, planStart } from "../../pages/journey/plannedRoute";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import "./HomeJourneyMap.css";

const routeActivity = {
  label: "Planned route",
  icon: "fa-route",
  description: "Illustrative route preview",
};

const liveActivity = {
  label: "Latest public update",
  icon: "fa-location-dot",
  description: "Public journey location",
};

const startingPointActivity = {
  label: "Planned starting point",
  icon: "fa-location-dot",
  description: "Đất Mũi, Cà Mau",
};

const startingPointLocation = {
  ...planStart,
  country: "Vietnam",
  status: "planned",
  updatedAt: null,
};

function HomeJourneyMap({ liveLocation = null }) {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const [mode, setMode] = useState("route");
  const planner = useJourneyPlanner();
  const { planLocation, planPath } = planner;
  const showingLive = mode === "live";

  return (
    <section className="home-journey-map" aria-labelledby="home-journey-map-title">
      <div className="home-journey-map__inner">
        <div className="home-journey-map__heading">
          <div>
            <p className="home-journey-map__eyebrow">Follow our footsteps</p>
            <h2 id="home-journey-map-title">Follow the Journey</h2>
          </div>
          <p>Explore the planned route through Vietnam. Public live updates will appear here when the walk begins.</p>
        </div>

        <div className="home-journey-map__frame">
          {showingLive ? (
            <>
              <JourneyMap
                location={liveLocation ?? startingPointLocation}
                activity={liveLocation ? liveActivity : startingPointActivity}
                height="100%"
                followLocationZoom={8}
                scrollWheelZoom={false}
                showLocationPopup={false}
              />
              {!liveLocation && (
                <p className="home-journey-map__preview-note" role="status">
                  Đất Mũi · Starting point preview. Live tracking has not started yet.
                </p>
              )}
            </>
          ) : (
            <JourneyMap
              location={{ ...planLocation, country: "Vietnam", status: "planned", updatedAt: null }}
              activity={routeActivity}
              routeStart={planStart}
              routePath={planPath}
              fullRoutePath={fullPlannedRoute.path}
              mapBounds={plannedRouteBounds}
              height="100%"
              scrollWheelZoom={false}
              showLocationPopup={false}
            />
          )}
        </div>

        {!showingLive && <JourneyPlanner id="home-journey-plan-day" planner={planner} />}

        <div className="home-journey-map__actions">
          <p>{showingLive ? liveLocation ? "Latest public journey location" : "Starting point preview · Đất Mũi" : "Illustrative route · Đất Mũi to Lũng Cú"}</p>
          <div>
            <button type="button" onClick={() => setMode(showingLive ? "route" : "live") }>
              {showingLive ? "Back to route preview" : "View live map"}
              <i className={`fa-solid ${showingLive ? "fa-arrow-left" : "fa-arrow-right"}`} aria-hidden="true" />
            </button>
            <Link to={getLocalizedPath("journey", language)}>Explore the full journey</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeJourneyMap;
