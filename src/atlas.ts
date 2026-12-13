// Dim political lines over the terrain: US states, countries and coastlines across the whole
// page, with Nevada a step brighter. Data comes from scripts/geo/borders.mjs (Natural Earth).
// Drawn on a fixed 2D canvas from paths cached in page coordinates, so a scroll is one
// translate and four strokes.
import type { Projection } from './nevada';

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
  scroll = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  async load() {
    this.data = await (await fetch(`${base}data/atlas.json`)).json();
  }

  get ready() {
    return !!this.data;
  }

  /** Rebuild the cached paths for a projection (on layout). */
  project(p: Projection) {
    if (!this.data) return;
    const line = (path: Path2D, pts: number[]) => {
      for (let i = 0; i < pts.length; i += 2) {
        const x = p.x(pts[i] / 100),
          y = p.y(pts[i + 1] / 100);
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
    let len = 0;
    const n = this.data.nevada;
    for (let i = 2; i < n.length; i += 2)
      len += Math.hypot(p.x(n[i] / 100) - p.x(n[i - 2] / 100), p.y(n[i + 1] / 100) - p.y(n[i - 1] / 100));
    this.nvLen = len;
    this.paths = { states: many(this.data.states), countries: many(this.data.countries), coast: many(this.data.coast), nevada };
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
    const { ctx, paths } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!paths) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, -this.scroll * this.dpr);
    const fade = 1 - this.dim * 0.5;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(244, 222, 200, ${0.12 * fade})`;
    ctx.stroke(paths.coast);
    ctx.strokeStyle = `rgba(244, 222, 200, ${0.15 * fade})`;
    ctx.stroke(paths.states);
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = `rgba(244, 222, 200, ${0.2 * fade})`;
    ctx.stroke(paths.countries);
    // Nevada, drawn in during the intro
    ctx.setLineDash(this.draw < 1 ? [this.nvLen * this.draw, this.nvLen] : []);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = `rgba(250, 226, 200, ${(innerWidth < 640 ? 0.2 : 0.4) * fade})`;
    ctx.stroke(paths.nevada);
  }
}
