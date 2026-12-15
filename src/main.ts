import '@fontsource-variable/tektur/wdth.css';
import '@fontsource-variable/kode-mono/index.css';
import './style.css';
import { Terrain } from './terrain';
import { AtlasLayer } from './atlas';
import { loadElevation } from './elevation';
import { dms, LAS_VEGAS, Projection } from './nevada';
import { cameraAt, interval, scaleBar, view, zoomAbout, PLACES, type Stop } from './camera';
import { decode, typeOut, decodeOnView, riseOnView } from './fx';
import { projects, traverse } from './content';
import { monthIdx } from './render';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const motion = !reduce;

/* ------------------------------------------------------------------ terrain */
const canvas = $<HTMLCanvasElement>('#terrain');
const terrain = new Terrain(canvas, reduce);
if (!terrain.ok) html.classList.add('no-gl');
const atlas = new AtlasLayer($<HTMLCanvasElement>('#atlas'));

// Real elevation and borders load in the background; the map develops when they arrive.
// The Las Vegas close-up grid is only needed further down the page, so it comes second.
const fallback = setTimeout(() => terrain.startReveal(), 6000);
loadElevation(['detail', 'wide'])
  .then((d) => {
    terrain.setElevation(d);
    return loadElevation(['metro']);
  })
  .then((d) => terrain.setElevation(d))
  .catch(() => terrain.startReveal())
  .finally(() => clearTimeout(fallback));
atlas
  .load()
  .then(() => {
    atlas.setCamera(terrain.cam);
    if (motion) drawNevada();
  })
  .catch(() => {});
