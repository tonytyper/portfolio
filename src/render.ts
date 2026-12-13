// Pure string templates. Runs at build time (vite.config.ts) so the HTML ships fully rendered,
// readable without JavaScript and indexable. Never touches the DOM.
import { person, projects, experience, leadership, education, skills, usedIn, traverse, type Project, type Img } from './content';
import { PLACES } from './camera';
import { dms } from './nevada';

export const esc = (s: string) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const I = {
  down: '<path d="M8 2.5v8m-3.5-3.5L8 10.5 11.5 7M3 13.5h10"/>',
  right: '<path d="M2.5 8h11m-4-4 4 4-4 4"/>',
  out: '<path d="M5 3h8v8M13 3 3.5 12.5"/>',
  copy: '<rect x="5" y="5" width="8.5" height="8.5" rx="1"/><path d="M11 5V3.5a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1V10a1 1 0 0 0 1 1H5"/>',
  check: '<path d="m3 8.5 3 3 7-7"/>',
  close: '<path d="m3.5 3.5 9 9m0-9-9 9"/>',
  mail: '<rect x="1.5" y="3" width="13" height="10" rx="1"/><path d="m2 4 6 5 6-5"/>',
  menu: '<path d="M2 4.5h12M2 8h12M2 11.5h12"/>',
};
const icon = (n: keyof typeof I, cls = 'i') =>
  `<svg class="${cls}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true">${I[n]}</svg>`;

const ext = (href: string, label: string, cls = 'tl') =>
  `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}${icon('out')}</a>`;

/* ---------------- diagram: defect pipeline ---------------- */
export function pipelineSvg(uid: string) {
  const panes: string[] = [];
  const P = (c: number, r: number) => ({ x: 58 + c * 196, y: 74 + r * 150 });
  for (let c = 0; c < 2; c++)
    for (let r = 0; r < 3; r++) {
      const { x, y } = P(c, r);
      panes.push(`<rect class="pane" x="${x}" y="${y}" width="176" height="130"/>`);
    }
  // grime spots + detections
  const grime = [
    { c: 0, r: 0, dx: 26, dy: 30, w: 62, h: 48, conf: '0.91' },
    { c: 1, r: 1, dx: 84, dy: 56, w: 70, h: 52, conf: '0.84' },
    { c: 0, r: 2, dx: 96, dy: 20, w: 54, h: 46, conf: '0.77' },
  ]
    .map((g) => {
      const { x, y } = P(g.c, g.r);
      const cx = x + g.dx + g.w / 2,
        cy = y + g.dy + g.h / 2;
      return `<path class="spot" d="M${cx - 20} ${cy - 6}c6-14 24-16 30-4 10 2 12 16 2 20-6 10-24 10-30 2-10-2-12-12-2-18z"/>
      <rect class="det" x="${x + g.dx}" y="${y + g.dy}" width="${g.w}" height="${g.h}"/>
      <rect class="detl" x="${x + g.dx}" y="${y + g.dy - 20}" width="92" height="20"/><text class="detx" x="${x + g.dx + 6}" y="${y + g.dy - 5}">grime ${g.conf}</text>`;
    })
    .join('');
  // segmented pane edges (slightly irregular quads)
  const edges = [
    [0, 1],
    [1, 0],
    [1, 2],
  ]
    .map(([c, r]) => {
      const { x, y } = P(c, r);
      return `<path class="edge" d="M${x + 5} ${y + 6}L${x + 171} ${y + 4}L${x + 172} ${y + 125}L${x + 4} ${y + 126}Z"/>`;
    })
    .join('');
  // haze patch grid
  const hz = P(1, 2);
  const haze = [0.05, 0.2, 0.32, 0.12, 0.28, 0.45, 0.5, 0.22, 0.18, 0.38, 0.3, 0.08]
    .map(
      (a, i) =>
        `<rect class="haze" x="${hz.x + 8 + (i % 4) * 40}" y="${hz.y + 10 + Math.floor(i / 4) * 37}" width="38" height="35" style="opacity:${a + 0.05}"/>`,
    )
    .join('');
  const steps = [
    ['Flight video', 'fixed hover-angle capture'],
    ['Frame extraction', 'Python, 227 frames'],
    ['', ''],
    ['TensorRT on Jetson Orin Nano', 'ROS 2, 25–35 FPS budget'],
    ['Cleaning map', 'what to spray, pane by pane'],
  ];
  const sx = 548,
    sw = 372;
  let sy = 54;
  let right = '';
  steps.forEach(([t, s], i) => {
    if (i === 2) {
      right += `<rect class="box" x="${sx}" y="${sy}" width="${sw}" height="132"/>
      <text class="bx" x="${sx + 18}" y="${sy + 34}"><tspan class="kt">YOLO26 nano</tspan> grime boxes</text>
      <text class="bx" x="${sx + 18}" y="${sy + 72}"><tspan class="ko">YOLO26 nano-seg</tspan> pane edges</text>
      <text class="bx" x="${sx + 18}" y="${sy + 110}"><tspan class="ks">Patch-grid</tspan> haze classifier</text>`;
      sy += 132;
    } else {
      right += `<rect class="box" x="${sx}" y="${sy}" width="${sw}" height="70"/><text class="bt" x="${sx + 18}" y="${sy + 30}">${esc(t)}</text><text class="bs" x="${sx + 18}" y="${sy + 54}">${esc(s)}</text>`;
      sy += 70;
    }
    if (i < steps.length - 1) {
      right += `<path class="arw" d="M${sx + 30} ${sy + 2}v20m-6-7 6 7 6-7"/>`;
      sy += 24;
    }
  });
  return `<svg class="diagram" viewBox="0 0 960 600" role="img" aria-labelledby="dg-${uid}"><title id="dg-${uid}">Diagram: a window facade with grime detection boxes, pane edge outlines and a haze grid, beside the pipeline from flight video to a cleaning map on a Jetson Orin Nano.</title>
  <rect class="bld" x="38" y="54" width="412" height="490"/>${panes.join('')}${haze}${edges}${grime}
  <text class="cap" x="38" y="578">Illustration of what each model looks for</text>${right}</svg>`;
}

