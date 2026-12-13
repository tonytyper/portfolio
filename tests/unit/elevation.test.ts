import { describe, expect, it } from 'vitest';
import { sampleGrid, edgeWeight, elevationAt, OCEAN_FLOOR, type Grid, type ElevationData } from '../../src/elevation';

/** A 4x4 grid over a 4°x4° box whose height is 100 m per degree of longitude east of lon0. */
function ramp(lon0: number, lat0: number, slope = 100): Grid {
  const w = 4,
    h = 4;
  const m = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m[j * w + i] = (i + 0.5) * slope;
  return { name: 't', file: 't.webp', w, h, lon0, lon1: lon0 + 4, lat0, lat1: lat0 - 4, img: {} as HTMLImageElement, m };
}

describe('sampleGrid', () => {
  const g = ramp(-118, 40);

  it('returns null outside the grid', () => {
    expect(sampleGrid(g, -119, 38)).toBeNull();
    expect(sampleGrid(g, -116, 41)).toBeNull();
  });

  it('interpolates linearly between cell centers', () => {
    expect(sampleGrid(g, -117.5, 38)).toBeCloseTo(50, 4);
    expect(sampleGrid(g, -116, 38)).toBeCloseTo(200, 4);
    expect(sampleGrid(g, -115.25, 38)).toBeCloseTo(275, 4);
  });
});

describe('edgeWeight', () => {
  const g = ramp(-118, 40);
  it('is 0 at the edge and 1 once far enough inside', () => {
    expect(edgeWeight(g, -118, 38, 0.5)).toBe(0);
    expect(edgeWeight(g, -117.75, 38, 0.5)).toBeCloseTo(0.5, 9);
    expect(edgeWeight(g, -116, 38, 0.5)).toBe(1);
  });
});

describe('elevationAt', () => {
  const detail = ramp(-118, 40, 1000);
  const wide = ramp(-120, 42, 10);
  wide.lon1 = -110;
  wide.lat1 = 30;
  const data: ElevationData = { offset: 11000, scale: 1, grids: [detail, wide] };

  it('prefers the detail grid well inside it', () => {
    expect(elevationAt(data, -116, 38)).toBeCloseTo(sampleGrid(detail, -116, 38)!, 4);
  });

  it('falls back to the wide grid outside the detail box', () => {
    expect(elevationAt(data, -112, 34)).toBeCloseTo(sampleGrid(wide, -112, 34)!, 4);
  });

  it('is deep ocean beyond every grid', () => {
    expect(elevationAt(data, -150, 0)).toBe(OCEAN_FLOOR);
  });
});
