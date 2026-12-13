// The map camera. As the page scrolls, the map flies between real places: the whole of Nevada
// in the hero, then down into the Las Vegas area section by section, and back out to the
// continent at the end. A camera is a Projection in screen pixels.
import { Projection, LAS_VEGAS, COS } from './nevada';

/** A camera looking at (lon, lat) from screen point (fx, fy), `deg` degrees of latitude tall. */
export function view(lon: number, lat: number, fx: number, fy: number, deg: number, h: number) {
  const p = new Projection();
  p.ky = h / deg;
  p.ox = fx - (lon + 120) * p.kx;
  p.oy = fy - (42 - lat) * p.ky;
  return p;
}

/**
 * The camera part way (t in 0..1) from a to b. The path is the one similarity transform that
 * takes view a to view b: a steady zoom about the single screen point that the two views
 * share, so flying into a place reads as diving straight at it. Pure pans fall back to a slide.
 */
export function between(a: Projection, b: Projection, t: number) {
  const p = new Projection();
  const r = b.ky / a.ky;
  if (Math.abs(r - 1) < 1e-3) {
    p.ky = a.ky + (b.ky - a.ky) * t;
    p.ox = a.ox + (b.ox - a.ox) * t;
    p.oy = a.oy + (b.oy - a.oy) * t;
    return p;
  }
  const px = (b.ox - r * a.ox) / (1 - r),
    py = (b.oy - r * a.oy) / (1 - r);
  const s = Math.pow(r, t);
  p.ky = a.ky * s;
  p.ox = px + (a.ox - px) * s;
  p.oy = py + (a.oy - py) * s;
  return p;
}

/** Smooth start and stop. */
export const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Real places the camera visits, and labels drawn on the map. */
export type Place = { name: string; lon: number; lat: number; kind: 'city' | 'peak' | 'area' | 'campus'; note?: string };

export const PLACES: Record<string, Place> = {
  vegas: { name: 'las vegas', lon: LAS_VEGAS[0], lat: LAS_VEGAS[1], kind: 'city' },
  charleston: { name: 'charleston peak', lon: -115.6956, lat: 36.2716, kind: 'peak', note: '11,916 ft' },
  redrock: { name: 'red rock canyon', lon: -115.4283, lat: 36.1356, kind: 'area' },
  unlv: { name: 'unlv', lon: -115.1431, lat: 36.1077, kind: 'campus' },
  mead: { name: 'lake mead', lon: -114.73, lat: 36.1, kind: 'area' },
};

/** A stop on the flight: where the camera should be once the page reaches scroll position y. */
export type Stop = { y: number; name: string; cam: (scroll: number) => Projection };

/** The camera for a scroll position, flying between stops (sorted by y). */
export function cameraAt(stops: Stop[], s: number, cut = false): { cam: Projection; name: string } {
  if (s <= stops[0].y) return { cam: stops[0].cam(s), name: stops[0].name };
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i],
      b = stops[i + 1];
    if (s <= b.y) {
      const t = (s - a.y) / Math.max(1, b.y - a.y);
      if (cut) return t < 0.5 ? { cam: a.cam(a.y), name: a.name } : { cam: b.cam(b.y), name: b.name };
      return { cam: between(a.cam(a.y), b.cam(b.y), ease(t)), name: t < 0.5 ? a.name : b.name };
    }
  }
  const last = stops[stops.length - 1];
  return { cam: last.cam(s), name: last.name };
}

/**
 * Contour spacing for a zoom level. About 200 m at the Nevada overview, a few tens of meters
 * at street level. Returns the fine interval (a power of two times 25 m) and how far the zoom
 * has moved toward the next coarser one, so in-between lines can fade instead of popping.
 */
export function interval(ky: number) {
  // Coarser than the zoom alone would suggest, so lines stay well apart everywhere; never
  // finer than 12.5 m, since the data (cells of ~185 m) has nothing more to say.
  const want = Math.max(12.5, 200 * Math.pow(110 / ky, 0.55));
  const l = Math.log2(want / 25);
  const n = Math.floor(l);
  return { fine: 25 * Math.pow(2, n), frac: l - n };
}

/** A round distance for a scale bar about `px` pixels long at this zoom. */
export function scaleBar(ky: number, px = 110) {
  const miPerPx = 69.05 / ky;
  const want = miPerPx * px;
  const steps = [0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];
  const mi = steps.reduce((best, s) => (Math.abs(Math.log(s / want)) < Math.abs(Math.log(best / want)) ? s : best), steps[0]);
  return { mi, px: mi / miPerPx };
}

export { COS };

/** The same camera zoomed by `f` about screen point (cx, cy). */
export function zoomAbout(p: Projection, cx: number, cy: number, f: number) {
  const q = new Projection();
  q.ky = p.ky * f;
  q.ox = cx - (cx - p.ox) * f;
  q.oy = cy - (cy - p.oy) * f;
  return q;
}