/* ---------------- pieces ---------------- */
const pic = (im: Img, cls = 'plate-img', eager = false) =>
  `<img class="${cls}" src="${esc(im.src)}" alt="${esc(im.alt)}" width="${im.w}" height="${im.h}" ${eager ? '' : 'loading="lazy" '}decoding="async">`;

const coverOf = (p: Project, uid: string) => (p.cover === 'pipeline' ? pipelineSvg(uid) : pic(p.cover));
const captionOf = (p: Project) => (p.cover === 'pipeline' ? 'Diagram of the three-model pipeline' : p.cover.caption);

function plate(p: Project, uid: string, caption = false) {
  return `<figure class="plate${p.cover === 'pipeline' ? ' is-dg' : ''}"><div class="plate-win">${coverOf(p, uid)}</div>${caption ? `<figcaption>${esc(captionOf(p))}</figcaption>` : ''}</figure>`;
}

const links = (p: Project, cls = 'tl') => p.links.map((l) => ext(l.href, l.label, cls)).join('');

/* ---------------- header ---------------- */
function head() {
  return `<a class="skip" href="#work">Skip to projects</a>
<header class="site-head" id="head">
  <a class="mark" href="#top" aria-label="${esc(person.full)}, back to top"><span>${person.first} <span class="nick">(${person.nick})</span> ${person.last}</span></a>
  ${hud()}
  <nav class="nav" id="nav" aria-label="Main">
    <a href="#work" data-nav="work">Work</a><a href="#experience" data-nav="experience">Experience</a><a href="#about" data-nav="about">About</a><a href="#contact" data-nav="contact">Contact</a>
  </nav>
  <a class="btn pri sm" href="${person.resume}" download>Resume${icon('down')}</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu">${icon('menu')}</button>
</header>`;
}

