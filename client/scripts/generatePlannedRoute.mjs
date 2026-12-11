// Run from client/ after configuring VITE_MAPTILER_KEY in .env.local.
// Routing responses are saved once; website visitors do not call the Directions API.
import { readFile, writeFile } from "node:fs/promises";

const stops = [
  { day: 0, city: "Đất Mũi", position: [8.63, 104.75] },
  { day: 5, city: "Năm Căn", position: [8.75, 104.99] },
  { day: 9, city: "Đầm Dơi", position: [8.99, 105.2] },
  { day: 15, city: "U Minh", position: [9.4, 105.1] },
  { day: 21, city: "Vị Thanh", position: [9.79, 105.47] },
  { day: 27, city: "Sa Đéc", position: [10.29, 105.77] },
  { day: 33, city: "Cao Lãnh", position: [10.46, 105.63] },
  { day: 41, city: "Mộc Hóa", position: [10.75, 106.17] },
  { day: 45, city: "Trảng Bàng", position: [11.03, 106.34] },
  { day: 50, city: "Dầu Tiếng", position: [11.27, 106.35] },
  { day: 57, city: "Lộc Ninh", position: [11.84, 106.57] },
  { day: 66, city: "Bù Đăng", position: [11.75, 107.25] },
  { day: 74, city: "Gia Nghĩa", position: [12, 107.69] },
  { day: 83, city: "Hồ Lắk", position: [12.4, 108.2] },
  { day: 91, city: "Buôn Hồ", position: [12.9, 108.27] },
  { day: 100, city: "An Khê", position: [13.95, 108.65] },
  { day: 110, city: "Măng Đen", position: [14.59, 108.26] },
  { day: 126, city: "P'Rao", position: [15.88, 107.65] },
  { day: 128, city: "Hòa Vang", position: [16.03, 108.12] },
  { day: 129, city: "Cẩm Lệ", position: [16.03, 108.2] },
  { day: 130, city: "Đà Nẵng", position: [16.05, 108.21] },
  { day: 134, city: "Đèo Hải Vân", position: [16.19, 108.13] },
  { day: 138, city: "Lăng Cô", position: [16.23, 108.08] },
  { day: 144, city: "Bạch Mã", position: [16.2, 107.84] },
  { day: 151, city: "Nam Đông", position: [16.16, 107.71] },
  { day: 159, city: "A Lưới", position: [16.27, 107.23] },
  { day: 169, city: "Cam Lộ", position: [16.8, 106.97] },
  { day: 184, city: "Phong Nha", position: [17.59, 106.28] },
  { day: 200, city: "Hương Khê", position: [18.18, 105.71] },
  { day: 219, city: "Con Cuông", position: [19.05, 104.88] },
  { day: 241, city: "Cẩm Thủy", position: [20.2, 105.47] },
  { day: 256, city: "Mai Châu", position: [20.66, 105.07] },
  { day: 279, city: "Nghĩa Lộ", position: [21.6, 104.51] },
  { day: 302, city: "Bắc Hà", position: [22.53, 104.29] },
  { day: 321, city: "Hà Giang", position: [22.82, 104.98] },
  { day: 340, city: "Đồng Văn", position: [23.28, 105.36] },
  { day: 350, city: "Lũng Cú", position: [23.36, 105.31] },
];

const cityCenters = [
  ["Cà Mau", 9.176, 105.151],
  ["Cần Thơ", 10.04, 105.78], ["Ho Chi Minh City", 10.82, 106.63],
  ["Đà Lạt", 11.94, 108.46], ["Buôn Ma Thuột", 12.67, 108.05],
  ["Nha Trang", 12.24, 109.19], ["Pleiku", 13.98, 108],
  ["Kon Tum", 14.35, 108], ["Huế", 16.47, 107.58],
  ["Vinh", 18.67, 105.68], ["Hà Nội", 21.03, 105.85],
];

function decodePolyline6(encoded) {
  let index = 0;
  let lat = 0;
  let lon = 0;
  const points = [];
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

function distanceKm([latA, lonA], [latB, lonB]) {
  const radians = Math.PI / 180;
  const latitudeDelta = (latB - latA) * radians;
  const longitudeDelta = (lonB - lonA) * radians;
  const arc = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latA * radians) * Math.cos(latB * radians) *
    Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(arc));
}

const env = await readFile(new URL("../.env.local", import.meta.url), "utf8");
const keyLine = env.split(/\r?\n/).find((line) => line.startsWith("VITE_MAPTILER_KEY="));
const key = keyLine?.slice("VITE_MAPTILER_KEY=".length).replace(/^['"]|['"]$/g, "");
if (!key) throw new Error("VITE_MAPTILER_KEY is missing");

const output = [{ ...stops[0], encodedPath: null, distanceKm: 0 }];
for (let index = 1; index < stops.length; index += 1) {
  const from = stops[index - 1];
  const to = stops[index];
  const url = new URL("https://api.maptiler.com/routing/v1/directions");
  url.searchParams.append("location", `${from.position[1]},${from.position[0]}`);
  url.searchParams.append("location", `${to.position[1]},${to.position[0]}`);
  url.searchParams.set("profile", "pedestrian");
  url.searchParams.set("response.additionalData.detailLevel", "instructions");
  url.searchParams.set("key", key);

  const response = await fetch(url);
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(`${from.city} → ${to.city}: ${response.status} ${detail.code ?? "routing failed"}`);
  }
  const result = await response.json();
  const leg = result.route?.legs?.[0];
  if (typeof leg?.geometry !== "string") {
    throw new Error(`${from.city} → ${to.city}: missing encoded route geometry`);
  }

  const points = decodePolyline6(leg.geometry);
  const streetNames = leg.steps?.map((step) => step.streetName ?? "") ?? [];
  const ql1Pattern = /(?:\bQL[.\s]*1A?\b|quốc\s*lộ\s*1A?\b|national\s*(?:route|highway)\s*1A?\b)/iu;
  const ql1Steps = leg.steps?.filter((step) => ql1Pattern.test(step.streetName ?? "")) ?? [];
  const ql1Names = [...new Set(ql1Steps.map((step) => step.streetName))];
  const ql1Km = ql1Steps.reduce((sum, step) => sum + step.length, 0);
  const cityWarnings = cityCenters.filter(([, lat, lon]) =>
    points.some((point) => distanceKm(point, [lat, lon]) < 5)
  ).map(([name]) => name);

  output.push({ ...to, encodedPath: leg.geometry, distanceKm: result.route.summary.totalLength });
  console.log(`${from.city} → ${to.city}: ${result.route.summary.totalLength.toFixed(1)} km, ${points.length} points`);
  if (ql1Names.length) {
    console.warn(`  QL1: ${ql1Km.toFixed(3)} km (${ql1Names.join(", ")})`);
    for (const step of ql1Steps) {
      console.warn(`    ${step.length.toFixed(3)} km from ${JSON.stringify(points[step.beginIndex])} to ${JSON.stringify(points[step.endIndex])}`);
    }
  }
  if (cityWarnings.length) console.warn(`  Near city: ${cityWarnings.join(", ")}`);
  if (streetNames.some((name) => /[\u1780-\u17ff]/u.test(name))) {
    console.warn("  Possible border crossing: Khmer street name");
  }
}

await writeFile(
  new URL("../src/data/plannedRoute.json", import.meta.url),
  `${JSON.stringify(output, null, 2)}\n`,
  "utf8",
);