function drawNevada() {
  const t0 = performance.now() + 500;
  atlas.draw = 0;
  const step = (now: number) => {
    const p = Math.max(0, Math.min(1, (now - t0) / 2400));
    atlas.draw = 1 - Math.pow(1 - p, 3);
    atlas.request();
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const hero = $('.hero');
const intro = $('#intro');
const index = $('#index');
const collar = $('#collar');
const head = $('#head');
const svg = $<SVGSVGElement>('#mapsvg');
const stationsEl = $('#stations');
const stations = $$<HTMLButtonElement>('.station', stationsEl);
const rows = $$<HTMLAnchorElement>('.index .row');

const STATION_AT: [number, number][] = [
  [0.34, 0.06],
  [0.86, 0.22],
  [0.1, 0.38],
  [0.7, 0.52],
  [0.2, 0.7],
];
let stationsOn = false;
/** The hero's projection in page pixels: Nevada fitted into the open band. */
let heroProj = new Projection();
let stops: Stop[] = [];
let heroEnd = 0;

function layout() {
  terrain.resize();
  atlas.resize();
  const hr = hero.getBoundingClientRect();
  const top = hr.top + scrollY;
  const ir = intro.getBoundingClientRect();
  const xr = index.getBoundingClientRect();
  const cr = collar.getBoundingClientRect();
  const W = hr.width;
  const H = hr.height;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('width', String(W));
  svg.setAttribute('height', String(H));

  // The open band between the intro and the project index, in hero coordinates.
  const side = xr.top < ir.bottom - 40 && xr.left > ir.right; // index sits beside the intro
  const zone = side
    ? { l: ir.right - hr.left + 28, r: xr.left - hr.left - 28, t: 128, b: cr.top - hr.top - 24 }
    : { l: W * 0.46, r: W - 16, t: 96, b: Math.min(H, innerHeight) - 40 };
  const zw = zone.r - zone.l;
  const avail = zone.b - zone.t;

  // Fit Nevada: tall, with Las Vegas inside the open band.
  const nvH = side ? Math.min(avail * 0.94, H * 0.8) : Math.min(innerHeight * 0.62, 560);
  const nvTop = side ? zone.t + (avail - nvH) / 2 : 70;
  const lvY = nvTop + ((42 - LAS_VEGAS[1]) / 7) * nvH;
  const lvX = side ? zone.l + zw * 0.62 : W * 0.78;
  heroProj = new Projection();
  heroProj.fit(nvH, lvX, lvY + top);
  stops = flight(top + H);

  // Stations: spread through the band, leaving room for their labels. When the band is too
  // narrow for labels (most laptop screens), show just the dots; a label appears on hover.
  stationsOn = side && zw > 70 && avail > 300;
  const compact = zw < 260;
  stationsEl.classList.toggle('off', !stationsOn);
  stationsEl.classList.toggle('compact', compact);
  stations.forEach((s, i) => {
    const [fx, fy] = STATION_AT[i];
    // whole pixels, so each dot and its ring land on the pixel grid the same way
    s.style.left = `${Math.round(zone.l + fx * Math.max(0, zw - (compact ? 14 : 190)))}px`;
    s.style.top = `${Math.round(zone.t + 10 + fy * (avail - 120))}px`;
  });

  // Graticule ticks along the top and left neatline, at whole degrees.
  let t = '';
  for (let lon = -124; lon <= -108; lon++) {
    const x = heroProj.x(lon);
    if (x > 60 && x < W - 60) t += `<span class="tk tx" style="left:${x}px">${Math.abs(lon)}°W</span>`;
  }
  $('#ticks').innerHTML = t;

  const sb = scaleBar(heroProj.ky, 160);
  $('#scale-mi').textContent = `${sb.mi} mi`;
  clearToday();
  onScroll();
}

/** A year label on the timeline axis gives way when "Today" would sit on top of it. */
function clearToday() {
  const t = document.querySelector('#tv-now b');
  if (!t) return;
  const tr = t.getBoundingClientRect();
  for (const y of $$('.tv-axis .yr')) {
    y.classList.remove('hide');
    const r = y.getBoundingClientRect();
    y.classList.toggle('hide', r.left < tr.right + 6 && r.right > tr.left - 6);
  }
}

/* ------------------------------------------------------------------ the flight */
// As the page scrolls the camera flies between real places: all of Nevada in the hero, the
// Spring Mountains for the work, Red Rock Canyon for experience, the UNLV campus for about,
// then out to the whole continent for contact. Each stop is reached as its section settles
// near the top of the screen; between stops the camera zooms about the point the two views
// share, so it always looks like diving toward (or rising away from) the next place.
function flight(heroBottom: number): Stop[] {
  const W = innerWidth,
    H = innerHeight;
  const narrow = W < 860;
  const fx = narrow ? W * 0.5 : W * 0.66,
    fy = H * 0.55;
  const at = (id: string, k = 0.12) => document.getElementById(id)!.getBoundingClientRect().top + scrollY + H * k;
  const max = document.documentElement.scrollHeight - H;
  heroEnd = heroBottom;
  const fixed = (p: Projection) => () => p;
  const list: Stop[] = [
    // The hero map scrolls with the page until the hero is mostly gone.
    {
      y: Math.max(0, heroBottom - H * 0.7),
      name: 'nevada',
      cam: (s) => Object.assign(new Projection(), heroProj, { oy: heroProj.oy - s }),
    },
    { y: at('work'), name: 'spring mountains', cam: fixed(view(-115.62, 36.24, fx, fy, narrow ? 0.9 : 1.1, H)) },
    { y: at('experience'), name: 'red rock canyon', cam: fixed(view(-115.47, 36.15, fx, fy, 0.36, H)) },
    { y: at('about'), name: 'unlv', cam: fixed(view(PLACES.unlv.lon, PLACES.unlv.lat, fx, fy, 0.11, H)) },
    { y: at('contact', -0.2), name: 'north america', cam: fixed(view(LAS_VEGAS[0], LAS_VEGAS[1], fx, fy, 30, H)) },
  ];
  // keep stops in order and reachable
  for (let i = 1; i < list.length; i++) list[i].y = Math.min(Math.max(list[i].y, list[i - 1].y + 1), max - (list.length - 1 - i));
  return list;
}

let flightName = 'nevada';
function updateCamera(cam?: Projection) {
  if (!stops.length) return;
  if (!cam) {
    const at = cameraAt(stops, scrollY, reduce);
    cam = at.cam;
    flightName = at.name;
  }
  terrain.setCamera(cam);
  atlas.setCamera(cam);
  placePins(cam);
  hudUpdate(cam);
  // the hero's dots and degree ticks belong to the hero view; let them go once the camera leaves it
  const leave = Math.min(1, Math.max(0, (scrollY - stops[0].y) / (innerHeight * 0.2)));
  hero.style.setProperty('--mapfade', String(1 - leave));
}

/* place markers on the map */
const placeEls = $$('.place');
const zoomIn = (ky: number, a: number, b: number) => Math.min(1, Math.max(0, Math.log(ky / a) / Math.log(b / a)));
function placePins(cam: Projection) {
  const W = innerWidth,
    H = innerHeight;
  for (const el of placeEls) {
    const p = PLACES[el.dataset.place!];
    const x = cam.x(p.lon),
      y = cam.y(p.lat);
    // each place shows once the camera is close enough for it to matter
    // Only the city is always marked; the others appear just around their own stop, so the map
    // never carries more than a label or two.
    const near = (a: number, b: number, c: number, d: number) => Math.min(zoomIn(cam.ky, a, b), 1 - zoomIn(cam.ky, c, d));
    const show =
      p.kind === 'city'
        ? 1
        : p.kind === 'campus'
          ? zoomIn(cam.ky, 3000, 6000)
          : p.kind === 'peak'
            ? near(450, 700, 1100, 1600)
            : el.dataset.place === 'redrock'
              ? near(1600, 2200, 3200, 4500)
              : 0;
    const on = show > 0.01 && x > -40 && x < W + 40 && y > -40 && y < H + 40;
    // the label goes to whichever side of the marker is clear of text; if neither is, the
    // marker steps back to a faint dot
    const w = el.offsetWidth + 16;
    const hits = (l: number, r: number) => quietRects.some((q) => l < q.right && r > q.left && y - 16 < q.bottom && y + 22 > q.top);
    const rightOk = x + w < W && !hits(x - 8, x + w);
    const leftOk = x - w > 0 && !hits(x - w, x + 8);
    const flip = !rightOk && (leftOk || x > W - 220);
    // a marker under a card or a block of text isn't shown at all
    const under = quietRects.some((q) => x > q.left - 6 && x < q.right + 6 && y > q.top - 6 && y < q.bottom + 6);
    const clear = under ? 0 : !rightOk && !leftOk ? 0.16 : 1;
    el.style.opacity = on ? String(show * (1 - Math.min(1, terrain.dim) * 0.3) * clear) : '0';
    if (!on) continue;
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    el.classList.toggle('flip', flip);
  }
}

/* the instrument readout that stays on screen once the hero is gone */
const hudPlace = $('#hud-place');
const hudLL = $('#hud-ll');
const hudBar = $('#hud-bar');
const hudMi = $('#hud-mi');
const legend = $('#legend');
function contourText(ky: number) {
  const iv = interval(ky);
  const m = iv.frac < 0.5 ? iv.fine : iv.fine * 2;
  return `contours every ${Number.isInteger(m) ? m : m.toFixed(1)} m`;
}
function hudUpdate(cam: Projection) {
  html.classList.toggle('past-hero', scrollY > heroEnd - innerHeight * 0.35);
  // arriving somewhere new: the place name resolves like a survey reading
  if (hudPlace.textContent !== flightName) {
    hudPlace.textContent = flightName;
    if (motion && html.classList.contains('past-hero')) decode(hudPlace, { duration: 600 });
  }
  const fx = innerWidth < 860 ? innerWidth * 0.5 : innerWidth * 0.66;
  hudLL.textContent = `${dms(cam.lat(innerHeight * 0.55), 'N', 'S')} ${dms(cam.lon(fx), 'E', 'W')}`;
  const t = contourText(cam.ky);
  if (scrollY < heroEnd) legend.textContent = t;
  const sb = scaleBar(cam.ky, 90);
  hudBar.style.width = `${sb.px.toFixed(1)}px`;
  hudMi.textContent = `${sb.mi} mi`;
}

/* ------------------------------------------------------------------ pointer + readout */
const ret = $('#ret');
const retTag = $('#ret-tag');
const coord = $('#coord');
const elev = $('#elev');
let px = -1,
  py = -1;
const SOLID =
  'a,button,input,label,summary,img,figure,[role=dialog],.index,.intro,.plate,.proj-text,.proj-fig,.role-card,.traverse,.about,.skills,.mailrow,.out,.sec-head,.site-head,.collar,.foot';

window.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') return;
    px = e.clientX;
    py = e.clientY;
    const solid = !!(e.target as Element).closest?.(SOLID);
    html.classList.toggle('mapmode', fine && !solid && !caseOpen);
    terrain.pointer(px, py, fine && !solid && !caseOpen);
  },
  { passive: true },
);
document.addEventListener('pointerleave', () => {
  html.classList.remove('mapmode');
  terrain.pointer(-1e5, -1e5, false);
});

