import { expect, test, type Page } from '@playwright/test';

const errors = (page: Page) => {
  const list: string[] = [];
  page.on('pageerror', (e) => list.push(e.message));
  page.on('console', (m) => m.type() === 'error' && list.push(m.text()));
  return list;
};

test('loads cleanly with the name, projects and contact', async ({ page }) => {
  const errs = errors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Narek (Tony) Tonoyan' })).toBeVisible();
  await expect(page.locator('#index .row')).toHaveCount(5);
  await expect(page.locator('a.mail')).toHaveAttribute('href', /^mailto:/);
  await page.waitForTimeout(1500);
  expect(errs).toEqual([]);
});

test('a project opens as a case study and Escape closes it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#index .row[data-id="ochar"]').click();
  await expect(page).toHaveURL(/#work\/ochar$/);
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#cs-ochar')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#case')).toBeHidden();
});

test('a case study reopened while the last one is still closing stays open', async ({ page }) => {
  await page.goto('/#work/gagamba');
  await expect(page.locator('#cs-gagamba')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.evaluate(() => (location.hash = '#work/asa'));
  await expect(page.locator('#cs-asa')).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.locator('#case')).toBeVisible();
  await expect(page.locator('#cs-asa')).toBeVisible();
});

test('case studies link to each other and back', async ({ page }) => {
  await page.goto('/#work/gagamba');
  await expect(page.locator('#cs-gagamba')).toBeVisible();
  await page.locator('#cs-gagamba .cs-next a').click();
  await expect(page).toHaveURL(/#work\/defects$/);
  await expect(page.locator('#cs-defects')).toBeVisible();
  await page.locator('#case-back').click();
  await expect(page.locator('#case')).toBeHidden();
});

test.describe('desktop only', () => {
  test.skip(({ isMobile }) => isMobile, 'the map dots and readout need a mouse');

  test('clicking a map dot does what hovering its project does', async ({ page }) => {
    await page.goto('/');
    const dot = page.locator('.station[data-id="asa"] .pin');
    await expect(dot).toBeVisible({ timeout: 8000 });
    await dot.click();
    await page.mouse.move(5, 500); // move away: the state should stay pinned
    await expect(page.locator('#index .row[data-id="asa"]')).toHaveClass(/\bon\b/);
    await expect(page.locator('#peek')).toHaveClass(/\bon\b/);
    await dot.click(); // second click opens the write-up
    await expect(page).toHaveURL(/#work\/asa$/);
  });

  test('clicking a map dot’s name opens the write-up in one click', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 }); // compact: the name shows above the dot on hover
    await page.goto('/');
    const pin = page.locator('.station[data-id="ochar"] .pin');
    const name = page.locator('.station[data-id="ochar"] .lb');
    await expect(pin).toBeVisible({ timeout: 8000 });
    await pin.hover();
    await expect(name).toHaveCSS('opacity', '1');
    // move up from the dot onto the name the way a hand would, then click it
    const p = (await pin.boundingBox())!;
    const n = (await name.boundingBox())!;
    await page.mouse.move(n.x + n.width / 2, n.y + n.height / 2, { steps: 12 });
    await page.mouse.down();
    await page.mouse.up();
    expect(p.y).toBeGreaterThan(n.y);
    await expect(page).toHaveURL(/#work\/ochar$/);
  });

  for (const [width, height] of [
    [1366, 768],
    [1280, 720],
  ]) {
    test(`all map dots show on a ${width}x${height} laptop screen`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      const dots = page.locator('.station');
      await expect(dots).toHaveCount(5);
      for (const dot of await dots.all()) await expect(dot).toBeVisible({ timeout: 8000 });
      const dot = page.locator('.station[data-id="ochar"]');
      await dot.hover();
      await expect(dot.locator('.lb')).toHaveCSS('opacity', '1');
      await expect(page.locator('#index .row[data-id="ochar"]')).toHaveClass(/\bon\b/);
    });
  }

  test('the readout reports real elevation under the cursor', async ({ page }) => {
    await page.goto('/');
    const dot = page.locator('.station').first();
    await expect(dot).toBeVisible({ timeout: 8000 });
    const box = (await dot.boundingBox())!;
    await page.mouse.move(box.x - 60, box.y + 40);
    await expect(page.locator('#elev')).toHaveText(/^-?[\d,]+$/);
    await expect(page.locator('#ret-tag')).toHaveText(/ft$/, { timeout: 8000 });
  });

  test('the map flies down to Las Vegas as the page scrolls, with real ground under the cursor', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.station').first()).toBeVisible({ timeout: 8000 });
    await page.locator('#about').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 200);
    await expect(page.locator('#hud-place')).toHaveText('unlv');
    // the campus is on screen (its marker hides while it sits under the section's text)
    const unlv = page.locator('[data-place="unlv"]');
    await expect
      .poll(async () =>
        unlv.evaluate((el) => {
          const m = /translate3d\(([-\d.]+)px, ([-\d.]+)px/.exec(el.style.transform);
          return !!m && +m[1] > 0 && +m[1] < innerWidth && +m[2] > 0 && +m[2] < innerHeight;
        }),
      )
      .toBe(true);
    // the left margin is open map: the ground there is the west side of the Las Vegas Valley,
    // rising toward the foothills
    await page.mouse.move(40, 500);
    await expect(page.locator('#ret-tag')).toHaveText(/ft$/, { timeout: 8000 });
    const ft = Number((await page.locator('#ret-tag').textContent())!.replace(/[^\d]/g, ''));
    expect(ft).toBeGreaterThan(1500);
    expect(ft).toBeLessThan(5000); // valley floor and foothills, well below the Spring Mountains
  });
});

test.describe('mobile only', () => {
  test.skip(({ isMobile }) => !isMobile, 'menu is collapsed only on small screens');

  test('the menu opens and jumps to a section', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('link', { name: 'contact' }).click();
    await expect(page.locator('#contact')).toBeInViewport();
  });
});

test('reduced motion shows everything at once', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', baseURL });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('.lede')).toHaveCSS('opacity', '1');
  await expect(page.locator('#role')).toHaveText('Full-stack & AI engineer in Las Vegas, NV');
  // the project clip doesn't play by itself: it waits, with controls
  const clip = page.locator('#work video.plate-vid');
  await expect(clip).toHaveJSProperty('controls', true);
  await expect(clip).toHaveJSProperty('paused', true);
  await ctx.close();
});
