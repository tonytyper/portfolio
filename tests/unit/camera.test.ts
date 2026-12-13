import { describe, expect, it } from 'vitest';
import { between, cameraAt, ease, interval, scaleBar, view, zoomAbout, type Stop } from '../../src/camera';

const close = (a: number, b: number, d = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(d);

describe('view', () => {
  it('puts the place at the focus point with the asked height', () => {
    const v = view(-115.14, 36.17, 700, 450, 2, 900);
    close(v.x(-115.14), 700);
    close(v.y(36.17), 450);
    close(v.y(35.17) - v.y(36.17), 450);
  });
});

describe('between', () => {
  const a = view(-117, 39, 720, 450, 7, 900);
  const b = view(-115.6, 36.25, 900, 500, 1, 900);

  it('starts at a and ends at b', () => {
    for (const [p, q] of [
      [between(a, b, 0), a],
      [between(a, b, 1), b],
    ]) {
      close(p.ox, q.ox, 1e-6);
      close(p.oy, q.oy, 1e-6);
      close(p.ky, q.ky, 1e-9);
    }
  });

  it('zooms at a steady rate (scale is geometric in t)', () => {
    close(between(a, b, 0.5).ky, Math.sqrt(a.ky * b.ky), 1e-6);
  });

  it('keeps one screen point fixed on the ground the whole way', () => {
    // the fixed point of the similarity from a to b
    const r = b.ky / a.ky;
    const px = (b.ox - r * a.ox) / (1 - r);
    const py = (b.oy - r * a.oy) / (1 - r);
    const lon = a.lon(px),
      lat = a.lat(py);
    for (const t of [0.2, 0.5, 0.8]) {
      const p = between(a, b, t);
      close(p.x(lon), px, 1e-6);
      close(p.y(lat), py, 1e-6);
    }
  });

  it('slides when the zoom does not change', () => {
    const c = view(-114, 36, 720, 450, 7, 900);
    const m = between(a, c, 0.5);
    close(m.ky, a.ky);
    close(m.ox, (a.ox + c.ox) / 2);
  });
});

describe('cameraAt', () => {
  const A = view(-117, 39, 720, 450, 7, 900),
    B = view(-115, 36, 720, 450, 1, 900);
  const stops: Stop[] = [
    { y: 100, name: 'a', cam: (s) => Object.assign(view(-117, 39, 720, 450, 7, 900), { oy: A.oy - s }) },
    { y: 1100, name: 'b', cam: () => B },
  ];

  it('scrolls the first view with the page until its stop', () => {
    close(cameraAt(stops, 0).cam.oy, A.oy);
    close(cameraAt(stops, 60).cam.oy, A.oy - 60);
  });

  it('arrives at each stop and names the nearer one', () => {
    close(cameraAt(stops, 1100).cam.ky, B.ky);
    expect(cameraAt(stops, 400).name).toBe('a');
    expect(cameraAt(stops, 800).name).toBe('b');
  });

  it('cuts instead of flying when motion is reduced', () => {
    close(cameraAt(stops, 500, true).cam.ky, A.ky);
    close(cameraAt(stops, 700, true).cam.ky, B.ky);
  });
});

describe('interval', () => {
  it('is about 200 m over all of Nevada and finer as the camera drops', () => {
    const a = interval(100),
      b = interval(1000),
      c = interval(5000);
    expect(a.fine).toBeGreaterThanOrEqual(100);
    expect(a.fine).toBeLessThanOrEqual(200);
    expect(b.fine).toBeLessThan(a.fine);
    expect(c.fine).toBeLessThan(b.fine);
  });

  it('changes continuously, so lines fade rather than pop', () => {
    let prev = interval(100);
    for (let ky = 101; ky < 6000; ky *= 1.01) {
      const cur = interval(ky);
      const was = prev.fine * Math.pow(2, prev.frac),
        now = cur.fine * Math.pow(2, cur.frac);
      expect(Math.abs(Math.log(now / was))).toBeLessThan(0.02);
      prev = cur;
    }
  });
});

describe('scaleBar', () => {
  it('picks a round distance near the asked length', () => {
    const s = scaleBar(100, 110);
    expect([50, 100]).toContain(s.mi);
    expect(s.px).toBeGreaterThan(60);
    expect(s.px).toBeLessThan(200);
  });
});

describe('zoomAbout and ease', () => {
  it('keeps the zoom center fixed', () => {
    const a = view(-115, 36, 700, 450, 1, 900);
    const z = zoomAbout(a, 300, 200, 2);
    close(z.x(a.lon(300)), 300, 1e-6);
    close(z.y(a.lat(200)), 200, 1e-6);
    close(z.ky, a.ky * 2);
  });
  it('eases from 0 to 1 with flat ends', () => {
    close(ease(0), 0);
    close(ease(1), 1);
    close(ease(0.5), 0.5);
    expect(ease(0.02)).toBeLessThan(0.001);
  });
});