/** Feet as shown to people: "2,040 ft", or "280 ft below sea level". */
const ftText = (f: number) => (f < 0 ? `${Math.abs(f).toLocaleString('en-US')} ft below sea level` : `${f.toLocaleString('en-US')} ft`);

let frameN = 0;
terrain.onFrame = () => {
  frameN++;
  if (px >= 0) {
    const f = terrain.feet(px, py);
    ret.style.transform = `translate3d(${px}px,${py}px,0)`;
    retTag.textContent = f === null ? '' : ftText(f);
    if (frameN % 3 === 0) {
      coord.textContent = `${dms(terrain.cam.lat(py), 'N', 'S', true)} ${dms(terrain.cam.lon(px), 'E', 'W', true)}`;
      if (f !== null) elev.textContent = f.toLocaleString('en-US');
    }
  }
  if (stationsOn && frameN % 10 === 0) {
    stations.forEach((s) => {
      const c = pinCenter(s);
      const b = $(`[data-bm="${s.dataset.id}"]`, s);
      const f = terrain.feet(c.x, c.y);
      if (b && f !== null) b.textContent = ftText(f);
    });
  }
};

// Survey ping: click any open stretch of map.
window.addEventListener('pointerdown', (e) => {
  if (caseOpen || e.button !== 0) return;
  if ((e.target as Element).closest?.(SOLID)) return;
  terrain.ping(e.clientX, e.clientY);
});

