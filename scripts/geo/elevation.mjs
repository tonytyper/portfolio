// Builds the real-elevation textures the terrain shader draws its contours from.
//
// Source: Terrain Tiles on the AWS Registry of Open Data (Mapzen "terrarium" encoding),
// which merge SRTM, GMTED, NED and ETOPO1, including ocean depth.
// https://registry.opendata.aws/terrain-tiles/
//
// Tiles come in Web Mercator. This script resamples them onto a plain lat/lon grid (the
// projection the site uses), smooths it a little, and packs each height into two 8-bit channels:
//   value = round((meters + OFFSET) * SCALE), R = value >> 8, G = value & 255.
//
// Usage: node scripts/geo/elevation.mjs   (writes public/data/elev-*.webp and elev.json)

import sharp from 'sharp';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('public/data');
const CACHE = path.resolve('node_modules/.cache/terrain-tiles');
const OFFSET = 11000;
const SCALE = 1; // one-meter steps

// Two grids: a sharp one around Nevada for the hero, and a wide one that keeps the
// map going down the page and out to the sides.
const GRIDS = [
  { name: 'detail', zoom: 7, lon0: -125, lon1: -109, lat0: 45, lat1: 31, ppd: 40, blur: 1.6 },
  { name: 'wide', zoom: 5, lon0: -150, lon1: -70, lat0: 56, lat1: -36, ppd: 8, blur: 0.9 },
];

/** Separable Gaussian blur in place, so contour lines come out smooth instead of jagged. */
function blur(a, W, H, sigma) {
  if (!sigma) return a;
  const r = Math.ceil(sigma * 3);
  const k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma)));
  const ks = k.reduce((x, y) => x + y, 0);
  const tmp = new Float32Array(a.length);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 0;
      for (let i = -r; i <= r; i++) v += a[y * W + Math.min(W - 1, Math.max(0, x + i))] * k[i + r];
      tmp[y * W + x] = v / ks;
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 0;
      for (let i = -r; i <= r; i++) v += tmp[Math.min(H - 1, Math.max(0, y + i)) * W + x] * k[i + r];
      a[y * W + x] = v / ks;
    }
  return a;
}

const tileX = (lon, z) => ((lon + 180) / 360) * 2 ** z;
const tileY = (lat, z) => {
  const r = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z;
};

async function tile(z, x, y) {
  const file = path.join(CACHE, `${z}-${x}-${y}.png`);
  let buf;
  if (existsSync(file)) buf = await readFile(file);
  else {
    const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    buf = Buffer.from(await res.arrayBuffer());
    await mkdir(CACHE, { recursive: true });
    await writeFile(file, buf);
  }
  const { data, info } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const m = new Float32Array(info.width * info.height);
  for (let i = 0; i < m.length; i++) m[i] = data[i * 3] * 256 + data[i * 3 + 1] + data[i * 3 + 2] / 256 - 32768;
  return m;
}

async function build(g) {
  const z = g.zoom;
  const x0 = Math.floor(tileX(g.lon0, z)),
    x1 = Math.floor(tileX(g.lon1, z));
  const y0 = Math.floor(tileY(g.lat0, z)),
    y1 = Math.floor(tileY(g.lat1, z));
  const cols = x1 - x0 + 1,
    rows = y1 - y0 + 1;
  console.log(`${g.name}: zoom ${z}, ${cols}x${rows} tiles`);
  // Stitch the tiles into one mercator mosaic.
  const MW = cols * 256,
    MH = rows * 256;
  const mosaic = new Float32Array(MW * MH);
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++) {
      const t = await tile(z, tx, ty);
      const ox = (tx - x0) * 256,
        oy = (ty - y0) * 256;
      for (let r = 0; r < 256; r++) mosaic.set(t.subarray(r * 256, r * 256 + 256), (oy + r) * MW + ox);
    }
  const at = (px, py) => {
    px = Math.max(0, Math.min(MW - 1.001, px));
    py = Math.max(0, Math.min(MH - 1.001, py));
    const ix = Math.floor(px),
      iy = Math.floor(py),
      fx = px - ix,
      fy = py - iy;
    const i = iy * MW + ix;
    const a = mosaic[i] + (mosaic[i + 1] - mosaic[i]) * fx;
    const b = mosaic[i + MW] + (mosaic[i + MW + 1] - mosaic[i + MW]) * fx;
    return a + (b - a) * fy;
  };
  // Resample onto the lat/lon grid.
  const W = Math.round((g.lon1 - g.lon0) * g.ppd),
    H = Math.round((g.lat0 - g.lat1) * g.ppd);
  const grid = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    const lat = g.lat0 - (j + 0.5) / g.ppd;
    const my = (tileY(lat, z) - y0) * 256;
    for (let i = 0; i < W; i++) grid[j * W + i] = at((tileX(g.lon0 + (i + 0.5) / g.ppd, z) - x0) * 256, my);
  }
  blur(grid, W, H, g.blur);
  const px = Buffer.alloc(W * H * 3);
  let lo = Infinity,
    hi = -Infinity;
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const e = grid[j * W + i];
      lo = Math.min(lo, e);
      hi = Math.max(hi, e);
      const v = Math.max(0, Math.min(65535, Math.round((e + OFFSET) * SCALE)));
      const k = (j * W + i) * 3;
      px[k] = v >> 8;
      px[k + 1] = v & 255;
    }
  }
  await sharp(px, { raw: { width: W, height: H, channels: 3 } })
    .webp({ lossless: true, effort: 6 }) // lossless keeps every packed height exact
    .toFile(path.join(OUT, `elev-${g.name}.webp`));
  console.log(`  ${W}x${H}px, ${Math.round(lo)} to ${Math.round(hi)} m`);
  return { name: g.name, file: `elev-${g.name}.webp`, w: W, h: H, lon0: g.lon0, lon1: g.lon1, lat0: g.lat0, lat1: g.lat1 };
}

await mkdir(OUT, { recursive: true });
const grids = [];
for (const g of GRIDS) grids.push(await build(g));
await writeFile(path.join(OUT, 'elev.json'), JSON.stringify({ offset: OFFSET, scale: SCALE, grids }, null, 2) + '\n');
console.log('wrote public/data/elev.json');
