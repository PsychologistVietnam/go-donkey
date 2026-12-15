const administrativeLabelIds = {
  city_label: [81768986849, 355573363489, 145012745473],
  state_label: [90659267, 216100803, 216104419],
};

const islandGroups = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Paracel Islands" },
      geometry: { type: "Point", coordinates: [112.5, 16.5] },
    },
    {
      type: "Feature",
      properties: { name: "Spratly Islands" },
      geometry: { type: "Point", coordinates: [114, 10] },
    },
  ],
};

export function withInternationalIslandNames(style) {
  const archipelagoLayer = style.layers.find((layer) => layer["source-layer"] === "archipelago_label" && layer.type === "symbol");

  return {
    ...style,
    sources: {
      ...style.sources,
      "gdonkey-island-groups": { type: "geojson", data: islandGroups },
    },
    layers: [
      ...style.layers.map((layer) => {
        const ids = administrativeLabelIds[layer["source-layer"]];
        if (layer.type !== "symbol" || !ids) return layer;

        return {
          ...layer,
          filter: ["all", ...(layer.filter ? [layer.filter] : []), ["!", ["in", ["id"], ["literal", ids]]]],
        };
      }),
      {
        id: "gdonkey-island-group-labels",
        type: "symbol",
        source: "gdonkey-island-groups",
        minzoom: 4,
        maxzoom: 10,
        layout: {
          "symbol-placement": "point",
          "text-field": ["get", "name"],
          "text-font": archipelagoLayer?.layout?.["text-font"] ?? ["Open Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 4, 12, 7, 14, 9, 16],
          "text-allow-overlap": true,
        },
        paint: {
          "text-color": "#284e32",
          "text-halo-color": "#ffffff",
          "text-halo-width": 2,
        },
      },
    ],
  };
}