/* ------------------------------------------------------------------ scroll */
// Text blocks the map should quiet down behind: the visible ones, biggest overlap first.
const QUIET = '.intro,.index,.collar,.sec-head,.proj-text,.proj-fig,.role-card,.traverse,.portrait,.about-text,.edu,.skills,.mailrow,.out';
const quietEls = $$(QUIET);
let quietRects: DOMRect[] = [];
function quiet() {
  const H = innerHeight;
  const shown = (r: DOMRect) => (Math.min(r.bottom, H) - Math.max(r.top, 0)) * r.width;
  const vis = quietEls
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.bottom > 0 && r.top < H)
    .sort((a, b) => shown(b) - shown(a));
  quietRects = vis;
  terrain.setMasks(vis);
}

function onScroll() {
  quiet();
  // On phones the text spans the whole width, so the map sits a little quieter behind it.
  const quietMax = innerWidth < 860 ? 1.5 : 1;
  terrain.dim = quietMax * Math.min(1, Math.max(0, (scrollY - innerHeight * 0.3) / (innerHeight * 0.55)));
  terrain.invalidate();
  atlas.dim = terrain.dim;
  if (!caseOpen) updateCamera();
  head.classList.toggle('solid', scrollY > 8);
}
addEventListener('scroll', onScroll, { passive: true });

