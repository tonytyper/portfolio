import { describe, expect, it } from 'vitest';
import { Projection, LAS_VEGAS, dms } from '../../src/nevada';

describe('Projection', () => {
  const p = new Projection();
  p.fit(700, 800, 650);

  it('puts Las Vegas exactly where it was asked to', () => {
    expect(p.x(LAS_VEGAS[0])).toBeCloseTo(800, 6);
    expect(p.y(LAS_VEGAS[1])).toBeCloseTo(650, 6);
  });

  it('makes Nevada (7 degrees of latitude) the requested height', () => {
    expect(p.y(35) - p.y(42)).toBeCloseTo(700, 6);
  });

  it('shrinks longitude by cos(38.5°) so the state keeps its shape', () => {
    expect(p.kx / p.ky).toBeCloseTo(Math.cos((38.5 * Math.PI) / 180), 9);
  });

  it('inverts cleanly', () => {
    for (const [lon, lat] of [
      [-120, 42],
      [-114.04, 36.19],
      [-100.5, 10.25],
    ]) {
      expect(p.lon(p.x(lon))).toBeCloseTo(lon, 9);
      expect(p.lat(p.y(lat))).toBeCloseTo(lat, 9);
    }
  });
});

describe('dms', () => {
  it('formats degrees and minutes', () => {
    expect(dms(36.17, 'N', 'S')).toBe('36°10′N');
    expect(dms(-115.14, 'E', 'W')).toBe('115°08′W');
  });
  it('formats seconds and carries rounding into the minute', () => {
    expect(dms(36.1699, 'N', 'S', true)).toBe('36°10′12″N');
    expect(dms(-0.99999, 'E', 'W', true)).toBe('1°00′00″W');
  });
});
