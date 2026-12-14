import { useEffect, useMemo, useRef, useState } from "react";
import { getPlanAtDay, getPlanDayAtDistance, totalPlannedRouteKm } from "../../pages/journey/plannedRoute";

function getPlanDate(day) {
  const date = new Date(Date.UTC(2027, 8, 4 + day));
  const datePart = String(date.getUTCDate()).padStart(2, "0");
  const monthPart = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${datePart}/${monthPart}/${date.getUTCFullYear()}`;
}

function useJourneyPlanner() {
  const [selectedDistanceKm, setSelectedDistanceKm] = useState(0);
  const sliderFrameRef = useRef(null);
  const pendingDistanceRef = useRef(0);
  const planDay = Math.round(getPlanDayAtDistance(selectedDistanceKm));
  const { path: planPath, location: planLocation } = useMemo(() => getPlanAtDay(planDay), [planDay]);
  const planProgress = Math.round((Math.min(selectedDistanceKm, totalPlannedRouteKm) / totalPlannedRouteKm) * 100);
  const planDate = getPlanDate(planDay);

  useEffect(() => () => {
    if (sliderFrameRef.current !== null) cancelAnimationFrame(sliderFrameRef.current);
  }, []);

  const handleSliderInput = (event) => {
    const distance = Number(event.currentTarget.value);
    pendingDistanceRef.current = distance;
    event.currentTarget.style.setProperty(
      "--journey-slider-progress",
      `${Math.min(100, (distance / totalPlannedRouteKm) * 100)}%`
    );
    if (sliderFrameRef.current !== null) return;
    sliderFrameRef.current = requestAnimationFrame(() => {
      sliderFrameRef.current = null;
      setSelectedDistanceKm(pendingDistanceRef.current);
    });
  };

  return { selectedDistanceKm, planDay, planPath, planLocation, planProgress, planDate, handleSliderInput };
}

export default useJourneyPlanner;
