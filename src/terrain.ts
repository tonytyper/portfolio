// Live topographic map drawn in one full-screen WebGL2 fragment shader (shaders/terrain.frag.glsl).
// The map is seen through a camera (a Projection in screen pixels) that main.ts flies between
// real places as the page scrolls. Contours follow real elevation, generalised to the zoom;
// the cursor brightens the lines near it a little and clicks pass a ring of light along them.
import FS from './shaders/terrain.frag.glsl?raw';
import { Projection, LAS_VEGAS } from './nevada';
import { elevationAt, fadeOf, pyramid, zoomWeight, type ElevationData, type GridName, type Level } from './elevation';
import { interval } from './camera';

const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const UNIFORMS = [
  'uRes',
  'uDpr',
  'uCam',
  'uIv',
  'uFr',
  'uMouse',
  'uLens',
  'uReveal',
  'uDim',
  'uMask',
  'uPing',
  'uHasE',
  'uLV',
  'uT0',
  'uT1',
  'uT2',
  'uB0',
  'uB1',
  'uB2',
  'uF',
  'uL',
  'uOn',
] as const;

/** Texture unit for each grid, finest first (matches uT0..uT2 in the shader). */
const SLOT: Record<GridName, 0 | 1 | 2> = { metro: 0, detail: 1, wide: 2 };

type Ping = { lon: number; lat: number; t0: number; amp: number };

