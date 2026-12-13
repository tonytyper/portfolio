// The map projection shared by the terrain shader, the border overlay, the graticule ticks
// and the live coordinate readout. The state outline itself comes from public/data/atlas.json.

export const LAS_VEGAS: [number, number] = [-115.14, 36.17];

export const COS = Math.cos((38.5 * Math.PI) / 180);

/** Equirectangular projection to pixels (page pixels for the hero, screen pixels for the camera). */
export class Projection {
  ox = 0; // page x of lon -120
  oy = 0; // page y of lat 42
  ky = 1; // px per degree latitude
  get kx() {
    return this.ky * COS;
  }
  /** Scale so Nevada (7° of latitude) is `h` px tall and Las Vegas lands at page point (lvx, lvy). */
  fit(h: number, lvx: number, lvy: number) {
    this.ky = h / 7;
    this.ox = lvx - (LAS_VEGAS[0] + 120) * this.kx;
    this.oy = lvy - (42 - LAS_VEGAS[1]) * this.ky;
  }
  x(lon: number) {
    return this.ox + (lon + 120) * this.kx;
  }
  y(lat: number) {
    return this.oy + (42 - lat) * this.ky;
  }
  lon(x: number) {
    return (x - this.ox) / this.kx - 120;
  }
  lat(y: number) {
    return 42 - (y - this.oy) / this.ky;
  }
}

export function dms(v: number, pos: string, neg: string, secs = false) {
  const h = v < 0 ? neg : pos;
  let t = Math.round(Math.abs(v) * (secs ? 3600 : 60));
  if (secs) {
    const d = Math.floor(t / 3600);
    t -= d * 3600;
    const m = Math.floor(t / 60);
    const s = t - m * 60;
    return `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″${h}`;
  }
  const d = Math.floor(t / 60);
  return `${d}°${String(t - d * 60).padStart(2, '0')}′${h}`;
}