/* ------------------------------------------------------------------ hover links: rows, stations, leader, peek */
const lead = $('#lead', svg);
let active: string | null = null;
let pinned: string | null = null; // set by clicking a map dot
function setActive(id: string | null) {
  id ??= pinned;
  active = id;
  if (id) wake();
  $$('[data-id]', hero).forEach((el) => el.classList.toggle('on', el.dataset.id === id));
  if (!id) lead.setAttribute('d', '');
}
/** The exact centre of a map dot on screen (the button around it is padded in compact mode). */
function pinCenter(st: HTMLElement) {
  const p = $('.pin', st).getBoundingClientRect();
  return { x: p.left + p.width / 2, y: p.top + p.height / 2 };
}
function drawLeader() {
  if (!active || !stationsOn) return;
  const row = rows.find((r) => r.dataset.id === active);
  const st = stations.find((s) => s.dataset.id === active);
  if (!row || !st) return;
  const h = hero.getBoundingClientRect();
  const r = row.getBoundingClientRect();
  const c = pinCenter(st);
  const x1 = c.x - h.left,
    y1 = c.y - h.top;
  const x2 = r.left - h.left,
    y2 = r.top - h.top + r.height / 2;
  const cx = (x1 + x2) / 2;
  lead.setAttribute('d', `M${x1} ${y1}C${cx} ${y1} ${cx} ${y2} ${x2} ${y2}`);
}
rows.forEach((el) => {
  el.addEventListener('focus', () => setActive(el.dataset.id!));
  el.addEventListener('blur', () => setActive(null));
});
// Hovering a project row or its dot on the map does the same thing: highlight both, draw the
// leader line between them and show a preview. Clicking a dot keeps that state; clicking it
// again opens the write-up. Clicking a dot's name opens the write-up straight away.
[...rows, ...stations].forEach((el) => {
  el.addEventListener('pointerenter', (e) => {
    hovering = true;
    setActive(el.dataset.id!);
    showPeek(el.dataset.id!, (e as PointerEvent).clientY);
  });
  el.addEventListener('pointerleave', () => {
    hovering = false;
    setActive(null);
    if (pinned) showPeek(pinned, peekY);
    else hidePeek();
  });
});
stations.forEach((st) =>
  st.addEventListener('click', (e) => {
    const id = st.dataset.id!;
    if (pinned === id || (e.target as Element).closest('.lb')) {
      lastFocus = rows.find((r) => r.dataset.id === id) ?? null;
      origin = { x: e.clientX, y: e.clientY };
      location.hash = `#work/${id}`;
      return;
    }
    pinned = id;
    setActive(id);
    showPeek(id, e.clientY);
  }),
);
window.addEventListener('pointerdown', (e) => {
  if (!pinned || (e.target as Element).closest?.('.station')) return;
  pinned = null;
  setActive(null);
  hidePeek();
});

// Peek: the project's picture follows the cursor while you hover its row.
const peek = $('#peek');
const peekIn = $('#peek-in');
let peekOn = false,
  pkx = 0,
  pky = 0,
  pvx = 0;
function fillPeek(id: string) {
  const p = projects.find((x) => x.id === id)!;
  // a clip shows its poster frame here
  peekIn.innerHTML = `<img src="${p.cover.src}" alt="" width="${p.cover.w}" height="${p.cover.h}">`;
}
let peekId = '';
let peekY = 0;
let hovering = false;
function showPeek(id: string, y: number) {
  if (!fine || innerWidth < 1000) return;
  if (peekId !== id) fillPeek(id);
  peekId = id;
  peekY = y;
  if (!peekOn) {
    pkx = index.getBoundingClientRect().left - peek.offsetWidth - 28;
    pky = y - peek.offsetHeight / 2;
  }
  peekOn = true;
  peek.classList.add('on');
  wake();
}
function hidePeek() {
  peekOn = false;
  peek.classList.remove('on');
}
let loop = 0;
function tickHover() {
  drawLeader();
  const moving = movePeek();
  loop = active || peekOn || moving ? requestAnimationFrame(tickHover) : 0;
}
function wake() {
  if (!loop) loop = requestAnimationFrame(tickHover);
}
function movePeek() {
  if (!peekOn) return false;
  const w = peek.offsetWidth,
    h = peek.offsetHeight;
  if (hovering) peekY = py;
  const tx = index.getBoundingClientRect().left - w - 28;
  let ty = Math.min(innerHeight - h - 16, Math.max(80, peekY - h / 2));
  // Opened from a map dot: sit above or below that dot instead of on top of it.
  const st = stationsOn && stations.find((s) => s.dataset.id === peekId && s.classList.contains('on'));
  if (st) {
    const c = pinCenter(st);
    const pin = { x: c.x, t: c.y - 20, b: c.y + 28 };
    if (pin.x > tx - 8 && pin.x < tx + w + 8 && pin.b > ty && pin.t < ty + h) {
      ty = pin.t - h >= 80 && (c.y > innerHeight / 2 || pin.b + h > innerHeight - 16) ? pin.t - h : pin.b;
    }
  }
  const k = reduce ? 1 : 0.16;
  const nx = pkx + (tx - pkx) * k;
  pvx = nx - pkx;
  pkx = nx;
  pky += (ty - pky) * k;
  peek.style.transform = `translate3d(${pkx}px,${pky}px,0) rotate(${Math.max(-4, Math.min(4, pvx * 0.25))}deg)`;
  return Math.abs(tx - pkx) + Math.abs(ty - pky) > 0.5;
}

