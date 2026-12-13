// Real elevation, built by scripts/geo/elevation.mjs from the AWS Terrain Tiles dataset.
// Each grid is a lossless WebP on a plain lat/lon grid with heights packed into two channels.
// The same data feeds the shader (as float textures) and the cursor readout (on the CPU), and
// both sample it the same way (a cubic B-spline), so the readout matches the lines you see.

export type GridName = 'metro' | 'detail' | 'wide';

export type Grid = {
  name: GridName;
  file: string;
  w: number;
  h: number;
  lon0: number;
  lon1: number;
  lat0: number;
  lat1: number;
  m: Float32Array; // meters, row-major from the north-west corner
};

export type ElevationData = { grids: Grid[] };

/** The order grids blend in, coarsest first. */
export const ORDER: GridName[] = ['wide', 'detail', 'metro'];

const base = import.meta.env.BASE_URL;

async function pixels(src: string) {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' })!;
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, c.width, c.height).data;
}

type Meta = Omit<Grid, 'm'> & { offset: number; scale: number };
let meta: Promise<{ grids: Meta[] }> | null = null;

/** Load some of the grids (all of them by default). */
export async function loadElevation(names: GridName[] = ORDER): Promise<ElevationData> {
  meta ??= fetch(`${base}data/elev.json`).then((r) => r.json());
  const all = (await meta).grids.filter((g) => names.includes(g.name));
  const grids = await Promise.all(
    all.map(async ({ offset, scale, ...g }) => {
      const px = await pixels(`${base}data/${g.file}`);
      const m = new Float32Array(g.w * g.h);
      for (let i = 0; i < m.length; i++) m[i] = (px[i * 4] * 256 + px[i * 4 + 1]) / scale - offset;
      return { ...g, m };
    }),
  );
  return { grids };
}

/** Cubic B-spline weights for a fractional position f in [0, 1). */
function bs(f: number): [number, number, number, number] {
  const f2 = f * f,
    f3 = f2 * f;
  return [(1 - 3 * f + 3 * f2 - f3) / 6, (4 - 6 * f2 + 3 * f3) / 6, (1 + 3 * f + 3 * f2 - 3 * f3) / 6, f3 / 6];
}

/**
 * Smooth sample of one grid in meters, or null outside it. A cubic B-spline over the
 * 4x4 cells around the point: it reproduces straight slopes exactly and turns the grid
 * into curves with no corners, which is what keeps contour lines from looking jagged.
 */
export function sampleGrid(g: Grid, lon: number, lat: number): number | null {
  if (lon < g.lon0 || lon > g.lon1 || lat > g.lat0 || lat < g.lat1) return null;
  const x = ((lon - g.lon0) / (g.lon1 - g.lon0)) * g.w - 0.5;
  const y = ((g.lat0 - lat) / (g.lat0 - g.lat1)) * g.h - 0.5;
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const wx = bs(x - ix),
    wy = bs(y - iy);
  let v = 0;
  for (let j = 0; j < 4; j++) {
    const row = Math.max(0, Math.min(g.h - 1, iy - 1 + j)) * g.w;
    let r = 0;
    for (let i = 0; i < 4; i++) r += wx[i] * g.m[row + Math.max(0, Math.min(g.w - 1, ix - 1 + i))];
    v += wy[j] * r;
  }
  return v;
}

/** How far inside a grid's edge a point is, 0 at the edge to 1 once `fade` degrees in. */
export function edgeWeight(g: Grid, lon: number, lat: number, fade: number) {
  const d = Math.min(lon - g.lon0, g.lon1 - lon, g.lat0 - lat, lat - g.lat1);
  return Math.max(0, Math.min(1, d / fade));
}

/** Degrees over which a finer grid fades into the coarser one around it. */
export function fadeOf(g: Grid) {
  return Math.min(g.lon1 - g.lon0, g.lat0 - g.lat1) * 0.05;
}

export const OCEAN_FLOOR = -4500;

/**
 * How much a grid should count at a zoom (px per degree of latitude). A grid much finer than
 * the screen would alias into speckle, so each one blends in only once its cells are about a
 * pixel across or more.
 */
export function zoomWeight(name: GridName, ky: number) {
  const ramp = (a: number, b: number) => Math.max(0, Math.min(1, (ky - a) / (b - a)));
  return name === 'metro' ? ramp(500, 900) : name === 'detail' ? ramp(40, 70) : 1;
}

/**
 * Elevation in meters: the finest grid that covers the point, blended into the coarser one
 * near its edges; deep ocean beyond the wide grid. With a zoom, grids too fine for it are left out.
 */
export function elevationAt(data: ElevationData, lon: number, lat: number, ky?: number) {
  let e = OCEAN_FLOOR;
  for (const name of ORDER) {
    const g = data.grids.find((x) => x.name === name);
    if (!g) continue;
    const v = sampleGrid(g, lon, lat);
    if (v === null) continue;
    const z = ky === undefined ? 1 : zoomWeight(name, ky);
    const k = name === 'wide' ? 1 : edgeWeight(g, lon, lat, fadeOf(g)) * z;
    e += (v - e) * k;
  }
  return e;
}

export type Level = { w: number; h: number; m: Float32Array };

/**
 * A pyramid of ever smoother, half-size copies of a grid (like mipmaps). Each level is the one
 * below filtered with a [1 3 3 1] / 8 kernel on both axes and halved. The map reads the level
 * whose cells are a few screen pixels across, which generalises the terrain to the zoom.
 */
export function pyramid(g: { w: number; h: number; m: Float32Array }): Level[] {
  const out: Level[] = [{ w: g.w, h: g.h, m: g.m }];
  const K = [1, 3, 3, 1];
  while (out.length < 12) {
    const a = out[out.length - 1];
    if (a.w < 8 || a.h < 8) break;
    // WebGL needs each level to be exactly half the one below, rounded down
    const w = Math.floor(a.w / 2),
      h = Math.floor(a.h / 2);
    const tmp = new Float32Array(w * a.h);
    for (let y = 0; y < a.h; y++)
      for (let x = 0; x < w; x++) {
        let v = 0;
        for (let k = 0; k < 4; k++) v += K[k] * a.m[y * a.w + Math.max(0, Math.min(a.w - 1, 2 * x - 1 + k))];
        tmp[y * w + x] = v / 8;
      }
    const m = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let v = 0;
        for (let k = 0; k < 4; k++) v += K[k] * tmp[Math.max(0, Math.min(a.h - 1, 2 * y - 1 + k)) * w + x];
        m[y * w + x] = v / 8;
      }
    out.push({ w, h, m });
  }
  return out;
}
