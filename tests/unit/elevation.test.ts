import { describe, expect, it } from 'vitest';
import { sampleGrid, edgeWeight, elevationAt, fadeOf, OCEAN_FLOOR, type Grid, type GridName } from '../../src/elevation';

/** A w x h grid over a box whose height rises `slope` m per cell eastward. */
function ramp(name: GridName, lon0: number, lat0: number, deg: number, slope = 100, n = 8): Grid {
  const m = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) m[j * n + i] = (i + 0.5) * slope;
  return { name, file: `${name}.webp`, w: n, h: n, lon0, lon1: lon0 + deg, lat0, lat1: lat0 - deg, m };
}

describe('sampleGrid', () => {
  const g = ramp('detail', -118, 40, 8); // one cell per degree

  it('returns null outside the grid', () => {
    expect(sampleGrid(g, -119, 38)).toBeNull();
    expect(sampleGrid(g, -116, 41)).toBeNull();
  });

  it('reproduces a straight slope exactly away from the edges', () => {
    // cell centers sit at lon0 + 0.5, 1.5, ...; height = 100 m per degree east of lon0
    expect(sampleGrid(g, -116, 36)).toBeCloseTo(200, 3);
    expect(sampleGrid(g, -114.25, 36)).toBeCloseTo(375, 3);
    expect(sampleGrid(g, -113.5, 35)).toBeCloseTo(450, 3);
  });

  it('turns a sharp step into a smooth curve with no overshoot', () => {
    const s = ramp('detail', -118, 40, 8, 0);
    for (let j = 0; j < 8; j++) for (let i = 4; i < 8; i++) s.m[j * 8 + i] = 1000;
    let last = -1;
    for (let lon = -115.5; lon <= -112.5; lon += 0.1) {
      const v = sampleGrid(s, lon, 36)!;
      expect(v).toBeGreaterThanOrEqual(last - 1e-6); // never dips
      expect(v).toBeGreaterThanOrEqual(-1e-6);
      expect(v).toBeLessThanOrEqual(1000 + 1e-6); // never rings past the step
      last = v;
    }
  });
});

describe('edgeWeight', () => {
  const g = ramp('detail', -118, 40, 4);
  it('is 0 at the edge and 1 once far enough inside', () => {
    expect(edgeWeight(g, -118, 38, 0.5)).toBe(0);
    expect(edgeWeight(g, -117.75, 38, 0.5)).toBeCloseTo(0.5, 9);
    expect(edgeWeight(g, -116, 38, 0.5)).toBe(1);
  });
});

describe('elevationAt', () => {
  const wide = ramp('wide', -130, 50, 20, 10);
  const detail = ramp('detail', -124, 44, 8, 1000);
  const metro = ramp('metro', -121, 41, 2, 5);
  const data = { grids: [metro, detail, wide] };

  it('uses the finest grid well inside it', () => {
    expect(elevationAt(data, -120, 40)).toBeCloseTo(sampleGrid(metro, -120, 40)!, 3);
    expect(elevationAt(data, -117, 37)).toBeCloseTo(sampleGrid(detail, -117, 37)!, 3);
  });

  it('falls back to the wide grid outside the finer boxes', () => {
    expect(elevationAt(data, -112, 34)).toBeCloseTo(sampleGrid(wide, -112, 34)!, 3);
  });

  it('blends into the coarser grid across the fade band', () => {
    const lon = -121 + fadeOf(metro) / 2;
    const v = elevationAt(data, lon, 40)!;
    const a = sampleGrid(detail, lon, 40)!,
      b = sampleGrid(metro, lon, 40)!;
    expect(v).toBeCloseTo((a + b) / 2, 3);
  });

  it('is deep ocean beyond every grid', () => {
    expect(elevationAt(data, -150, 0)).toBe(OCEAN_FLOOR);
  });
});
