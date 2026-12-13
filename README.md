# Narek (Tony) Tonoyan, portfolio

Personal site with my projects, experience, resume and contact. The hero is a live topographic map of Nevada drawn in WebGL2 from real elevation data, with my projects placed on it as survey points. Everything else is plain HTML rendered at build time.

## Requirements

- Node 20 or newer (CI uses 20). npm comes with it.
- A browser with WebGL2 for the map. Without it, the page still works and shows a static contour background.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173, with hot reload
npm run build      # type-check, then build to dist/
npm run preview    # serve dist/ on http://localhost:4173
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server. |
| `npm run build` | `tsc --noEmit`, then `vite build` to `dist/`. |
| `npm run preview` | Serves the production build on port 4173. |
| `npm run typecheck` | TypeScript in strict mode over `src/`, `tests/` and the configs. |
| `npm run lint` | ESLint (typescript-eslint recommended, Prettier-compatible). |
| `npm run format` / `format:check` | Prettier write / verify. |
| `npm test` | Vitest unit tests. |
| `npm run test:e2e` | Playwright against the production build, desktop (1440×900) and mobile (Pixel 7). |
| `npm run check` | typecheck, lint, format check and unit tests in one go. |
| `npm run geo:elevation` | Rebuilds the elevation grids in `public/data/` (downloads terrain tiles). |
| `npm run geo:borders` | Rebuilds the border data in `public/data/atlas.json`. |

On Windows without a downloaded Chromium, use the installed Edge: `PW_CHANNEL=msedge npm run test:e2e` (PowerShell: `$env:PW_CHANNEL='msedge'; npm run test:e2e`). Playwright reuses a server already running on port 4173, so run `npm run build` first if one is up.

## Project layout

```
index.html                     page shell: meta tags, the inline motion flag, <!--app--> and <!--ld--> slots
vite.config.ts                 prerender plugin: fills the slots from src/render.ts at build time
src/
  content.ts                   every piece of copy, link, project, role and skill
  render.ts                    HTML templates for the page, case studies, diagram and schema.org data
  main.ts                      all interaction: layout, map dots, preview card, timeline, case-study router
  terrain.ts                   WebGL2 setup and the redraw-on-change frame loop
  shaders/terrain.frag.glsl    the map: elevation decode, contours, hillshade, coastline, cursor and pings
  elevation.ts                 loads the elevation grids for the GPU and for the cursor readout
  atlas.ts                     state, country and coast borders on a fixed 2D canvas
  nevada.ts                    equirectangular projection shared by all of the above
  fx.ts                        decode, type-out and reveal-on-scroll text effects
  style.css                    all styles; design tokens live in :root
scripts/geo/
  elevation.mjs                terrain tiles -> public/data/elev-*.webp + elev.json
  borders.mjs                  Natural Earth -> public/data/atlas.json
public/
  data/                        prebuilt map data (committed)
  img/                         project screenshots and portrait (WebP)
  Narek-Tonoyan-Resume.pdf, og.png, favicon.svg, robots.txt
tests/
  unit/                        Vitest: projection, elevation sampling, content rules, rendered HTML
  e2e/                         Playwright: load, case studies, map dots, readout, mobile menu, reduced motion
.github/workflows/ci.yml       CI: check -> e2e and Lighthouse
lighthouserc.json              Lighthouse CI budgets
```

To change what the site says, edit `src/content.ts`. The unit tests check that every image it references exists, links use https, each project has three tags and three highlights, and copy contains no middots, em dashes or phone numbers.

## How the map works