/* ---------------- hero ---------------- */
function hero() {
  const rows = projects
    .map(
      (p) =>
        `<li><a class="row" href="#work/${p.id}" data-id="${p.id}"><span class="nm">${esc(p.name)}</span><span class="st">${esc(p.status)}</span><span class="ds">${esc(p.short)}</span><span class="tg">${p.tags.map(esc).join(', ')}</span></a></li>`,
    )
    .join('');
  const stations = projects
    .map(
      (p) =>
        `<button class="station" type="button" data-id="${p.id}" tabindex="-1" aria-hidden="true"><span class="pin"></span><span class="lb">${esc(p.name)}<small data-bm="${p.id}"></small></span></button>`,
    )
    .join('');
  return `<section class="hero" id="top" aria-labelledby="hero-name">
  <div class="neat" aria-hidden="true"></div>
  <div class="ticks" id="ticks" aria-hidden="true"></div>
  <svg class="mapsvg" id="mapsvg" aria-hidden="true"><path class="lead" id="lead" d=""/></svg>
  <div class="stations" id="stations">${stations}</div>
  <div class="hero-in">
    <div class="intro" id="intro">
      <h1 id="hero-name" aria-label="${esc(person.full)}"><span class="n1" aria-hidden="true"><span data-dec>${person.first}</span> <span class="nick" data-dec>(${person.nick})</span></span><span class="n2" aria-hidden="true" data-dec>${person.last}</span></h1>
      <p class="role"><span id="role" data-type>${esc(person.role)} in ${esc(person.location)}</span></p>
      <p class="lede">${esc(person.lede)}</p>
      <div class="actions">
        <a class="btn pri" href="${person.resume}" download>Resume</a>
        <a class="btn" href="${person.github}" target="_blank" rel="noopener">GitHub</a>
        <a class="btn" href="${person.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
        <button class="btn copy" type="button" data-copy="${esc(person.email)}"><span>Copy email</span></button>
      </div>
    </div>
    <nav class="index" id="index" aria-labelledby="index-h">
      <div class="index-head"><h2 id="index-h">Projects</h2></div>
      <ol>${rows}</ol>
    </nav>
  </div>
  <div class="collar" id="collar">
    <div class="scale" aria-hidden="true"><svg width="168" height="12" viewBox="0 0 168 12"><rect x=".5" y="3.5" width="160" height="5" fill="none"/><rect x="1" y="4" width="40" height="4"/><rect x="81" y="4" width="40" height="4"/></svg><span id="scale-mi">50 mi</span></div>
    <p class="legend" id="legend">contours every 200 m</p>
    <div class="readout" aria-hidden="true"><span id="coord">36°10′N 115°09′W</span><span>ELEV <b id="elev">2,001</b> FT</span></div>
  </div>
</section>`;
}

/* ---------------- work ---------------- */
function work() {
  const items = projects
    .map(
      (p) => `<article class="proj" id="p-${p.id}" data-id="${p.id}" aria-labelledby="ph-${p.id}">
  <div class="proj-text">
    <p class="proj-meta">${esc(p.when)}, ${esc(p.status.toLowerCase())}</p>
    <h3 id="ph-${p.id}" data-decode>${esc(p.name)}</h3>
    <p class="proj-sum">${esc(p.short)}</p>
    <ul class="notes">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
    <p class="stack"><span class="vh">Stack: </span>${p.stack.slice(0, 7).map(esc).join(', ')}</p>
    <div class="proj-act"><a class="btn pri" href="#work/${p.id}">Read more</a>${links(p, 'btn ghost')}</div>
  </div>
  <a class="proj-fig" href="#work/${p.id}" tabindex="-1" aria-hidden="true">${plate(p, 'w-' + p.id)}</a>
</article>`,
    )
    .join('');
  return `<section class="sec" id="work" aria-labelledby="work-h">
  <div class="sec-head" data-rise><h2 id="work-h" data-decode>Work</h2></div>
  <div class="projs">${items}</div>
</section>`;
}

/* ---------------- experience ---------------- */
const mIndex = (s: string) => {
  const [y, m] = s.split('-').map(Number);
  return y * 12 + (m - 1);
};
export const monthIdx = mIndex;

