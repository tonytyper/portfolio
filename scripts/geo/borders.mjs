// Builds the dim border overlay: US state lines, country lines and coastlines, clipped to the
// part of the map the site can show and simplified for the web.
//
// Source: Natural Earth (public domain) via the us-atlas and world-atlas TopoJSON packages.
// Usage: node scripts/geo/borders.mjs   (writes public/data/atlas.json)

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { mesh, feature } from 'topojson-client';

const BOX = { lon0: -160, lon1: -60, lat0: -40, lat1: 62 };
const TOL = 0.025; // degrees, Douglas-Peucker tolerance

const load = async (p) => JSON.parse(await readFile(new URL(`../../node_modules/${p}`, import.meta.url)));
const us = await load('us-atlas/states-10m.json');
const world = await load('world-atlas/countries-50m.json');
const land = await load('world-atlas/land-50m.json');

function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  // A closed ring has matching ends, so split it at its farthest point and do each half.
  const [fx, fy] = pts[0],
    [lx, ly] = pts[pts.length - 1];
  if (fx === lx && fy === ly && pts.length > 4) {
    let far = 1,
      fd = 0;
    pts.forEach(([x, y], i) => {
      const d = Math.hypot(x - fx, y - fy);
      if (d > fd) {
        fd = d;
        far = i;
      }
    });
    return [...simplify(pts.slice(0, far + 1), tol).slice(0, -1), ...simplify(pts.slice(far), tol)];
  }
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a],
      [bx, by] = pts[b];
    const dx = bx - ax,
      dy = by - ay,
      L = Math.hypot(dx, dy) || 1e-9;
    let best = -1,
      bd = tol;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L;
      if (d > bd) {
        bd = d;
        best = i;
      }
    }
    if (best > 0) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

const inBox = ([x, y]) => x >= BOX.lon0 && x <= BOX.lon1 && y >= BOX.lat0 && y <= BOX.lat1;

/** Split lines where they leave the box, simplify, and pack as integer hundredths of a degree. */
function pack(lines) {
  const out = [];
  for (const line of lines) {
    let run = [];
    const flush = () => {
      if (run.length > 1) {
        const s = simplify(run, TOL);
        if (s.length > 1) out.push(s.flatMap(([x, y]) => [Math.round(x * 100), Math.round(y * 100)]));
      }
      run = [];
    };
    for (const p of line) {
      if (inBox(p)) run.push(p);
      else flush();
    }
    flush();
  }
  return out;
}

const states = mesh(us, us.objects.states, (a, b) => a !== b).coordinates;
const countries = mesh(world, world.objects.countries, (a, b) => a !== b).coordinates;
const coast = mesh(land, land.objects.land).coordinates;
const nv = feature(us, us.objects.states).features.find((f) => f.properties.name === 'Nevada');
const nvRing = nv.geometry.type === 'Polygon' ? nv.geometry.coordinates[0] : nv.geometry.coordinates[0][0];

const atlas = {
  source: 'Natural Earth via us-atlas and world-atlas',
  states: pack(states),
  countries: pack(countries),
  coast: pack(coast),
  nevada: pack([nvRing])[0],
};
await mkdir(new URL('../../public/data/', import.meta.url), { recursive: true });
const json = JSON.stringify(atlas);
await writeFile(new URL('../../public/data/atlas.json', import.meta.url), json);
const pts = (k) => atlas[k].reduce((a, l) => a + l.length / 2, 0);
console.log(
  `atlas.json ${(json.length / 1024).toFixed(0)} KB: states ${pts('states')} pts, countries ${pts('countries')}, coast ${pts('coast')}, nevada ${atlas.nevada.length / 2}`,
);
