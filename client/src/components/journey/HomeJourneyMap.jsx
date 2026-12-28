import { useSiteCopy, useSiteLanguage } from "../../routing/useSiteCopy";
import { getDisplayLocale } from "../../routing/paths";
import JourneyMap from "../map/JourneyMap";
import JourneyPlanner from "./JourneyPlanner";
import useJourneyPlanner from "./useJourneyPlanner";
import { fullPlannedRoute, planStart, totalPlannedRouteKm } from "../../pages/journey/plannedRoute";
import "./HomeJourneyMap.css";

const plannedStepsPerDay = 1700;

const routeActivity = {
  label: "Planned route",
  icon: "fa-route",
  description: "Illustrative route preview",
};

function HomeJourneyMap() {
  const t = useSiteCopy();
  const displayLocale = getDisplayLocale(useSiteLanguage());
  const planner = useJourneyPlanner();
  const { selectedDistanceKm, planDay, planLocation, planPath, planProgress, planDate } = planner;
  const plannedDistanceKm = Math.round(Math.min(selectedDistanceKm, totalPlannedRouteKm));
  const plannedSteps = planDay * plannedStepsPerDay;

  return (
    <section className="home-journey-map" aria-labelledby="home-journey-map-title">
      <div className="home-journey-map__inner">
        <div className="home-journey-map__heading">
          <h2 id="home-journey-map-title">{t("Follow the Journey")}</h2>
          <p>{t("Explore the planned route through Vietnam. Public live updates will appear here when the walk begins.")}</p>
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

          <JourneyPlanner id="home-journey-plan-day" planner={planner} />

          <aside className="home-journey-map__overview" aria-labelledby="home-journey-overview-title">
            <div className="home-journey-map__overview-heading">
              <h3 id="home-journey-overview-title">{t("Journey Overview")}</h3>
              <div
                className="home-journey-map__progress-ring"
                style={{ "--home-journey-progress": `${planProgress}%` }}
                aria-label={t("{value}% of illustrated route", { value: planProgress })}
              >
                <strong>{planProgress}%</strong>
                <span>{t("of route")}</span>
              </div>
            </div>

            <dl className="home-journey-map__details">
              <div>
                <dt><i className="fa-solid fa-location-dot" aria-hidden="true" />{t("Location")}</dt>
                <dd>{planLocation.city}</dd>
              </div>
              <div>
                <dt><i className="fa-regular fa-calendar" aria-hidden="true" />{t("Planned date")}</dt>
                <dd>{planDate}</dd>
              </div>
              <div>
                <dt><i className="fa-regular fa-calendar-days" aria-hidden="true" />{t("Duration")}</dt>
                <dd>{t("350 days")}</dd>
              </div>
              <div>
                <dt><i className="fa-solid fa-route" aria-hidden="true" />{t("Route")}</dt>
                <dd>{Math.round(totalPlannedRouteKm).toLocaleString(displayLocale)} km</dd>
              </div>
              <div>
                <dt><i className="fa-solid fa-person-walking" aria-hidden="true" />{t("Distance previewed")}</dt>
                <dd>{plannedDistanceKm.toLocaleString(displayLocale)} km</dd>
              </div>
              <div>
                <dt><i className="fa-solid fa-shoe-prints" aria-hidden="true" />{t("Steps previewed")}</dt>
                <dd>{plannedSteps.toLocaleString(displayLocale)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default HomeJourneyMap;