function traverseHtml(nowISO: string) {
  const a = mIndex(traverse.start),
    b = mIndex(traverse.end),
    span = b - a;
  const pct = (s: string) => (((mIndex(s) - a) / span) * 100).toFixed(3);
  const now = nowISO;
  const years = [2025, 2026, 2027, 2028].map((y) => `<span class="yr" style="left:${pct(`${y}-01`)}%">${y}</span>`).join('');
  const rows = traverse.rows
    .map((r) => {
      const end = r.end === 'now' ? now : r.end;
      const s = Number(pct(r.start));
      const e = Math.max(Number(pct(end)), s);
      const point = r.start === end;
      // Part of a bar that lies in the future (expected graduation) is drawn dashed.
      const future = r.end !== 'now' && mIndex(r.end) > mIndex(now);
      const solid = future ? ((mIndex(now) - mIndex(r.start)) / Math.max(1, mIndex(r.end) - mIndex(r.start))) * 100 : 100;
      const when = `${r.start}${r.end === r.start ? '' : ` to ${r.end === 'now' ? 'present' : r.end}`}`;
      return `<li class="tr k-${r.kind}${point ? ' pt' : ''}" data-s="${r.start}" data-e="${r.end}">
      <span class="tr-l">${esc(r.label)}<span class="vh"> (${esc(when)})</span></span>
      <span class="tr-t"><span class="bar${future ? ' fut' : ''}" style="left:${s}%;width:${point ? 0 : (e - s).toFixed(3)}%;--solid:${solid.toFixed(1)}%"></span></span></li>`;
    })
    .join('');
  const marks = traverse.marks.map((m) => `<span class="mk" style="left:${pct(m.at)}%" title="${esc(m.label)}"></span>`).join('');
  return `<figure class="traverse" id="traverse" aria-labelledby="tv-cap" style="--now:${pct(now)}%">
  <figcaption id="tv-cap"><span class="vh">Timeline from August 2024 to graduation</span><span class="tv-read" id="tv-read" aria-hidden="true"></span></figcaption>
  <div class="tv-axis" aria-hidden="true"><span class="tr-l"></span><span class="tr-t">${years}<span class="now" id="tv-now" style="left:${pct(now)}%"><b>Today</b></span></span></div>
  <ol class="tv-rows">${rows}</ol>
  <div class="tv-marks" aria-hidden="true"><span class="tr-l">Dean’s List</span><span class="tr-t">${marks}</span></div>
  <div class="tv-cursor" id="tv-cursor" aria-hidden="true"></div>
</figure>`;
}

function experienceSec(nowISO: string) {
  const roles = experience
    .map(
      (r) => `<article class="role-card">
    <header><h3>${esc(r.title)}</h3><p class="org">${esc(r.org)}</p><p class="when">${esc(r.when)}, ${esc(r.where)}</p></header>
    <ul>${r.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
    ${r.project ? `<a class="tl" href="#work/${r.project}">More on Gagamba</a>` : ''}
  </article>`,
    )
    .join('');
  return `<section class="sec" id="experience" aria-labelledby="exp-h">
  <div class="sec-head" data-rise><h2 id="exp-h" data-decode>Experience</h2></div>
  ${traverseHtml(nowISO)}
  <div class="roles">${roles}
    <aside class="role-card lead-card" aria-labelledby="lead-h"><header><h3 id="lead-h">Leadership</h3></header>
      <ul class="plain">${leadership.map((l) => `<li><b>${esc(l.role)}</b><span>${esc(l.org)}</span></li>`).join('')}</ul>
    </aside>
  </div>
</section>`;
}

