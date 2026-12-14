// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from 'vitest';
import { renderBody, structuredData } from '../../src/render';
import { projects, person } from '../../src/content';

let doc: Document;
beforeAll(() => {
  doc = new DOMParser().parseFromString(`<!doctype html><body>${renderBody(new Date('2026-12-12'))}</body>`, 'text/html');
});

describe('prerendered page', () => {
  it('has exactly one h1, with the full name for screen readers', () => {
    const h1 = doc.querySelectorAll('h1');
    expect(h1).toHaveLength(1);
    expect(h1[0].getAttribute('aria-label')).toBe(person.full);
  });

  it('has unique ids', () => {
    const ids = [...doc.querySelectorAll('[id]')].map((e) => e.id);
    expect(ids.length - new Set(ids).size).toBe(0);
  });

  it('resolves every aria-labelledby and in-page link', () => {
    for (const el of doc.querySelectorAll('[aria-labelledby]'))
      for (const id of el.getAttribute('aria-labelledby')!.split(' ')) expect(doc.getElementById(id), id).not.toBeNull();
    for (const a of doc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
      const h = a.getAttribute('href')!;
      if (h === '#') continue;
      const m = h.match(/^#work\/(.+)$/);
      if (m)
        expect(
          projects.some((p) => p.id === m[1]),
          h,
        ).toBe(true);
      else expect(doc.getElementById(h.slice(1)), h).not.toBeNull();
    }
  });

  it('opens external links safely', () => {
    for (const a of doc.querySelectorAll('a[target="_blank"]')) expect(a.getAttribute('rel')).toContain('noopener');
  });

  it('gives every content image alt text', () => {
    for (const img of doc.querySelectorAll('img')) {
      if (img.getAttribute('aria-hidden') === 'true') continue;
      expect(img.getAttribute('alt')?.length, img.getAttribute('src')!).toBeGreaterThan(10);
    }
  });

  it('writes a case study for every project', () => {
    for (const p of projects) expect(doc.getElementById(`cs-${p.id}`)).not.toBeNull();
  });

  it('keeps buttons and links named', () => {
    for (const el of doc.querySelectorAll('a, button')) {
      if (el.closest('[aria-hidden="true"]')) continue;
      const name = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim();
      expect(name.length, el.outerHTML.slice(0, 80)).toBeGreaterThan(0);
    }
  });
});

describe('structured data', () => {
  const json = structuredData().replace(/^<script[^>]*>|<\/script>$/g, '');
  const graph: Record<string, unknown>[] = JSON.parse(json)['@graph'];
  const of = (type: string) => graph.find((n) => n['@type'] === type) as Record<string, unknown>;

  it('is valid JSON-LD describing a Person with profile links', () => {
    expect(of('Person').sameAs).toEqual(expect.arrayContaining([person.github, person.linkedin]));
  });

  it('names the site and the person as Tony Tonoyan for name searches', () => {
    expect(of('WebSite').name).toBe('Tony Tonoyan');
    expect(of('Person').alternateName).toContain('Tony Tonoyan');
  });
});
