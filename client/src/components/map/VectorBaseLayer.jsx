import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { mapTiles } from "./mapTiles";
import { withInternationalIslandNames } from "./mapIslandLabels";

function VectorBaseLayer({ onReady, onFailure }) {
  const map = useMap();

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let layer;
    let vectorMap;

    map.attributionControl?.addAttribution(mapTiles.attribution);

    const fail = () => {
      if (!active) return;
      active = false;
      controller.abort();
      vectorMap?.off("error", fail);
      if (layer && map.hasLayer(layer)) map.removeLayer(layer);
      onFailure();
    };

    Promise.all([
      fetch(mapTiles.vectorStyleUrl, { signal: controller.signal }).then((response) => {
        if (!response.ok) throw new Error("Map style unavailable");
        return response.json();
      }),
      import("maplibre-gl"),
      import("@maplibre/maplibre-gl-leaflet"),
      import("maplibre-gl/dist/maplibre-gl.css"),
      import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url"),
    ])
      .then(([style, maplibre, adapter, , worker]) => {
        if (!active) return;
        maplibre.setWorkerUrl(worker.default);
        layer = adapter.maplibreGL({
          style: withInternationalIslandNames(style),
          interactive: false,
          attributionControl: false,
        });
        map.addLayer(layer);
        vectorMap = layer.getMaplibreMap();
        vectorMap.on("error", fail);
        vectorMap.once("idle", () => {
          if (active) onReady();
        });
      })
      .catch((error) => {
        if (error.name !== "AbortError") fail();
      });

    return () => {
      active = false;
      controller.abort();
      vectorMap?.off("error", fail);
      if (layer && map.hasLayer(layer)) map.removeLayer(layer);
      map.attributionControl?.removeAttribution(mapTiles.attribution);
    };
  }, [map, onReady, onFailure]);

  return null;
}

export default VectorBaseLayer;
