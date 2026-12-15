const mapTilerKey = import.meta.env.VITE_MAPTILER_KEY ?? "";
const mapTilerStyleId = import.meta.env.VITE_MAPTILER_STYLE_ID?.trim() || "streets-v4";
const mapTilerStylePath = `https://api.maptiler.com/maps/${encodeURIComponent(mapTilerStyleId)}`;

// Any XYZ tile service can be used by changing these environment variables.
export const mapTiles = {
  url:
    import.meta.env.VITE_MAP_TILE_URL ||
    `${mapTilerStylePath}/256/{z}/{x}/{y}.png?key=${encodeURIComponent(mapTilerKey)}`,
  vectorStyleUrl: mapTilerKey && !import.meta.env.VITE_MAP_TILE_URL
    ? `${mapTilerStylePath}/style.json?key=${encodeURIComponent(mapTilerKey)}`
    : null,
  attribution:
    import.meta.env.VITE_MAP_TILE_ATTRIBUTION ||
    '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
};
