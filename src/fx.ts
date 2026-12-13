// Text motion. Every effect starts from the real text already in the HTML, so nothing is
// hidden if JavaScript or motion is off. The font is monospaced, so scrambling never shifts layout.

const GLYPHS = 'abcdefghjkmnpqrstuvwxyz0123456789#%&*+=<>/';
const rnd = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

/** Scramble each text node of `el`, then resolve it left to right. */
export function decode(el: Element, opts: { duration?: number; delay?: number } = {}) {
  const dur = opts.duration ?? 1150;
  const delay = opts.delay ?? 0;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: { n: Text; t: string }[] = [];
  while (walker.nextNode()) {
    const n = walker.currentNode as Text;
    if (n.data.trim()) nodes.push({ n, t: n.data });
  }
  const total = nodes.reduce((a, x) => a + x.t.length, 0);
  const scramble = (keep: number) => {
    let i = 0;
    for (const x of nodes) {
      let s = '';
      for (const ch of x.t) {
        s += i < keep || ch === ' ' || ch === '(' || ch === ')' ? ch : rnd();
        i++;
      }
      x.n.data = s;
    }
  };
  scramble(0);
  const t0 = performance.now() + delay;
  let lastStep = 0;
  return new Promise<void>((done) => {
    const tick = (now: number) => {
      const p = Math.max(0, (now - t0) / dur);
      if (now - lastStep > 60 || p >= 1) {
        lastStep = now;
        // gentle ease so each letter has time to read as it lands
        const e = 1 - Math.pow(1 - Math.min(1, p), 1.6);
        scramble(Math.floor(e * total));
      }
      if (p < 1) requestAnimationFrame(tick);
      else {
        nodes.forEach((x) => (x.n.data = x.t));
        done();
      }
    };
    requestAnimationFrame(tick);
  });
}

/** Type the element's text out one character at a time. */
export function typeOut(el: HTMLElement, opts: { delay?: number; cps?: number } = {}) {
  const text = el.textContent ?? '';
  const cps = opts.cps ?? 34;
  el.textContent = '';
  const t0 = performance.now() + (opts.delay ?? 0);
  return new Promise<void>((done) => {
    const tick = (now: number) => {
      const n = Math.max(0, Math.floor(((now - t0) / 1000) * cps));
      el.textContent = text.slice(0, n);
      if (n < text.length) requestAnimationFrame(tick);
      else done();
    };
    requestAnimationFrame(tick);
  });
}

/** Decode [data-decode] headings once, when they scroll into view. */
export function decodeOnView(root: ParentNode = document) {
  const els = [...root.querySelectorAll('[data-decode]')].filter((e) => !(e as HTMLElement).dataset.done);
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const el = en.target as HTMLElement;
        io.unobserve(el);
        el.dataset.done = '1';
        decode(el, { duration: 1150 });
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  els.forEach((e) => io.observe(e));
}

/** Add .in to [data-rise] blocks as they enter, for a staggered rise. */
export function riseOnView() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  document.querySelectorAll('[data-rise]').forEach((e) => io.observe(e));
}
