// Live topographic map drawn in one full-screen WebGL2 fragment shader (shaders/terrain.frag.glsl).
// The map lives in page coordinates, so it scrolls with the page like one long sheet.
// Contours follow real elevation; the cursor raises a summit and clicks send out a survey ping.
import FS from './shaders/terrain.frag.glsl?raw';
import { Projection, LAS_VEGAS } from './nevada';
import { elevationAt, type ElevationData, type Grid } from './elevation';

const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const UNIFORMS = [
  'uRes',
  'uDpr',
  'uScroll',
  'uMouse',
  'uPeak',
  'uReveal',
  'uDim',
  'uMask',
  'uPing',
  'uProj',
  'uHasE',
  'uLV',
  'uDet',
  'uWide',
  'uDetB',
  'uWideB',
  'uDetS',
  'uWideS',
] as const;

type Ping = { x: number; y: number; t0: number; amp: number };

export class Terrain {
  private gl: WebGL2RenderingContext | null;
  private U: Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> = {};
  readonly ok: boolean;
  proj = new Projection();
  private elev: ElevationData | null = null;
  private masks = new Float32Array(20);
  private pings: Ping[] = [];
  private mx = -1e5;
  private my = -1e5;
  private tx = -1e5;
  private ty = -1e5;
  private peak = 0;
  private tpeak = 0;
  private reveal = 0;
  private revealing = false;
  private dpr = 1;
  private w = 0;
  private h = 0;
  private dirty = true;
  private last = performance.now();
  dim = 0;
  scroll = 0;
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
    gl.uniform1i(this.U.uDet!, 0);
    gl.uniform1i(this.U.uWide!, 1);
    return true;
  }

  /** Hand over the elevation grids; the map develops once they are on the GPU. */
  setElevation(data: ElevationData) {
    this.elev = data;
    const gl = this.gl;
    if (gl) {
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      data.grids.forEach((g, i) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, g.img);
        for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      });
      const box = (g: Grid) => [g.lon0, g.lat0, g.lon1, g.lat1] as const;
      gl.uniform4f(this.U.uDetB!, ...box(data.grids[0]));
      gl.uniform4f(this.U.uWideB!, ...box(data.grids[1]));
      gl.uniform2f(this.U.uDetS!, data.grids[0].w, data.grids[0].h);
      gl.uniform2f(this.U.uWideS!, data.grids[1].w, data.grids[1].h);
      gl.uniform1f(this.U.uHasE!, 1);
    }
    this.startReveal();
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

  setProjection(h: number, lvx: number, lvy: number) {
    this.proj.fit(h, lvx, lvy);
    this.dirty = true;
  }

  /** Page-coordinate rects where contours fade so text stays legible. */
  setMasks(rects: DOMRect[]) {
    this.masks.fill(-1e5);
    rects.slice(0, 5).forEach((r, i) => this.masks.set([r.left, r.top + scrollY, r.right, r.bottom + scrollY], i * 4));
    this.dirty = true;
  }

  pointer(x: number, y: number, on: boolean) {
    this.tx = x;
    this.ty = y + scrollY;
    this.tpeak = on ? 1 : 0;
    if (this.mx < -1e4) {
      this.mx = this.tx;
      this.my = this.ty;
    }
    this.dirty = true;
  }

  ping(x: number, y: number) {
    this.pings.push({ x, y: y + scrollY, t0: performance.now(), amp: 1 });
    if (this.pings.length > 4) this.pings.shift();
    this.dirty = true;
  }

  invalidate() {
    this.dirty = true;
  }

  /** Real ground elevation in meters at a page point (null until the data loads). */
  meters(x: number, py: number): number | null {
    if (!this.elev) return null;
    return elevationAt(this.elev, this.proj.lon(x), this.proj.lat(py));
  }

  /** Real ground elevation in feet, rounded to 10. */
  feet(x: number, py: number): number | null {
    const m = this.meters(x, py);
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
    const k = 1 - Math.exp(-dt * (this.reduce ? 40 : 7));
    if (Math.abs(this.tx - this.mx) + Math.abs(this.ty - this.my) > 0.3) {
      this.mx += (this.tx - this.mx) * k;
      this.my += (this.ty - this.my) * k;
      busy = true;
    }
    if (Math.abs(this.tpeak - this.peak) > 0.002) {
      this.peak += (this.tpeak - this.peak) * (1 - Math.exp(-dt * 3));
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
      U = this.U;
    const ease = 1 - Math.pow(1 - this.reveal, 2.4);
    gl.uniform2f(U.uRes!, this.w, this.h);
    gl.uniform1f(U.uDpr!, this.dpr);
    gl.uniform1f(U.uScroll!, this.scroll);
    gl.uniform2f(U.uMouse!, this.mx, this.my);
    gl.uniform1f(U.uPeak!, this.peak);
    gl.uniform1f(U.uReveal!, ease);
    gl.uniform1f(U.uDim!, this.dim);
    gl.uniform4fv(U.uMask!, this.masks);
    const pg = new Float32Array(16);
    this.pings.forEach((p, i) => pg.set([p.x, p.y, (now - p.t0) / 1000, p.amp], i * 4));
    gl.uniform4fv(U.uPing!, pg);
    gl.uniform4f(U.uProj!, this.proj.ox, this.proj.oy, this.proj.kx, this.proj.ky);
    gl.uniform2f(U.uLV!, this.proj.x(LAS_VEGAS[0]), this.proj.y(LAS_VEGAS[1]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
