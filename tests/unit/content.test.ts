import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { person, projects, experience, skills, usedIn, traverse } from '../../src/content';

const pub = (p: string) => new URL(`../../public/${p}`, import.meta.url);

describe('projects', () => {
  it('have unique ids', () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('point at images and clips that exist', () => {
    for (const p of projects) {
      for (const im of [p.cover, ...p.gallery]) {
        expect(existsSync(pub(im.src)), im.src).toBe(true);
        expect(im.alt.length, `alt text for ${im.src}`).toBeGreaterThan(20);
      }
      if ('video' in p.cover) expect(existsSync(pub(p.cover.video)), p.cover.video).toBe(true);
    }
  });

  it('link only over https', () => {
    for (const l of projects.flatMap((p) => p.links)) expect(l.href).toMatch(/^https:\/\//);
  });

  it('keep the hero index short: three tags and three highlights each', () => {
    for (const p of projects) {
      expect(p.tags).toHaveLength(3);
      expect(p.highlights).toHaveLength(3);
      expect(p.short.length).toBeLessThan(110); // three lines at most in a laptop-width index row
    }
  });
});

describe('copy', () => {
  const all = JSON.stringify({ person, projects, experience, skills });
  it('uses commas and dashes, never middots or em dashes', () => {
    expect(all).not.toMatch(/·|—/);
  });
  it('never includes a phone number', () => {
    expect(all).not.toMatch(/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
  });
});

describe('resume', () => {
  it('ships with the site', () => {
    expect(existsSync(pub(person.resume))).toBe(true);
  });
});

describe('usedIn', () => {
  it('maps skills to the projects that use them', () => {
    expect(usedIn('Stripe')).toEqual(['ochar soap co.']);
    expect(usedIn('TypeScript')).toContain('Gagamba UAS');
    expect(usedIn('SQL')).toEqual(expect.arrayContaining(['ochar soap co.', 'ASA of UNLV']));
  });
});

describe('timeline', () => {
  it('only references real projects and well-formed months', () => {
    const ids = new Set(projects.map((p) => p.id));
    for (const r of traverse.rows) {
      expect(r.start).toMatch(/^\d{4}-\d{2}$/);
      expect(r.end).toMatch(/^(\d{4}-\d{2}|now)$/);
      if ('project' in r && r.project) expect(ids.has(r.project)).toBe(true);
    }
  });
});
