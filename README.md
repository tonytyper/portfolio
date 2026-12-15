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

On Windows without a downloaded Chromium, use the installed Edge: `PW_CHANNEL=msedge npm run test:e2e` (PowerShell: `$env:PW_CHANNEL='msedge'; npm run test:e2e`). Playwright reuses a server already running on port 4173, so run `npm run build` first if one is up, or pick another port with `PW_PORT=4317`.

## Project layout

```
index.html                     page shell: meta tags, the inline motion flag, <!--app--> and <!--ld--> slots
vite.config.ts                 prerender plugin: fills the slots from src/render.ts at build time
src/
  content.ts                   every piece of copy, link, project, role and skill
  render.ts                    HTML templates for the page, case studies, project clips and schema.org data
  main.ts                      all interaction: layout, the flight, map dots, places, readouts, case-study router
  camera.ts                    the camera: stops, the zoom-about-a-point flight, contour interval, scale bar, places
  terrain.ts                   WebGL2 setup and the redraw-on-change frame loop
  shaders/terrain.frag.glsl    the map: generalised B-spline elevation, contours, coastline, cursor light, pings
  elevation.ts                 loads the elevation grids for the GPU and samples them for the readouts
  atlas.ts                     state, country and coast borders on a fixed 2D canvas, drawn through the camera
  nevada.ts                    equirectangular projection shared by all of the above
  fx.ts                        decode, type-out and reveal-on-scroll text effects
  style.css                    all styles; design tokens live in :root
scripts/geo/
  elevation.mjs                terrain tiles -> public/data/elev-*.webp + elev.json
  borders.mjs                  Natural Earth -> public/data/atlas.json
public/
  data/                        prebuilt map data (committed)
  img/                         project screenshots, clip posters and portrait (WebP)
  video/                       project clips (H.264 MP4, muted; played only while on screen)
  Narek-Tonoyan-Resume.pdf, og.png, favicon.svg (16×16 pixel-art cat, drawn for this site), favicon.ico, favicon-48.png, apple-touch-icon.png, robots.txt, sitemap.xml
tests/
  unit/                        Vitest: projection, camera flight, elevation sampling, content rules, rendered HTML
  e2e/                         Playwright: load, case studies, map dots, flight and readout, mobile menu, reduced motion
.github/workflows/ci.yml       CI: check -> e2e and Lighthouse
lighthouserc.json              Lighthouse CI budgets
```

To change what the site says, edit `src/content.ts`. The unit tests check that every image it references exists, links use https, each project has three tags and three highlights, and copy contains no middots, em dashes or phone numbers.

## How the map works

The map is one camera over real terrain. In the hero it shows all of Nevada. As the page scrolls, it flies down section by section into the Las Vegas area, then pulls back out to the whole continent at the end.

| Section | Camera on | View height | Contours |
| --- | --- | --- | --- |
| hero | Nevada, fitted between the intro and the project list | 7.4° | 200 m |
| work | the Spring Mountains (Charleston Peak, 11,916 ft) | 1.1° | 100 m |
| experience | Red Rock Canyon | 0.36° | 50 m |
| about | the UNLV campus | 0.11° | 25 m |
| contact | North America, Las Vegas at the focus | 30° | 400–800 m |

1. **Projection.** `nevada.ts` maps lon/lat to pixels with an equirectangular projection. Longitude is scaled by cos 38.5° so Nevada keeps its shape. A camera is just a projection in screen pixels: an offset and a scale.
2. **Flight.** `camera.ts` turns each stop into a camera. The hero stop scrolls with the page, so the station dots and degree ticks stay on the map; the others hold still. Each stop is reached as its section settles near the top of the screen. Between two stops the camera follows the single similarity transform that takes one view to the other: a steady zoom about the one screen point both views share, so a flight reads as diving toward the next place (or rising away from it). With reduced motion it cuts between stops instead. In an open case study, reading down the write-up zooms the map slowly in behind the sheet.
3. **Elevation.** `scripts/geo/elevation.mjs` downloads [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen terrarium encoding: SRTM, GMTED, NED and ETOPO1, ocean depth included). It stitches them, resamples the Web Mercator mosaic onto a lat/lon grid, applies a small Gaussian blur, and packs each height as `R * 256 + G = (meters + offset) * scale` in a lossless WebP:
   - `elev-metro.webp`: lon −116 to −114.4, lat 35.75 to 36.65, 600 px/degree (~185 m), 960×540, zoom-11 tiles, blur σ 1.2, 1/8 m steps
   - `elev-detail.webp`: lon −125 to −109, lat 31 to 45, 40 px/degree, 640×560, zoom-7 tiles, blur σ 1.6, 1/4 m steps
   - `elev-wide.webp`: lon −150 to −70, lat −36 to 56, 8 px/degree, 640×736, zoom-5 tiles, blur σ 0.9, 1 m steps

   Tiles are cached in `node_modules/.cache/terrain-tiles`. Don't pass `effort` or `quality` to sharp's PNG encoder: either one silently switches on palette quantization and scrambles the packed heights. The page loads the detail and wide grids first and the metro grid after them.