/* ---------------- about ---------------- */
function about() {
  const sk = skills
    .map(
      (g) =>
        `<div class="sk-g"><h4>${esc(g.group)}</h4><ul>${g.items
          .map((s) => {
            const u = usedIn(s);
            return `<li><button type="button" class="chip" data-used="${esc(u.length ? 'Used in ' + u.join(', ') : 'Coursework and side work')}">${esc(s)}</button></li>`;
          })
          .join('')}</ul></div>`,
    )
    .join('');
  return `<section class="sec" id="about" aria-labelledby="about-h">
  <div class="sec-head" data-rise><h2 id="about-h" data-decode>About</h2></div>
  <div class="about">
    <figure class="portrait" id="portrait"><div class="ph"><img class="ph-base" src="img/tony.webp" alt="Portrait of Narek (Tony) Tonoyan, smiling, in a black button-up shirt." width="900" height="1349" loading="lazy" decoding="async"><img class="ph-color" src="img/tony.webp" alt="" width="900" height="1349" loading="lazy" decoding="async" aria-hidden="true"></div></figure>
    <div class="about-text">
      <p class="big">I like taking something messy and making it clear, both for the people who use it and for whoever works on the code after me.</p>
      <p>Most of my work is in TypeScript with React, Next.js and Supabase, and lately a lot of Python for computer vision. I use AI tools for efficiency, but nothing ships without my own quality assurance on the code, because code nobody understands is impossible to debug later.</p>
      <p>So far I’ve built on small teams. Next I want to see how a bigger one keeps code clear when far more people touch it.</p>
      <div class="edu">
        <h3>${esc(education.school)}</h3>
        <p class="deg">${esc(education.degree)}</p>
        <dl>
          <div><dt>When</dt><dd>${esc(education.when)}</dd></div>
          <div><dt>GPA</dt><dd>${esc(education.gpa)}</dd></div>
          <div><dt>Honors</dt><dd>${education.honors.map(esc).join(', ')}</dd></div>
          <div><dt>Coursework</dt><dd>${education.coursework.map(esc).join(', ')}</dd></div>
        </dl>
      </div>
    </div>
  </div>
  <div class="skills" id="skills" aria-labelledby="sk-h">
    <div class="sk-head"><h3 id="sk-h">Skills</h3><p class="sk-read" id="sk-read" aria-live="polite"></p></div>
    <div class="sk-grid">${sk}</div>
  </div>
</section>`;
}

/* ---------------- contact + footer ---------------- */
function contact() {
  return `<section class="sec contact" id="contact" aria-labelledby="contact-h">
  <div class="sec-head" data-rise><h2 id="contact-h" data-decode>Contact</h2><p>Looking for full-stack and AI/ML software engineering internships.</p></div>
  <div class="mailrow">
    <a class="mail" href="mailto:${esc(person.email)}">${esc(person.email)}</a>
    <button class="btn copy" type="button" data-copy="${esc(person.email)}"><span>Copy</span></button>
  </div>
  <ul class="out">
    <li><a href="${person.resume}" download><span>Resume</span><small>pdf</small></a></li>
    <li><a href="${person.linkedin}" target="_blank" rel="noopener"><span>LinkedIn</span><small>in/${esc(person.linkedinHandle)}</small></a></li>
    <li><a href="${person.github}" target="_blank" rel="noopener"><span>GitHub</span><small>${esc(person.githubHandle)}</small></a></li>
  </ul>
</section>`;
}

function footer() {
  return `<footer class="foot"><p>© 2026 ${esc(person.full)} <span class="wm" lang="hy">Լա՞վ ես, ապե։</span></p><p class="credit">Elevation from <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">AWS Terrain Tiles</a>, borders from <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a></p><p><a class="tl" href="https://github.com/tonytyper/portfolio" target="_blank" rel="noopener">Source on GitHub${icon('out')}</a></p></footer>`;
}

