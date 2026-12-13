import '@fontsource-variable/tektur/wdth.css';
import '@fontsource-variable/kode-mono/index.css';
import './style.css';
import { Terrain } from './terrain';
import { AtlasLayer } from './atlas';
import { loadElevation } from './elevation';
import { dms, LAS_VEGAS } from './nevada';
import { decode, typeOut, decodeOnView, riseOnView } from './fx';
import { projects, traverse } from './content';
import { pipelineSvg, monthIdx } from './render';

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
const fallback = setTimeout(() => terrain.startReveal(), 6000);
loadElevation()
  .then((d) => terrain.setElevation(d))
  .catch(() => terrain.startReveal())
  .finally(() => clearTimeout(fallback));
atlas
  .load()
  .then(() => {
    atlas.project(terrain.proj);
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
  terrain.setProjection(nvH, lvX, lvY + top);

  atlas.project(terrain.proj);
  const lx = lvX,
    ly = lvY;
  const right = side ? lx + 170 < zone.r + 28 : lx + 180 < W - 12;
  $('#lv', svg).innerHTML = `<circle class="lv-r" cx="${lx}" cy="${ly}" r="9"/><circle class="lv-d" cx="${lx}" cy="${ly}" r="3.2"/>
    <text class="lv-t" x="${right ? lx + 16 : lx - 16}" y="${ly + 4}" text-anchor="${right ? 'start' : 'end'}">LAS VEGAS</text>
    <text class="lv-s" x="${right ? lx + 16 : lx - 16}" y="${ly + 21}" text-anchor="${right ? 'start' : 'end'}">36°10′N 115°09′W</text>`;

  // Stations: spread through the band, leaving room for their labels.
  stationsOn = side && zw > 250 && avail > 380;
  stationsEl.classList.toggle('off', !stationsOn);
  stations.forEach((s, i) => {
    const [fx, fy] = STATION_AT[i];
    s.style.left = `${zone.l + fx * Math.max(0, zw - 190)}px`;
    s.style.top = `${zone.t + 10 + fy * (avail - 120)}px`;
  });

  // Graticule ticks along the top and left neatline, at whole degrees.
  let t = '';
  for (let lon = -124; lon <= -108; lon++) {
    const x = terrain.proj.x(lon);
    if (x > 60 && x < W - 60) t += `<span class="tk tx" style="left:${x}px">${Math.abs(lon)}°W</span>`;
  }
  $('#ticks').innerHTML = t;

  terrain.setMasks([ir, xr, cr, head.getBoundingClientRect()].filter((r) => r.width > 0));
  onScroll();
}

/* ------------------------------------------------------------------ pointer + readout */
const ret = $('#ret');
const retTag = $('#ret-tag');
const coord = $('#coord');
const elev = $('#elev');
let px = -1,
  py = -1;
const SOLID =
  'a,button,input,label,summary,[role=dialog],.index,.intro,.plate,.proj-text,.role-card,.traverse,.about,.skills,.mailrow,.out,.sec-head,.site-head,.collar,.foot';

window.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') return;
    px = e.clientX;
    py = e.clientY;
    const solid = !!(e.target as Element).closest?.(SOLID);
    html.classList.toggle('mapmode', fine && !solid && !caseOpen);
    terrain.pointer(px, py, !caseOpen);
  },
  { passive: true },
);
document.addEventListener('pointerleave', () => {
  html.classList.remove('mapmode');
  terrain.pointer(-1e5, -1e5, false);
});

let frameN = 0;
terrain.onFrame = () => {
  frameN++;
  if (px >= 0) {
    const pgY = py + scrollY;
    const f = terrain.feet(px, pgY);
    const ft = f === null ? '' : f.toLocaleString('en-US');
    ret.style.transform = `translate3d(${px}px,${py}px,0)`;
    retTag.textContent = f === null ? '' : `${ft} ft`;
    if (frameN % 3 === 0) {
      coord.textContent = `${dms(terrain.proj.lat(pgY), 'N', 'S', true)} ${dms(terrain.proj.lon(px), 'E', 'W', true)}`;
      if (f !== null) elev.textContent = ft;
    }
  }
  if (stationsOn && frameN % 10 === 0) {
    stations.forEach((s) => {
      const r = s.getBoundingClientRect();
      const b = $(`[data-bm="${s.dataset.id}"]`, s);
      const f = terrain.feet(r.left + 6, r.top + 6 + scrollY);
      if (b && f !== null) b.textContent = `${f.toLocaleString('en-US')} ft`;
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
function onScroll() {
  terrain.scroll = scrollY;
  terrain.dim = Math.min(1, Math.max(0, (scrollY - innerHeight * 0.3) / (innerHeight * 0.55)));
  terrain.invalidate();
  atlas.scroll = scrollY;
  atlas.dim = terrain.dim;
  atlas.request();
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
function drawLeader() {
  if (!active || !stationsOn) return;
  const row = rows.find((r) => r.dataset.id === active);
  const st = stations.find((s) => s.dataset.id === active);
  if (!row || !st) return;
  const h = hero.getBoundingClientRect();
  const r = row.getBoundingClientRect();
  const s = st.getBoundingClientRect();
  const x1 = s.left - h.left + 6,
    y1 = s.top - h.top + 6;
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
// again opens the write-up.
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
    if (pinned === id) {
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
  peekIn.innerHTML =
    p.cover === 'pipeline' ? pipelineSvg('peek') : `<img src="${p.cover.src}" alt="" width="${p.cover.w}" height="${p.cover.h}">`;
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
  const tx = index.getBoundingClientRect().left - w - 28,
    ty = Math.min(innerHeight - h - 16, Math.max(80, peekY - h / 2));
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
  savedY = scrollY;
  caseOpen = id;
  html.classList.remove('mapmode');
  terrain.pointer(-1e5, -1e5, false);
  layer.hidden = false;
  show(id);
  html.classList.add('case-open');
  outside.forEach((o) => o.setAttribute('inert', ''));
  if (motion) {
    const R = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
    sheet.animate(
      [{ clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` }, { clipPath: `circle(${R}px at ${origin.x}px ${origin.y}px)` }],
      {
        duration: 720,
        easing: 'cubic-bezier(.7,0,.2,1)',
      },
    );
  }
  const h = $(`#cs-h-${id}`);
  h.setAttribute('tabindex', '-1');
  h.focus({ preventScroll: true });
}

async function close(toHash: string) {
  if (!caseOpen) return;
  caseOpen = null;
  if (motion) {
    const R = Math.hypot(innerWidth, innerHeight);
    await sheet
      .animate(
        [{ clipPath: `circle(${R}px at ${origin.x}px ${origin.y}px)` }, { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` }],
        {
          duration: 460,
          easing: 'cubic-bezier(.6,0,.4,1)',
        },
      )
      .finished.catch(() => {});
  }
  layer.hidden = true;
  html.classList.remove('case-open');
  outside.forEach((o) => o.removeAttribute('inert'));
  const target = toHash && toHash !== '#' ? document.getElementById(toHash.slice(1)) : null;
  if (target) target.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
  else scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior });
  lastFocus?.focus({ preventScroll: true });
}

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