4. **Shader.** For each pixel, `terrain.frag.glsl` turns the screen position into lon/lat through the camera and samples the finest grid that covers it, blended into the next coarser one near its edges. Each grid only counts once its cells are at least about a pixel across, so a fine grid never aliases into speckle when the camera is far out.
   - **Generalised to the zoom.** Real terrain at these scales is full of small bumps, and drawing every one is what makes a topo map look busy. Each grid is uploaded with a pyramid of smoothed half-size levels (`pyramid()` in `elevation.ts`, a [1 3 3 1] / 8 filter per level). The shader reads the level whose cells are about 14 screen px across, blended with the next level so nothing jumps while zooming. Only shapes bigger than about 35 px survive, at every zoom: the same thing cartographers do when they derive a small-scale map.
   - **Smooth samples.** Heights are 32-bit float textures read with `texelFetch`. Every sample is a cubic B-spline over the 4×4 cells around the point, so contours are clean curves. Hardware filtering is not used: its low-precision weights show up as stair steps.
   - **Calm lines.** The contour interval comes from the zoom: 12.5, 25, 50, 100, 200, 400 m and so on, kept coarse enough that lines stay well apart, three times that under water. Lines that drop out at the next interval fade instead of popping, and on cliffs a class of lines steps out quickly where it would sit closer than about 5 px. Every line is the same width (1.1 css px, measured against the true gradient length so lines don't thin out on diagonals), a single colour at about 20% opacity; index lines (every 8th) are only a step more opaque. The coastline is slightly stronger still. The ground under them is almost flat: land a shade warmer than sea, with no hillshade.
   - **Cursor and clicks.** The cursor brightens the lines near it a little, and clicks pass a ring of light along them. Neither moves the terrain.

   Up to 8 visible text blocks are masked on every scroll, so lines fade and darken behind copy. The frame loop only redraws when something changes, and the backing resolution is capped at 1.25×.
5. **Borders.** Faint context only (7–11% alpha, Nevada 30%). `scripts/geo/borders.mjs` takes Natural Earth data from `us-atlas` (states, 1:10m) and `world-atlas` (countries and land, 1:50m). It meshes interior borders, clips them to lon −160 to −60 and lat −40 to 62, simplifies them with Douglas–Peucker (0.025°), and stores integer hundredths of a degree (about 80 KB). `atlas.ts` builds `Path2D`s once in degree space and draws each frame through the camera as one transform.
6. **Places and readouts.** Las Vegas is always marked. Charleston Peak, Red Rock Canyon and UNLV each appear only around their own stop, so the map never carries more than a label or two. A label goes on whichever side of its marker is clear of text, fades to a faint marker when neither side is, and hides when the marker is under a card. `elevation.ts` decodes the same WebPs on the CPU, so the feet under the cursor and on each map dot are real, ungeneralised ground elevation. Once the hero scrolls away, the header shows the current place (its name resolves like a reading when it changes), coordinates and a scale bar.

## Testing and CI

- **Unit (Vitest, 44 tests):** projection round-trips and scale, DMS formatting; the camera (views land where asked, flights start and end on their stops, zoom at a steady rate and keep one ground point fixed, reduced motion cuts, contour intervals change smoothly, scale bars round); B-spline elevation sampling (straight slopes exact, steps never overshoot), grid blending and fallback; content rules; and the prerendered HTML. That last group checks: one h1, unique ids, every `aria-labelledby` and in-page link resolves, external links use `rel="noopener"`, images have alt text, every project has a case study, every control has a name, and valid JSON-LD.
- **End-to-end (Playwright):** loads without console errors; a project opens as a case study and Esc closes it; case studies link to each other; clicking a map dot pins the highlight and preview, and a second click opens the write-up; all five dots show on 1366×768 and 1280×720 laptop screens; the readout shows real elevation; scrolling to about flies the camera to UNLV, where the header readout names it and the ground under the cursor reads as the Las Vegas Valley or its foothills (1,500–5,000 ft); a case study reopened mid-close stays open; the mobile menu works; reduced motion shows everything immediately.
- **CI (`.github/workflows/ci.yml`):** on every push to `main` and every PR: `check` (typecheck, lint, format, unit), then `e2e` (Playwright on Chromium, traces uploaded on failure) and `lighthouse` (Lighthouse CI on `dist/`, three runs). Budgets: accessibility ≥ 0.95, best practices ≥ 0.9 and SEO ≥ 0.95 fail the build; performance below 0.85 warns. Reports are uploaded as a workflow artifact, not published.

## Design

Dark warm palette: background `#140a07`, ink `#f5e8da`, accent `#f08a4b`, red `#c4462f`, ochre `#d9a35c`. Type is [Tektur](https://fonts.google.com/specimen/Tektur) (headings, set lowercase) and [Kode Mono](https://fonts.google.com/specimen/Kode+Mono) (text), both SIL Open Font License and self-hosted through Fontsource. Full tokens are in `src/style.css` `:root`; design intent and history are in `PRODUCT.md`.

Accessibility: WCAG AA contrast, a skip link, full keyboard use, and named controls. The case-study dialog makes the page behind it inert and returns focus on close. `prefers-reduced-motion` turns off text and reveal animation. Touch devices get every interaction without hover.

## Deploy

Live at [tonytonoyan.com](https://tonytonoyan.com), hosted on Vercel, which builds and deploys every push to `main`. The domain is registered at GoDaddy, with its DNS records pointed at Vercel. Vercel settings: framework preset Vite, build command `npm run build`, output directory `dist`.

It's a static site, so any static host works. On GitHub Pages, build and publish `dist/`. Asset paths are relative (`base: './'`), so it also works from a project subpath.

If the domain changes, update it in `index.html` (`og:url`, `og:image`, `canonical`), `src/render.ts` (the Person `url`), `public/robots.txt` and `public/sitemap.xml`.

## Credits

Elevation: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) on the AWS Registry of Open Data. Borders: [Natural Earth](https://www.naturalearthdata.com/) (public domain) via [us-atlas](https://github.com/topojson/us-atlas) and [world-atlas](https://github.com/topojson/world-atlas).
