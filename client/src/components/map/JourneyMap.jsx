import { useSiteCopy } from "../../routing/useSiteCopy";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  Polyline,
  Tooltip,
  Popup,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./JourneyMap.css";
import { mapTiles } from "./mapTiles";
import VectorBaseLayer from "./VectorBaseLayer";

function ResizeMapOnOpen({ isVisible, bounds, verticalFocusOffset = 0 }) {
  const map = useMap();
  const baseCenterRef = useRef(null);
  const focusOffsetRef = useRef(verticalFocusOffset);

  useLayoutEffect(() => {
    focusOffsetRef.current = verticalFocusOffset;
  }, [verticalFocusOffset]);

  useEffect(() => {
    if (!isVisible) return undefined;

    let frame;
    const syncMapSize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        map.invalidateSize({ animate: false });
        if (bounds) {
          map.fitBounds(bounds, { padding: [10, 10], animate: false });
          baseCenterRef.current = map.getCenter();
          const center = baseCenterRef.current;
          map.panTo([center.lat + focusOffsetRef.current, center.lng], { animate: false });
        }
      });
    };

    syncMapSize();
    const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(syncMapSize) : null;
    resizeObserver?.observe(map.getContainer());
    window.addEventListener("resize", syncMapSize);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", syncMapSize);
    };
  }, [isVisible, map, bounds]);

  useEffect(() => {
    if (!isVisible || !bounds || !baseCenterRef.current) return;
    const center = baseCenterRef.current;
    map.panTo([center.lat + verticalFocusOffset, center.lng], {
      animate: true,
      duration: 0.35,
    });
  }, [isVisible, map, bounds, verticalFocusOffset]);

  return null;
}

function FollowPlanLocation({ position, zoom, start }) {
  const map = useMap();

  useEffect(() => {
    const follow = () => {
      const center = map.project(position, zoom);
      if (start) {
        // Show the Mekong Delta above Đất Mũi, then ease back to the marker inland.
        const size = map.getSize();
        const northOfStart = map.project(start, zoom).y - center.y;
        const offset = Math.max(0, size.y * 0.39 - northOfStart);
        center.y -= offset;
        center.x += Math.min(size.x * 0.12, offset * 0.8);
      }
      map.setView(map.unproject(center, zoom), zoom, { animate: false });
    };

    follow();
    map.on("resize", follow);
    return () => map.off("resize", follow);
  }, [map, position, zoom, start]);

  return null;
}

function JourneyMap({
  location,
  activity,
  height = "30rem",
  className = "",
  isVisible = true,
  routeStart = null,
  routePath = null,
  fullRoutePath = null,
  mapBounds = null,
  followLocationZoom = null,
  scrollWheelZoom = true,
  showLocationPopup = true,
}) {
  const t = useSiteCopy();
  const [vectorReady, setVectorReady] = useState(false);
  const [vectorFailed, setVectorFailed] = useState(false);
  const onVectorReady = useCallback(() => setVectorReady(true), []);
  const onVectorFailure = useCallback(() => {
    setVectorFailed(true);
    setVectorReady(false);
  }, []);

  const routePoints = routeStart
    ? routePath ?? [routeStart.position, location.position]
    : null;
  const nearNorthernEdge = mapBounds && location.position[0] > mapBounds[1][0] - 0.5;
  const verticalFocusOffset = mapBounds && routePoints && followLocationZoom == null
    ? location.position[0] >= 19.5
      ? 1
      : location.position[0] <= mapBounds[0][0] + 0.5
        ? -1
        : 0
    : 0;

  return (
    <div className={`journey-map ${className}`.trim()} style={{ height }}>
      <MapContainer
        center={routePoints && followLocationZoom == null ? undefined : location.position}
        zoom={routePoints && followLocationZoom == null ? undefined : followLocationZoom ?? 17}
        bounds={followLocationZoom == null ? mapBounds ?? routePoints ?? undefined : undefined}
        boundsOptions={followLocationZoom == null && (mapBounds || routePoints) ? { padding: [10, 10] } : undefined}
        zoomSnap={mapBounds ? 0 : routePoints ? 0.5 : 1}
        maxZoom={20}
        scrollWheelZoom={scrollWheelZoom}
        preferCanvas={Boolean(mapBounds && !routePoints)}
        className="journey-map__leaflet"
      >
        <ResizeMapOnOpen
          isVisible={isVisible}
          bounds={mapBounds}
          verticalFocusOffset={verticalFocusOffset}
        />
        {!vectorReady && <TileLayer attribution={mapTiles.attribution} url={mapTiles.url} />}
        {mapTiles.vectorStyleUrl && !vectorFailed && (
          <VectorBaseLayer onReady={onVectorReady} onFailure={onVectorFailure} />
        )}
        {followLocationZoom != null && (
          <FollowPlanLocation position={location.position} zoom={followLocationZoom} start={routeStart?.position} />
        )}

        {routePoints ? (
          <>
            {fullRoutePath?.length > 1 && <Polyline
              positions={fullRoutePath}
              pathOptions={{
                color: followLocationZoom == null ? "#d5a92c" : "#a16b11",
                weight: 2.5,
                opacity: 0.9,
                dashArray: "7 7",
                lineCap: "butt",
              }}
            />}
            {routePoints.length > 1 && <Polyline
              positions={routePoints}
              pathOptions={{ color: "#ca3658", weight: 3, dashArray: "8 7", lineCap: "butt" }}
            />}
          </>
        ) : (
          <Circle
            center={location.position}
            radius={300}
            pathOptions={{
              color: "#317d43",
              weight: 1.5,
              fillColor: "#459d59",
              fillOpacity: 0.15,
            }}
          />
        )}

        <CircleMarker
          center={location.position}
          radius={routePoints ? 11 : 9}
          pathOptions={{
            color: "#ffffff",
            weight: routePoints ? 4 : 3,
            fillColor: routePoints ? "#173b29" : location.status === "walking" ? "#2f8748" : "#d59a35",
            fillOpacity: 1,
          }}
        >
          <Tooltip
            permanent
            direction={nearNorthernEdge ? "bottom" : "top"}
            offset={nearNorthernEdge ? [0, 14] : [0, -12]}
            className="journey-map__tooltip"
          >
            <span className="journey-map__tooltip-content">
              <i className={`fa-solid ${activity.icon}`} aria-hidden="true" />
              {location.city}
            </span>
          </Tooltip>

          {showLocationPopup && <Popup>
            <div className="journey-map__popup">
              <span className="journey-map__popup-label">{t("DEMO LOCATION")}</span>

              <h3 className="journey-map__popup-title">
                {location.city}, {t(location.country)}
              </h3>

              <span
                className={`journey-map__activity journey-map__activity--${location.status}`}
              >
                <i className={`fa-solid ${activity.icon}`} aria-hidden="true" />
                {t(activity.label)}
              </span>

              <p className="journey-map__popup-description">
                {t(activity.description)}
              </p>

              <div className="journey-map__popup-time">
                <i className="fa-regular fa-clock" aria-hidden="true" />
                {location.updatedAt
                  ? `Updated ${new Date(location.updatedAt).toLocaleString("en-GB")}`
                  : t("Sample data — not live GPS")}
              </div>
            </div>
          </Popup>}
        </CircleMarker>
      </MapContainer>
    </div>
  );
}

export default JourneyMap;