/* ---------------- case studies ---------------- */
function caseStudy(p: Project, i: number) {
  const next = projects[(i + 1) % projects.length];
  const gal = p.gallery.map((g) => `<figure class="cs-fig">${pic(g)}<figcaption>${esc(g.caption)}</figcaption></figure>`).join('');
  const secs = p.sections
    .map(
      (s, j) =>
        `<section class="cs-sec"><h3>${esc(s.title)}</h3><div>${s.body.map((b) => `<p>${esc(b)}</p>`).join('')}</div></section>${j === 1 && gal ? `<div class="cs-gal">${gal}</div>` : ''}`,
    )
    .join('');
  const galAfter = p.sections.length < 2 && gal ? `<div class="cs-gal">${gal}</div>` : '';
  return `<article class="cs" id="cs-${p.id}" data-id="${p.id}" aria-labelledby="cs-h-${p.id}" hidden>
  <header class="cs-top">
    <p class="cs-when">${esc(p.when)}</p>
    <h2 id="cs-h-${p.id}" data-decode>${esc(p.name)}</h2>
    <p class="cs-sum">${esc(p.summary)}</p>
    <dl class="cs-facts">
      <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
      <div><dt>Team</dt><dd>${esc(p.team)}</dd></div>
      <div class="wide"><dt>Stack</dt><dd>${p.stack.map(esc).join(', ')}</dd></div>
      ${p.links.length ? `<div class="wide"><dt>Links</dt><dd class="cs-links">${links(p)}</dd></div>` : ''}
    </dl>
    ${p.note ? `<p class="cs-note">${esc(p.note)}</p>` : ''}
  </header>
  <div class="cs-cover">${plate(p, 'c-' + p.id, true)}</div>
  <div class="cs-body">${secs}${galAfter}</div>
  <footer class="cs-next"><span>Next</span><a href="#work/${next.id}" data-id="${next.id}">${esc(next.name)}${icon('right')}</a></footer>
</article>`;
}

function caseLayer() {
  return `<div class="case" id="case" hidden>
  <div class="case-sheet" id="case-sheet" role="dialog" aria-modal="true" aria-labelledby="cs-h-${projects[0].id}" tabindex="-1">
    <div class="case-bar"><a class="btn ghost sm" href="#work" id="case-back">${icon('close')}Close</a><span class="case-pos" id="case-pos" aria-hidden="true"></span></div>
    ${projects.map(caseStudy).join('')}
  </div>
</div>`;
}

/* ---------------- page ---------------- */
export function renderBody(now = new Date()) {
  const nowISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return `${head()}
<canvas id="terrain" aria-hidden="true"></canvas>
<canvas id="atlas" aria-hidden="true"></canvas>
${placesLayer()}
<main>
${hero()}
${work()}
${experienceSec(nowISO)}
${about()}
${contact()}
</main>
${footer()}
${caseLayer()}
<div class="peek" id="peek" aria-hidden="true"><div class="peek-in" id="peek-in"></div></div>
<div class="ret" id="ret" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="10"/><path d="M24 0v12M24 36v12M0 24h12M36 24h12"/><circle class="c" cx="24" cy="24" r="1.8"/></svg><span class="tag" id="ret-tag"></span></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

/* ---------------- map: place markers and the instrument readout (positioned by main.ts) ---------------- */
function placesLayer() {
  const items = Object.entries(PLACES)
    .map(
      ([id, p]) =>
        `<div class="place k-${p.kind}" data-place="${id}"><i></i><span><b>${esc(p.name)}</b><small>${esc(p.note ?? `${dms(p.lat, 'N', 'S')} ${dms(p.lon, 'E', 'W')}`)}</small></span></div>`,
    )
    .join('');
  return `<div class="places" id="places" aria-hidden="true">${items}</div>`;
}

function hud() {
  return `<div class="hud" id="hud" aria-hidden="true"><b id="hud-place">nevada</b><span id="hud-ll"></span><span class="hud-scale"><i id="hud-bar"></i><span id="hud-mi"></span></span></div>`;
}

/* ---------------- structured data (schema.org) for search results ---------------- */
export function structuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Narek Tonoyan',
    alternateName: 'Tony Tonoyan',
    jobTitle: person.role,
    email: `mailto:${person.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Las Vegas', addressRegion: 'NV', addressCountry: 'US' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: education.school },
    worksFor: { '@type': 'Organization', name: 'Gagamba UAS', url: 'https://www.gagamba.co' },
    sameAs: [person.github, person.linkedin],
    knowsAbout: skills.flatMap((g) => g.items),
  };
  // Escape "<" so the JSON can never close the script tag early.
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