1. **Projection.** `nevada.ts` maps lon/lat to page pixels with an equirectangular projection. Longitude is scaled by cos 38.5° so Nevada keeps its shape. The hero layout picks the scale (Nevada about 94% of the open band's height) and puts Las Vegas (36.17° N, 115.14° W) in the band between the intro and the project index. The map lives in page coordinates, so it scrolls with the page.
2. **Elevation.** `scripts/geo/elevation.mjs` downloads [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen terrarium encoding: SRTM, GMTED, NED and ETOPO1, ocean depth included). It stitches them, resamples the Web Mercator mosaic onto a lat/lon grid, applies a small Gaussian blur, and packs each height as `R * 256 + G = meters + 11000` in a lossless WebP:
   - `elev-detail.webp`: lon −125 to −109, lat 31 to 45, 40 px/degree, 640×560, from zoom-7 tiles, blur σ 1.6
   - `elev-wide.webp`: lon −150 to −70, lat −36 to 56, 8 px/degree, 640×736, from zoom-5 tiles, blur σ 0.9

   Tiles are cached in `node_modules/.cache/terrain-tiles`. Don't pass `effort` or `quality` to sharp's PNG encoder: either one silently switches on palette quantization and scrambles the packed heights.
3. **Shader.** For each pixel, `terrain.frag.glsl` converts the page position to lon/lat and samples the detail grid near Nevada, blended over 0.6° into the wide grid (bilinear, with manual `texelFetch`, since packed values can't use hardware filtering). Outside both grids it uses −4500 m. Then it draws:
   - a hypsometric tint and hillshade;
   - contours every 250 m on land (heavier every 1000 m) and every 750 m under water, faded where they would crowd into a smear;
   - a coastline at 0 m;
   - the cursor summit (+1100 m) and click pings.

   Text areas get masks so lines fade behind copy. The frame loop only redraws when something changes, and the backing resolution is capped at 1.25×.
4. **Borders.** `scripts/geo/borders.mjs` takes Natural Earth data from `us-atlas` (states, 1:10m) and `world-atlas` (countries and land, 1:50m). It meshes interior borders, clips them to lon −160 to −60 and lat −40 to 62, simplifies them with Douglas–Peucker (0.025°), and stores integer hundredths of a degree (about 80 KB). `atlas.ts` builds `Path2D`s once per layout and redraws on scroll with a single translate.
5. **Readout.** `elevation.ts` decodes the same WebPs on the CPU, so the coordinates and feet under the cursor (and on each map dot) are real ground elevation.

## Testing and CI

- **Unit (Vitest, 29 tests):** projection round-trips and scale, DMS formatting, bilinear elevation sampling and grid blending, content rules, and the prerendered HTML. That last group checks: one h1, unique ids, every `aria-labelledby` and in-page link resolves, external links use `rel="noopener"`, images have alt text, every project has a case study, every control has a name, and valid JSON-LD.
- **End-to-end (Playwright):** loads without console errors; a project opens as a case study and Esc closes it; case studies link to each other; clicking a map dot pins the highlight and preview, and a second click opens the write-up; the readout shows real elevation; the mobile menu works; reduced motion shows everything immediately.
- **CI (`.github/workflows/ci.yml`):** on every push to `main` and every PR: `check` (typecheck, lint, format, unit), then `e2e` (Playwright on Chromium, traces uploaded on failure) and `lighthouse` (Lighthouse CI on `dist/`, three runs). Budgets: accessibility ≥ 0.95, best practices ≥ 0.9 and SEO ≥ 0.95 fail the build; performance below 0.85 warns. Reports are uploaded as a workflow artifact, not published.

## Design

Dark warm palette: background `#140a07`, ink `#f5e8da`, accent `#f08a4b`, red `#c4462f`, ochre `#d9a35c`. Type is [Tektur](https://fonts.google.com/specimen/Tektur) (headings, set lowercase) and [Kode Mono](https://fonts.google.com/specimen/Kode+Mono) (text), both SIL Open Font License and self-hosted through Fontsource. Full tokens are in `src/style.css` `:root`; design intent and history are in `PRODUCT.md`.

Accessibility: WCAG AA contrast, a skip link, full keyboard use, and named controls. The case-study dialog makes the page behind it inert and returns focus on close. `prefers-reduced-motion` turns off text and reveal animation. Touch devices get every interaction without hover.

## Deploy

It's a static site, so any static host works.

- **Vercel:** import the repo. The framework preset is Vite, the build command is `npm run build`, and the output directory is `dist`.
- **GitHub Pages:** build, then publish `dist/`. Asset paths are relative (`base: './'`), so it works from a project subpath too.

After deploying, change `og:image` in `index.html` to the full URL (for example `https://your-domain/og.png`) so link previews show the image.

## Credits

Elevation: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) on the AWS Registry of Open Data. Borders: [Natural Earth](https://www.naturalearthdata.com/) (public domain) via [us-atlas](https://github.com/topojson/us-atlas) and [world-atlas](https://github.com/topojson/world-atlas).
