// Dim political lines over the terrain: US states, countries and coastlines, with Nevada a
// step brighter. Data comes from scripts/geo/borders.mjs (Natural Earth). Paths are built
// once in degree space; each frame is one transform (the camera) and four strokes.
import { COS, type Projection } from './nevada';

type Atlas = { states: number[][]; countries: number[][]; coast: number[][]; nevada: number[] };

const base = import.meta.env.BASE_URL;

export class AtlasLayer {
  private ctx: CanvasRenderingContext2D;
  private data: Atlas | null = null;
  private paths: { states: Path2D; countries: Path2D; coast: Path2D; nevada: Path2D } | null = null;
  private nvLen = 0;
  private dpr = 1;
  private queued = false;
  /** 0..1, how much of the Nevada border has been drawn (intro). */
  draw = 1;
  dim = 0;
  private cam: Projection | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  async load() {
    this.data = await (await fetch(`${base}data/atlas.json`)).json();
  }

  get ready() {
    return !!this.data;
  }

  /** Build the paths once, in degree space: x = (lon + 120) * cos 38.5°, y = 42 - lat. */
  private build() {
    if (!this.data || this.paths) return;
    const line = (path: Path2D, pts: number[]) => {
      for (let i = 0; i < pts.length; i += 2) {
        const x = (pts[i] / 100 + 120) * COS,
          y = 42 - pts[i + 1] / 100;
        if (i === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
    };
    const many = (lines: number[][]) => {
      const path = new Path2D();
      lines.forEach((l) => line(path, l));
      return path;
    };
    const nevada = new Path2D();
    line(nevada, this.data.nevada);
    nevada.closePath();
    const n = this.data.nevada;
    let len = 0;
    for (let i = 2; i < n.length; i += 2) len += Math.hypot(((n[i] - n[i - 2]) / 100) * COS, (n[i + 1] - n[i - 1]) / 100);
    this.nvLen = len;
    this.paths = { states: many(this.data.states), countries: many(this.data.countries), coast: many(this.data.coast), nevada };
  }

  /** Draw through this camera (screen pixels). */
  setCamera(p: Projection) {
    this.cam = p;
    this.build();
    this.request();
  }

  resize() {
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(innerWidth * this.dpr);
    this.canvas.height = Math.round(innerHeight * this.dpr);
    this.request();
  }

  request() {
    if (this.queued) return;
    this.queued = true;
    requestAnimationFrame(() => {
      this.queued = false;
      this.render();
    });
  }

  private render() {
    const { ctx, paths, cam } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!paths || !cam) return;
    const k = cam.ky,
      d = this.dpr;
    ctx.setTransform(k * d, 0, 0, k * d, cam.ox * d, cam.oy * d);
    // Borders thin out a little once the camera is down at city level.
    const fade = (1 - Math.min(1, this.dim) * 0.4) * (k > 1500 ? 0.7 : 1);
    const px = 1 / k; // one screen pixel in degree space
    ctx.lineJoin = 'round';
    ctx.lineWidth = px;
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(244, 222, 200, ${0.07 * fade})`;
    ctx.stroke(paths.coast);
    ctx.stroke(paths.states);
    ctx.strokeStyle = `rgba(244, 222, 200, ${0.11 * fade})`;
    ctx.stroke(paths.countries);
    // Nevada, drawn in during the intro. It frames the hero; past the hero it falls back to
    // about the weight of a state line so it doesn't cut through the sections' text.
    ctx.setLineDash(this.draw < 1 ? [this.nvLen * this.draw, this.nvLen] : []);
    ctx.lineWidth = 1.25 * px;
    const nv = (innerWidth < 640 ? 0.16 : 0.3) * (1 - Math.min(1, this.dim) * 0.55);
    ctx.strokeStyle = `rgba(250, 226, 200, ${nv * fade})`;
    ctx.stroke(paths.nevada);
  }
}