/* ------------------------------------------------------------------ header */
const menuBtn = $<HTMLButtonElement>('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = head.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
$$('#nav a').forEach((a) =>
  a.addEventListener('click', () => {
    head.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }),
);
const navIO = new IntersectionObserver(
  (es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      $$('#nav a').forEach((a) =>
        a.dataset.nav === e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
      );
    }
  },
  { rootMargin: '-45% 0px -50% 0px' },
);
$$('main > section').forEach((s) => navIO.observe(s));

/* ------------------------------------------------------------------ project plates: slight parallax */
$$('.proj-fig').forEach((f) => {
  f.addEventListener('pointermove', (e) => {
    if (reduce) return;
    const r = f.getBoundingClientRect();
    f.style.setProperty('--rx', `${((e.clientX - r.left) / r.width - 0.5).toFixed(3)}`);
    f.style.setProperty('--ry', `${((e.clientY - r.top) / r.height - 0.5).toFixed(3)}`);
  });
  f.addEventListener('pointerleave', () => {
    f.style.setProperty('--rx', '0');
    f.style.setProperty('--ry', '0');
  });
});

/* ------------------------------------------------------------------ timeline cursor */
{
  const tv = $('#traverse');
  const cur = $('#tv-cursor');
  const read = $('#tv-read');
  const a = monthIdx(traverse.start),
    b = monthIdx(traverse.end);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const nowI = now.getFullYear() * 12 + now.getMonth();
  const trs = $$('.tr', tv);
  tv.addEventListener('pointermove', (e) => {
    const track = $('.tv-rows .tr-t', tv).getBoundingClientRect();
    const f = (e.clientX - track.left) / track.width;
    if (f < 0 || f > 1) {
      tv.classList.remove('scan');
      return;
    }
    tv.classList.add('scan');
    const m = Math.round(a + f * (b - a));
    const tvr = tv.getBoundingClientRect();
    cur.style.transform = `translateX(${e.clientX - tvr.left}px)`;
    const hits: string[] = [];
    trs.forEach((t) => {
      const s = monthIdx(t.dataset.s!);
      const en = t.dataset.e === 'now' ? nowI : monthIdx(t.dataset.e!);
      const hit = m >= s && m <= en;
      t.classList.toggle('hit', hit);
      if (hit) hits.push($('.tr-l', t).firstChild!.textContent!.split(',')[0]);
    });
    read.textContent = `${MON[m % 12]} ${Math.floor(m / 12)}${m > nowI ? ' (planned)' : ''}: ${hits.join(', ') || 'nothing yet'}`;
  });
  tv.addEventListener('pointerleave', () => {
    tv.classList.remove('scan');
    trs.forEach((t) => t.classList.remove('hit'));
    read.textContent = '';
  });
}

/* ------------------------------------------------------------------ portrait: develop the photo under the cursor */
{
  const ph = $('#portrait .ph');
  ph.addEventListener('pointermove', (e) => {
    const r = ph.getBoundingClientRect();
    ph.style.setProperty('--px', `${e.clientX - r.left}px`);
    ph.style.setProperty('--py', `${e.clientY - r.top}px`);
    ph.classList.add('dev');
  });
  ph.addEventListener('pointerleave', () => ph.classList.remove('dev'));
  ph.addEventListener('click', () => ph.classList.toggle('full'));
}

