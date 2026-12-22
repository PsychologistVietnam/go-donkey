import { Link, useLocation } from "react-router-dom";
import JourneyMap from "../map/JourneyMap";
import JourneyPlanner from "./JourneyPlanner";
import useJourneyPlanner from "./useJourneyPlanner";
import { fullPlannedRoute, planStart, totalPlannedRouteKm } from "../../pages/journey/plannedRoute";
import { getLanguageFromPath, getLocalizedPath } from "../../routing/paths";
import "./HomeJourneyMap.css";

const plannedStepsPerDay = 1700;

const routeActivity = {
  label: "Planned route",
  icon: "fa-route",
  description: "Illustrative route preview",
};

function HomeJourneyMap() {
  const { pathname } = useLocation();
  const language = getLanguageFromPath(pathname);
  const planner = useJourneyPlanner();
  const { selectedDistanceKm, planDay, planLocation, planPath, planProgress, planDate } = planner;
  const plannedDistanceKm = Math.round(Math.min(selectedDistanceKm, totalPlannedRouteKm));
  const plannedSteps = planDay * plannedStepsPerDay;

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

        <div className="home-journey-map__layout">
          <div className="home-journey-map__frame">
            <JourneyMap
              location={{ ...planLocation, country: "Vietnam", status: "planned", updatedAt: null }}
              activity={routeActivity}
              routeStart={planStart}
              routePath={planPath}
              fullRoutePath={fullPlannedRoute.path}
              followLocationZoom={8}
              height="100%"
              scrollWheelZoom={false}
              showLocationPopup={false}
            />
          </div>

          <aside className="home-journey-map__overview" aria-labelledby="home-journey-overview-title">
            <div className="home-journey-map__overview-heading">
              <h3 id="home-journey-overview-title">Journey Overview</h3>
              <div
                className="home-journey-map__progress-ring"
                style={{ "--home-journey-progress": `${planProgress}%` }}
                aria-label={`${planProgress}% of illustrated route`}
              >
                <strong>{planProgress}%</strong>
                <span>of route</span>
              </div>
            </div>

            <dl className="home-journey-map__details">
              <div>
                <dt><i className="fa-solid fa-location-dot" aria-hidden="true" />Location</dt>
                <dd>{planLocation.city}</dd>
              </div>
              <div>
                <dt><i className="fa-regular fa-calendar" aria-hidden="true" />Planned date</dt>
                <dd>{planDate}</dd>
              </div>
              <div>
                <dt><i className="fa-regular fa-calendar-days" aria-hidden="true" />Duration</dt>
                <dd>350 days</dd>
              </div>
              <div>
                <dt><i className="fa-solid fa-route" aria-hidden="true" />Route</dt>
                <dd>{Math.round(totalPlannedRouteKm).toLocaleString("en-GB")} km</dd>
              </div>
              <div>
                <dt><i className="fa-solid fa-person-walking" aria-hidden="true" />Distance previewed</dt>
                <dd>{plannedDistanceKm.toLocaleString("en-GB")} km</dd>
              </div>
              <div>
                <dt><i className="fa-solid fa-shoe-prints" aria-hidden="true" />Steps previewed</dt>
                <dd>{plannedSteps.toLocaleString("en-GB")}</dd>
              </div>
            </dl>

            <div className="home-journey-map__along-way">
              <h4>Along the way</h4>
              <ul>
                <li>Walk through villages and meet local communities.</li>
                <li>Visit schools and make space for mental health conversations.</li>
                <li>Share stories from the road with permission.</li>
              </ul>
              <Link to={getLocalizedPath("visits", language)}>Explore visits <span aria-hidden="true">→</span></Link>
            </div>
          </aside>

          <JourneyPlanner id="home-journey-plan-day" planner={planner} />
        </div>

      </div>
    </section>
  );
}

export default HomeJourneyMap;