export class Terrain {
  private gl: WebGL2RenderingContext | null;
  private U: Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> = {};
  readonly ok: boolean;
  /** The camera, in screen pixels. */
  cam = new Projection();
  private elev: ElevationData | null = null;
  private masks = new Float32Array(32);
  private top = [0, 0, 0];
  private fade = [0, 0, 0];
  private pings: Ping[] = [];
  private mx = -1e5;
  private my = -1e5;
  private tx = -1e5;
  private ty = -1e5;
  private lens = 0;
  private tlens = 0;
  private reveal = 0;
  private revealing = false;
  private dpr = 1;
  private w = 0;
  private h = 0;
  private dirty = true;
  private last = performance.now();
  dim = 0;
  onFrame: (() => void) | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private reduce: boolean,
  ) {
    this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    this.ok = !!this.gl && this.init();
    if (reduce) this.reveal = 1;
    this.resize();
    requestAnimationFrame(this.frame);
  }

  private init() {
    const gl = this.gl!;
    const sh = (t: number, s: string) => {
      const x = gl.createShader(t)!;
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x));
      return x;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of UNIFORMS) this.U[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(this.U.uT0!, 0);
    gl.uniform1i(this.U.uT1!, 1);
    gl.uniform1i(this.U.uT2!, 2);
    // Every unit needs a float texture bound even before its grid arrives.
    for (let i = 0; i < 3; i++) this.upload(i, [{ w: 1, h: 1, m: new Float32Array(1) }]);
    return true;
  }

  /** One grid and its smoothed pyramid as the levels of a float texture. */
  private upload(unit: number, levels: Level[]) {
    const gl = this.gl!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    // Full 32-bit floats read with texelFetch: exact heights, no filtering.
    levels.forEach((l, i) => gl.texImage2D(gl.TEXTURE_2D, i, gl.R32F, l.w, l.h, 0, gl.RED, gl.FLOAT, l.m));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, levels.length - 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  /** Hand over elevation grids (call again as more arrive); the map develops on the first call. */
  setElevation(data: ElevationData) {
    const first = !this.elev;
    const kept = (this.elev?.grids ?? []).filter((g) => !data.grids.some((n) => n.name === g.name));
    this.elev = { grids: [...kept, ...data.grids] };
    const gl = this.gl;
    if (gl && this.ok) {
      for (const g of data.grids) {
        const i = SLOT[g.name];
        const levels = pyramid(g);
        this.upload(i, levels);
        this.top[i] = levels.length - 1;
        this.fade[i] = fadeOf(g);
        gl.uniform4f(this.U[`uB${i}`]!, g.lon0, g.lat0, g.lon1, g.lat1);
      }
      gl.uniform3f(this.U.uF!, this.fade[0], this.fade[1], this.fade[2]);
      gl.uniform3f(this.U.uL!, this.top[0], this.top[1], this.top[2]);
      gl.uniform1f(this.U.uHasE!, 1);
    }
    if (first) this.startReveal();
    this.dirty = true;
  }

  /** Start the intro without data (load failed or slow); the shader uses a stand-in field. */
  startReveal() {
    this.revealing = true;
    this.dirty = true;
  }

  resize() {
    this.w = innerWidth;
    this.h = innerHeight;
    // Cap the backing resolution: the field is soft, so 1.25x looks identical and costs far less.
    this.dpr = Math.min(devicePixelRatio || 1, 1.25);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.gl?.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.dirty = true;
  }

  setCamera(p: Projection) {
    if (p.ox === this.cam.ox && p.oy === this.cam.oy && p.ky === this.cam.ky) return;
    this.cam = p;
    this.dirty = true;
  }

  /** Screen rects (up to 8) where contours fade so the text on top stays legible. */
  setMasks(rects: { left: number; top: number; right: number; bottom: number }[]) {
    const next = new Float32Array(32).fill(-1e5);
    rects.slice(0, 8).forEach((r, i) => next.set([r.left, r.top, r.right, r.bottom], i * 4));
    if (next.every((v, i) => v === this.masks[i])) return;
    this.masks = next;
    this.dirty = true;
  }

  /** Cursor in screen pixels; `on` when it is over open map. */
  pointer(x: number, y: number, on: boolean) {
    this.tx = x;
    this.ty = y;
    this.tlens = on ? 1 : 0;
    if (this.mx < -1e4) {
      this.mx = x;
      this.my = y;
    }
    this.dirty = true;
  }

  /** A ring of light from a screen point; it stays pinned to that spot on the ground. */
  ping(x: number, y: number) {
    this.pings.push({ lon: this.cam.lon(x), lat: this.cam.lat(y), t0: performance.now(), amp: 1 });
    if (this.pings.length > 4) this.pings.shift();
    this.dirty = true;
  }

  invalidate() {
    this.dirty = true;
  }

  /** Real ground elevation in meters at a screen point (null until the data loads). */
  meters(x: number, y: number): number | null {
    if (!this.elev) return null;
    return elevationAt(this.elev, this.cam.lon(x), this.cam.lat(y), this.cam.ky);
  }

  /** Real ground elevation in feet, rounded to 10. */
  feet(x: number, y: number): number | null {
    const m = this.meters(x, y);
    return m === null ? null : Math.round((m * 3.28084) / 10) * 10;
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    let busy = false;
    if (this.revealing && this.reveal < 1) {
      this.reveal = Math.min(1, this.reveal + dt / 2.6);
      busy = true;
    }
    const k = 1 - Math.exp(-dt * (this.reduce ? 40 : 9));
    if (Math.abs(this.tx - this.mx) + Math.abs(this.ty - this.my) > 0.3) {
      this.mx += (this.tx - this.mx) * k;
      this.my += (this.ty - this.my) * k;
      busy = true;
    }
    const kf = 1 - Math.exp(-dt * 5);
    if (Math.abs(this.tlens - this.lens) > 0.002) {
      this.lens += (this.tlens - this.lens) * kf;
      busy = true;
    }
    this.pings = this.pings.filter((p) => (now - p.t0) / 1000 < 1.8);
    if (this.pings.length) busy = true;
    if ((busy || this.dirty) && this.ok) this.draw(now);
    this.dirty = false;
    this.onFrame?.();
    requestAnimationFrame(this.frame);
  };

  private draw(now: number) {
    const gl = this.gl!,
      U = this.U,
      cam = this.cam;
    const iv = interval(cam.ky);
    const w = (n: GridName) => (this.elev?.grids.some((g) => g.name === n) ? zoomWeight(n, cam.ky) : 0);
    gl.uniform3f(U.uOn!, w('metro'), w('detail'), w('wide'));
    gl.uniform2f(U.uRes!, this.w, this.h);
    gl.uniform1f(U.uDpr!, this.dpr);
    gl.uniform3f(U.uCam!, cam.ox, cam.oy, cam.ky);
    gl.uniform1f(U.uIv!, iv.fine);
    gl.uniform1f(U.uFr!, iv.frac);
    gl.uniform2f(U.uMouse!, this.mx, this.my);
    gl.uniform1f(U.uLens!, this.lens);
    gl.uniform1f(U.uReveal!, 1 - Math.pow(1 - this.reveal, 2.4));
    gl.uniform1f(U.uDim!, this.dim);
    gl.uniform4fv(U.uMask!, this.masks);
    const pg = new Float32Array(16);
    this.pings.forEach((p, i) => pg.set([cam.x(p.lon), cam.y(p.lat), (now - p.t0) / 1000, p.amp], i * 4));
    gl.uniform4fv(U.uPing!, pg);
    gl.uniform2f(U.uLV!, cam.x(LAS_VEGAS[0]), cam.y(LAS_VEGAS[1]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