/* ------------------------------------------------------------------ skills */
{
  const read = $('#sk-read');
  const base = read.textContent ?? '';
  const chips = $$<HTMLButtonElement>('.chip');
  const show = (c: HTMLButtonElement | null) => {
    chips.forEach((x) => x.classList.toggle('on', x === c));
    read.textContent = c ? `${c.textContent}: ${c.dataset.used}` : base;
  };
  chips.forEach((c) => {
    c.addEventListener('pointerenter', () => show(c));
    c.addEventListener('focus', () => show(c));
    c.addEventListener('click', () => show(c));
  });
  $('.sk-grid').addEventListener('pointerleave', () => show(null));
}

/* ------------------------------------------------------------------ copy email */
const toast = $('#toast');
let toastT = 0;
function say(msg: string) {
  toast.textContent = msg;
  toast.classList.add('on');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => toast.classList.remove('on'), 2400);
}
$$<HTMLButtonElement>('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    const v = b.dataset.copy!;
    const label = $('span', b);
    const was = label.textContent;
    try {
      await navigator.clipboard.writeText(v);
      label.textContent = 'Copied';
      say(`Copied ${v}`);
    } catch {
      location.href = `mailto:${v}`;
    }
    setTimeout(() => (label.textContent = was), 1800);
  }),
);

/* ------------------------------------------------------------------ case studies (#work/<id>) */
const layer = $('#case');
const sheet = $('#case-sheet');
const pos = $('#case-pos');
const outside = [$('main'), $('.foot'), head];
let caseOpen: string | null = null;
let lastFocus: HTMLElement | null = null;
let closing: Animation | null = null;
let savedY = 0;
let origin = { x: innerWidth / 2, y: innerHeight / 2 };

document.addEventListener(
  'click',
  (e) => {
    const a = (e.target as Element).closest?.('a[href^="#work/"]');
    if (a) {
      const r = a.getBoundingClientRect();
      origin = { x: (e as MouseEvent).clientX || r.left + r.width / 2, y: (e as MouseEvent).clientY || r.top + r.height / 2 };
      lastFocus = a as HTMLElement;
    }
  },
  true,
);

function show(id: string) {
  $$('.cs', sheet).forEach((c) => (c.hidden = c.dataset.id !== id));
  const i = projects.findIndex((p) => p.id === id);
  pos.textContent = `${i + 1} of ${projects.length}`;
  sheet.setAttribute('aria-labelledby', `cs-h-${id}`);
  sheet.scrollTop = 0;
  const h = $(`#cs-h-${id}`);
  if (motion) decode(h, { duration: 1100, delay: caseOpen ? 0 : 300 });
}

