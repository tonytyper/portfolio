// Real elevation, built by scripts/geo/elevation.mjs from the AWS Terrain Tiles dataset.
// Each grid is a lossless WebP on a plain lat/lon grid with heights packed into two channels.
// The same data feeds the shader (as textures) and the cursor readout (on the CPU).

export type Grid = {
  name: string;
  file: string;
  w: number;
  h: number;
  lon0: number;
  lon1: number;
  lat0: number;
  lat1: number;
  img: ImageBitmap | HTMLImageElement;
  m: Float32Array; // meters, row-major from the north-west corner
};

export type ElevationData = { offset: number; scale: number; grids: Grid[] };

const base = import.meta.env.BASE_URL;

async function decode(src: string): Promise<{ img: HTMLImageElement; px: Uint8ClampedArray }> {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' })!;
  ctx.drawImage(img, 0, 0);
  return { img, px: ctx.getImageData(0, 0, c.width, c.height).data };
}

export async function loadElevation(): Promise<ElevationData> {
  const meta = await (await fetch(`${base}data/elev.json`)).json();
  const grids: Grid[] = await Promise.all(
    meta.grids.map(async (g: Omit<Grid, 'img' | 'm'>) => {
      const { img, px } = await decode(`${base}data/${g.file}`);
      const m = new Float32Array(g.w * g.h);
      for (let i = 0; i < m.length; i++) m[i] = (px[i * 4] * 256 + px[i * 4 + 1]) / meta.scale - meta.offset;
      return { ...g, img, m };
    }),
  );
  return { offset: meta.offset, scale: meta.scale, grids };
}

/** Bilinear sample of one grid in meters, or null outside it. */
export function sampleGrid(g: Grid, lon: number, lat: number): number | null {
  if (lon < g.lon0 || lon > g.lon1 || lat > g.lat0 || lat < g.lat1) return null;
  const x = ((lon - g.lon0) / (g.lon1 - g.lon0)) * g.w - 0.5;
  const y = ((g.lat0 - lat) / (g.lat0 - g.lat1)) * g.h - 0.5;
  const ix = Math.max(0, Math.min(g.w - 2, Math.floor(x)));
  const iy = Math.max(0, Math.min(g.h - 2, Math.floor(y)));
  const fx = Math.max(0, Math.min(1, x - ix)),
    fy = Math.max(0, Math.min(1, y - iy));
  const i = iy * g.w + ix;
  const a = g.m[i] + (g.m[i + 1] - g.m[i]) * fx;
  const b = g.m[i + g.w] + (g.m[i + g.w + 1] - g.m[i + g.w]) * fx;
  return a + (b - a) * fy;
}

/** How far inside a grid's edge a point is, 0 at the edge to 1 once `fade` degrees in. */
export function edgeWeight(g: Grid, lon: number, lat: number, fade: number) {
  const d = Math.min(lon - g.lon0, g.lon1 - lon, g.lat0 - lat, lat - g.lat1);
  return Math.max(0, Math.min(1, d / fade));
}

export const OCEAN_FLOOR = -4500;

/** Elevation in meters: the detail grid near Nevada, the wide grid elsewhere, deep ocean beyond. */
export function elevationAt(data: ElevationData, lon: number, lat: number) {
  const [detail, wide] = data.grids;
  const w = sampleGrid(wide, lon, lat) ?? OCEAN_FLOOR;
  const d = sampleGrid(detail, lon, lat);
  if (d === null) return w;
  const k = edgeWeight(detail, lon, lat, 0.6);
  return w + (d - w) * k;
}
