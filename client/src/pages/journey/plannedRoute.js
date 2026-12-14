import routeStops from "../../data/plannedRoute.json";

// MapTiler Directions returns encoded polylines with six decimal places.
function decodePolyline6(encoded) {
  const points = [];
  let index = 0;
  let lat = 0;
  let lon = 0;

  while (index < encoded.length) {
    const deltas = [];
    for (let coordinate = 0; coordinate < 2; coordinate += 1) {
      let value = 0;
      let shift = 0;
      let byte;
      do {
        byte = encoded.charCodeAt(index) - 63;
        index += 1;
        value |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      deltas.push(value & 1 ? ~(value >> 1) : value >> 1);
    }
    lat += deltas[0];
    lon += deltas[1];
    points.push([lat / 1e6, lon / 1e6]);
  }

  return points;
}

function distanceMeters([latA, lonA], [latB, lonB]) {
  const radians = Math.PI / 180;
  const latitudeDelta = (latB - latA) * radians;
  const longitudeDelta = (lonB - lonA) * radians;
  const arc = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latA * radians) * Math.cos(latB * radians) *
    Math.sin(longitudeDelta / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.sqrt(arc));
}

function distanceFromSegmentSquared(point, start, end) {
  const metersPerLatitude = 111320;
  const metersPerLongitude = metersPerLatitude * Math.cos(start[0] * Math.PI / 180);
  const x = (point[1] - start[1]) * metersPerLongitude;
  const y = (point[0] - start[0]) * metersPerLatitude;
  const endX = (end[1] - start[1]) * metersPerLongitude;
  const endY = (end[0] - start[0]) * metersPerLatitude;
  const lengthSquared = endX ** 2 + endY ** 2;
  const portion = lengthSquared ? Math.max(0, Math.min(1, (x * endX + y * endY) / lengthSquared)) : 0;
  return (x - portion * endX) ** 2 + (y - portion * endY) ** 2;
}

function simplifyForDisplay(points) {
  if (points.length <= 2) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const pending = [[0, points.length - 1]];
  const toleranceSquared = 90 ** 2;

  while (pending.length) {
    const [start, end] = pending.pop();
    let farthest = 0;
    let farthestIndex = -1;
    for (let index = start + 1; index < end; index += 1) {
      const distance = distanceFromSegmentSquared(points[index], points[start], points[end]);
      if (distance > farthest) {
        farthest = distance;
        farthestIndex = index;
      }
    }
    if (farthestIndex !== -1 && farthest > toleranceSquared) {
      keep[farthestIndex] = 1;
      pending.push([start, farthestIndex], [farthestIndex, end]);
    }
  }

  return points.filter((_, index) => keep[index]);
}

const legs = routeStops.slice(1).map((stop, index) => {
  const points = simplifyForDisplay(decodePolyline6(stop.encodedPath));
  const distances = [0];
  for (let pointIndex = 1; pointIndex < points.length; pointIndex += 1) {
    distances.push(distances[pointIndex - 1] + distanceMeters(points[pointIndex - 1], points[pointIndex]));
  }
  return {
    city: stop.city,
    startDay: routeStops[index].day,
    endDay: stop.day,
    distanceKm: stop.distanceKm,
    points,
    distances,
    totalMeters: distances.at(-1),
  };
});

export const planStart = { city: routeStops[0].city, position: legs[0].points[0] };
export const totalPlannedRouteKm = legs.reduce((total, leg) => total + leg.distanceKm, 0);

export function getPlanAtDay(day) {
  if (day === 0) return { path: [planStart.position], location: planStart };

  const path = [];
  for (const leg of legs) {
    if (day >= leg.endDay) {
      path.push(...leg.points);
      if (day === leg.endDay) {
        return { path, location: { city: leg.city, position: leg.points.at(-1) } };
      }
      continue;
    }

    const targetMeters = leg.totalMeters * (day - leg.startDay) / (leg.endDay - leg.startDay);
    let index = 1;
    while (index < leg.distances.length - 1 && leg.distances[index] < targetMeters) index += 1;
    const segmentMeters = leg.distances[index] - leg.distances[index - 1];
    const portion = segmentMeters ? (targetMeters - leg.distances[index - 1]) / segmentMeters : 0;
    const position = leg.points[index - 1].map((value, coordinate) =>
      value + (leg.points[index][coordinate] - value) * portion
    );
    path.push(...leg.points.slice(0, index), position);
    return { path, location: { city: `Towards ${leg.city}`, position } };
  }

  return { path, location: { city: legs.at(-1).city, position: legs.at(-1).points.at(-1) } };
}

export function getPlanDayAtDistance(distanceKm) {
  const targetKm = Math.max(0, Math.min(distanceKm, totalPlannedRouteKm));
  if (targetKm >= totalPlannedRouteKm) return legs.at(-1).endDay;

  let completedKm = 0;
  for (const leg of legs) {
    const nextKm = completedKm + leg.distanceKm;
    if (targetKm <= nextKm) {
      const portion = leg.distanceKm ? (targetKm - completedKm) / leg.distanceKm : 0;
      return leg.startDay + portion * (leg.endDay - leg.startDay);
    }
    completedKm = nextKm;
  }

  return legs.at(-1).endDay;
}

export const fullPlannedRoute = getPlanAtDay(legs.at(-1).endDay);

const routeBounds = fullPlannedRoute.path.reduce(
  ([[south, west], [north, east]], [latitude, longitude]) => [
    [Math.min(south, latitude), Math.min(west, longitude)],
    [Math.max(north, latitude), Math.max(east, longitude)],
  ],
  [[Infinity, Infinity], [-Infinity, -Infinity]]
);

export const plannedRouteBounds = [
  [routeBounds[0][0] - 0.1, routeBounds[0][1] - 0.1],
  [routeBounds[1][0] + 0.1, routeBounds[1][1] + 0.1],
];