function open(id: string) {
  if (!projects.some((p) => p.id === id)) return;
  if (caseOpen) {
    show(id);
    caseOpen = id;
    if (motion)
      sheet.animate(
        [
          { opacity: 0.4, transform: 'translateY(10px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' },
      );
    $(`#cs-h-${id}`).focus({ preventScroll: true });
    return;
  }
  // reopened while the last one was still closing: drop the close and carry on from there
  closing?.cancel();
  closing = null;
  savedY = scrollY;
  caseOpen = id;
  html.classList.remove('mapmode');
  terrain.pointer(-1e5, -1e5, false);
  layer.hidden = false;
  show(id);
  html.classList.add('case-open');
  syncClips();
  outside.forEach((o) => o.setAttribute('inert', ''));
  if (motion) {
    const R = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
    sheet
      .animate(
        [{ clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` }, { clipPath: `circle(${R}px at ${origin.x}px ${origin.y}px)` }],
        {
          duration: 720,
          easing: 'cubic-bezier(.7,0,.2,1)',
        },
      )
      .finished.then(() => caseOpen && html.classList.add('case-solo'))
      .catch(() => {});
  } else html.classList.add('case-solo');
  const h = $(`#cs-h-${id}`);
  h.setAttribute('tabindex', '-1');
  h.focus({ preventScroll: true });
}

async function close(toHash: string) {
  if (!caseOpen) return;
  caseOpen = null;
  html.classList.remove('case-solo');
  if (motion) {
    const R = Math.hypot(innerWidth, innerHeight);
    closing = sheet.animate(
      [{ clipPath: `circle(${R}px at ${origin.x}px ${origin.y}px)` }, { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` }],
      {
        duration: 460,
        easing: 'cubic-bezier(.6,0,.4,1)',
      },
    );
    await closing.finished.catch(() => {});
    closing = null;
    if (caseOpen) return; // a case opened again meanwhile
  }
  layer.hidden = true;
  html.classList.remove('case-open');
  syncClips();
  outside.forEach((o) => o.removeAttribute('inert'));
  const target = toHash && toHash !== '#' ? document.getElementById(toHash.slice(1)) : null;
  if (target) target.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
  else scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior });
  lastFocus?.focus({ preventScroll: true });
}

// Behind an open case study the map keeps going: reading down the write-up zooms the camera
// slowly in toward the middle of the screen.
sheet.addEventListener(
  'scroll',
  () => {
    if (!caseOpen || !stops.length) return;
    const f = sheet.scrollTop / Math.max(1, sheet.scrollHeight - sheet.clientHeight);
    const base = cameraAt(stops, savedY, reduce).cam;
    updateCamera(zoomAbout(base, innerWidth * 0.5, innerHeight * 0.5, Math.pow(2, f * 1.5)));
  },
  { passive: true },
);

function route() {
  const m = location.hash.match(/^#work\/([\w-]+)$/);
  if (m) open(m[1]);
  else if (caseOpen) close(location.hash);
}
addEventListener('hashchange', route);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && caseOpen) {
    history.pushState(null, '', location.pathname + location.search);
    close('');
  }
});
$('#case-back').addEventListener('click', (e) => {
  e.preventDefault();
  history.pushState(null, '', '#work');
  close('#work');
});

/* ------------------------------------------------------------------ project clips */
// Clips play by themselves while a good part of them is on screen and pause otherwise, so they
// only download once someone scrolls to them; one under an open case study pauses too. With
// reduced motion nothing plays by itself: the clips get controls instead.
const clips = $$<HTMLVideoElement>('video.plate-vid');
const inView = new Set<HTMLVideoElement>();
function syncClips() {
  for (const v of clips) {
    const covered = caseOpen !== null && !v.closest('#case');
    if (inView.has(v) && !covered) v.play().catch(() => {});
    else if (!v.paused) v.pause();
  }
}
if (reduce) clips.forEach((v) => (v.controls = true));
else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        const v = en.target as HTMLVideoElement;
        if (en.isIntersecting) inView.add(v);
        else inView.delete(v);
      }
      syncClips();
    },
    { threshold: 0.3 },
  );
  clips.forEach((v) => io.observe(v));
}

/* ------------------------------------------------------------------ intro sequence */
async function introSeq() {
  const name = $$('[data-dec]', $('#hero-name'));
  const role = $('#role');
  if (!motion) {
    html.classList.add('ready');
    return;
  }
  html.classList.add('go');
  await new Promise((r) => setTimeout(r, 250));
  name.forEach((el, i) => decode(el, { duration: 1700, delay: i * 240 }));
  await typeOut(role, { delay: 1100, cps: 30 });
  html.classList.add('ready');
}

/* ------------------------------------------------------------------ boot */
function boot() {
  layout();
  route();
  introSeq();
  if (motion) {
    $$('.proj, .role-card, .traverse, .portrait, .about-text, .skills, .mailrow, .out').forEach((e) => e.setAttribute('data-rise', ''));
    riseOnView();
    decodeOnView($('main'));
  }
}
let rz = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(rz);
  rz = requestAnimationFrame(layout);
});
document.fonts.ready.then(layout);
new ResizeObserver(() => layout()).observe(hero);
boot();
