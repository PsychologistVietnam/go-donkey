import { useSiteCopy } from "../../routing/useSiteCopy";
import { totalPlannedRouteKm } from "../../pages/journey/plannedRoute";
import "./JourneyPlanner.css";

function JourneyPlanner({ id, planner }) {
  const t = useSiteCopy();
  const { selectedDistanceKm, planDay, planProgress, planDate, handleSliderInput } = planner;

  return (
    <div className="journey-planner" aria-label={t("Journey planner from Đất Mũi to Lũng Cú")}>
      <div className="journey-planner__intro">
        <i className="fa-solid fa-route" aria-hidden="true" />
        <div>
          <h3>{t("Journey Planner")}</h3>
          <p>{t("Day") + " "}{planDay}{" " + t("of 350. Move the slider to explore our planned progress.")}</p>
        </div>
      </div>
      <div className="journey-planner__controls">
        <div className="journey-planner__route">
          <div><strong>{t("Start")}</strong><span className="journey-planner__dot" /><span>Đất Mũi</span></div>
          <input
            className="journey-planner__slider"
            id={id}
            type="range"
            min="0"
            max={Math.ceil(totalPlannedRouteKm)}
            defaultValue={0}
            style={{ "--journey-slider-progress": `${Math.min(100, (selectedDistanceKm / totalPlannedRouteKm) * 100)}%` }}
            onInput={handleSliderInput}
            aria-label={t("Explore the journey")}
            aria-valuetext={t("Day {day}, {date}, {progress}% of the illustrated route", { day: planDay, date: planDate, progress: planProgress })}
          />
          <div><strong>{t("Finish")}</strong><span className="journey-planner__dot" /><span>Lũng Cú</span></div>
        </div>
      </div>
    </div>
  );
}

export default JourneyPlanner;
