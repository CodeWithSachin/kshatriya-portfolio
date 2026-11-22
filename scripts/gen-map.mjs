/**
 * Generates the map behind the Bhumi (journey) chapter:
 *
 *   public/img/map-world.svg              the world's landmass, low detail
 *   public/img/map-south-asia.svg         the subcontinent's coast, high detail
 *   src/app/sections/journey-map.data.ts  the two cities, the US points, the
 *                                         route, the arcs and the two frames
 *
 * Both images share one coordinate system (the world frame), so the component
 * can stack them and draw on top without any maths at runtime.
 *
 * Everything is projected once, here, so nothing geographic ships as a runtime
 * library. Only coastlines are drawn: no country borders anywhere.
 *
 *   node scripts/gen-map.mjs     (after changing a city or the projection)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoDistance, geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const atlas = (name) => JSON.parse(readFileSync(require.resolve(`world-atlas/${name}`), 'utf8'));

const WIDTH = 1000;
const HEIGHT = 520;

const CITIES = {
  mumbai: [72.8777, 19.076],
  bengaluru: [77.5946, 12.9716],
};
/** Where the audience is: a spread across the US, not a list of offices. */
const US_CITIES = [
  ['NEW YORK', [-74.006, 40.7128]],
  ['CHICAGO', [-87.6298, 41.8781]],
  ['DALLAS', [-96.797, 32.7767]],
  ['MIAMI', [-80.1918, 25.7617]],
  ['SAN FRANCISCO', [-122.4194, 37.7749]],
];

const EARTH_RADIUS_KM = 6371;
/** Great-circle distance, rounded to the nearest 10 km. */
const km = (a, b) => Math.round((geoDistance(a, b) * EARTH_RADIUS_KM) / 10) * 10;

const projection = geoNaturalEarth1().fitExtent(
  [
    [10, 10],
    [WIDTH - 10, HEIGHT - 10],
  ],
  { type: 'Sphere' },
);
const round = (n) => Math.round(n * 10) / 10;
const point = (lonLat) => projection(lonLat).map(round);

// ---------------------------------------------------------------- world
const world = atlas('land-110m.json');
const worldPath = geoPath(projection).digits(1);
const worldSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">
<path d="${worldPath(geoGraticule10())}" fill="none" stroke="#f7f2e7" stroke-opacity="0.05" stroke-width="0.5"/>
<path d="${worldPath({ type: 'Sphere' })}" fill="none" stroke="#f7f2e7" stroke-opacity="0.1" stroke-width="0.6"/>
<path d="${worldPath(feature(world, world.objects.land))}" fill="#f7f2e7" fill-opacity="0.1"/>
</svg>
`;
writeFileSync(new URL('../public/img/map-world.svg', import.meta.url), worldSvg);

// ---------------------------------------------------------------- South Asia
const mumbai = point(CITIES.mumbai);
const bengaluru = point(CITIES.bengaluru);

// The opening frame: the subcontinent, with the two cities comfortably inside.
const [left, top] = projection([66, 37]);
const [right, bottom] = projection([93, 5]);
const indiaView = [left, top, right - left, bottom - top].map(round);

// Higher-detail coastline for the close-up, cut to a generous box around the
// frame. The component fades its edges out, so the cut is never seen.
const [clipLeft, clipTop] = projection([52, 44]);
const [clipRight, clipBottom] = projection([106, -2]);
const detail = atlas('land-50m.json');
const regionPath = geoPath(
  geoNaturalEarth1()
    .scale(projection.scale())
    .translate(projection.translate())
    .clipExtent([
      [clipLeft, clipTop],
      [clipRight, clipBottom],
    ]),
).digits(1);

writeFileSync(
  new URL('../public/img/map-south-asia.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">
<path d="${regionPath(feature(detail, detail.objects.land))}" fill="#f7f2e7" fill-opacity="0.14" stroke="#ffb45e" stroke-opacity="0.55" stroke-width="0.12" stroke-linejoin="round"/>
</svg>
`,
);

// ---------------------------------------------------------------- lines
/** A curve between two projected points, bowed toward the top of the map. */
function bow([x1, y1], [x2, y2], lift) {
  const distance = Math.hypot(x2 - x1, y2 - y1);
  const cx = round((x1 + x2) / 2);
  const cy = round((y1 + y2) / 2 - distance * lift);
  return `M${x1},${y1}Q${cx},${cy} ${x2},${y2}`;
}

const usPoints = US_CITIES.map(([, lonLat]) => point(lonLat));
const data = {
  WORLD_VIEW: [0, 0, WIDTH, HEIGHT],
  INDIA_VIEW: indiaView,
  MUMBAI: mumbai,
  BENGALURU: bengaluru,
  US_POINTS: usPoints,
  US_NAMES: US_CITIES.map(([name]) => name),
  US_KM: US_CITIES.map(([, lonLat]) => km(CITIES.bengaluru, lonLat)),
  ROUTE_KM: km(CITIES.mumbai, CITIES.bengaluru),
  ROUTE: bow(mumbai, bengaluru, -0.18),
  ARCS: usPoints.map((target, index) => bow(bengaluru, target, 0.2 + index * 0.035)),
};

const lines = Object.entries(data).map(([name, value]) => {
  const type = Array.isArray(value)
    ? Array.isArray(value[0])
      ? 'readonly Point[]'
      : typeof value[0] === 'string'
        ? 'readonly string[]'
        : name.endsWith('_KM')
          ? 'readonly number[]'
          : name.endsWith('_VIEW')
            ? 'ViewBox'
            : 'Point'
    : '';
  return `export const ${name}${type && `: ${type}`} = ${JSON.stringify(value)};`;
});

writeFileSync(
  new URL('../src/app/sections/journey-map.data.ts', import.meta.url),
  `// Generated by scripts/gen-map.mjs. Do not edit by hand.\n` +
    `export type Point = readonly [x: number, y: number];\n` +
    `export type ViewBox = readonly [x: number, y: number, width: number, height: number];\n\n` +
    lines.join('\n') +
    '\n',
);

console.log(
  `map-world.svg ${(worldSvg.length / 1024).toFixed(0)} KB, map-south-asia.svg and data written`,
);
