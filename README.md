# Narek (Tony) Tonoyan, portfolio

Personal site with my projects, experience, resume and contact. The hero is a live topographic map of Nevada drawn in WebGL from real elevation data, with my projects placed on it as survey points.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check, then build to dist/
npm run preview    # serve the built site on :4173
```

## Checks

```bash
npm run check      # typecheck, ESLint, Prettier, unit tests
npm run test:e2e   # Playwright against the production build (desktop + mobile)
```

Locally, `PW_CHANNEL=msedge npm run test:e2e` uses an installed Edge instead of downloading Chromium.

GitHub Actions runs all of it on every push, along with Lighthouse budgets for performance, accessibility, best practices and SEO (`lighthouserc.json`).

## How it's put together

| Piece | What it does |
| --- | --- |
| `src/content.ts` | Every piece of copy, link and project. Edit this to change what the site says. |
| `src/render.ts` | Renders the whole page to HTML at build time (from `vite.config.ts`), so it reads fine without JavaScript and search engines see everything. Also emits schema.org `Person` data. |
| `src/shaders/terrain.frag.glsl` | WebGL2 fragment shader: contours, hillshade, coastline, the cursor summit and click pings, all per pixel. |
| `src/terrain.ts` | Drives the shader and only redraws when something changes. |
| `src/elevation.ts` | Loads the elevation grids for the GPU and for the live readout under the cursor. |
| `src/atlas.ts` | Draws state, country and coastline borders on a 2D canvas, from paths cached once per layout. |
| `src/nevada.ts` | The map projection shared by everything above. |
| `src/main.ts` | Interactions: map layout, linked hover and click between the project list and the map, the preview card, the timeline scrubber, the photo reveal and the case-study overlay (`#work/<id>` URLs). |
| `src/fx.ts` | Text effects: decode, type-out and reveal on scroll. |

Reduced-motion settings are respected: text and reveal animations are skipped and the map appears at once.

### Map data

The map data is pre-built and committed in `public/data/`. To rebuild it:

```bash
npm run geo:elevation   # downloads ~140 terrain tiles (cached in node_modules/.cache)
npm run geo:borders
```

- **Elevation:** [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) on the AWS Registry of Open Data (SRTM, GMTED, NED, ETOPO1). The script resamples the Web Mercator tiles onto a lat/lon grid, smooths them slightly, and packs each height into two 8-bit channels of a lossless WebP: a sharp grid around Nevada and a coarse one for the rest of the page.
- **Borders:** [Natural Earth](https://www.naturalearthdata.com/) via the `us-atlas` and `world-atlas` TopoJSON packages, clipped and simplified with Douglas–Peucker.

### Fonts

[Tektur](https://fonts.google.com/specimen/Tektur) and [Kode Mono](https://fonts.google.com/specimen/Kode+Mono), both under the SIL Open Font License, self-hosted through Fontsource.

## Deploy

It's a static site, so any static host works.

**Vercel:** import the repo. The framework preset is Vite, the build command is `npm run build`, and the output directory is `dist`.

**GitHub Pages:** build, then publish `dist/`. Asset paths are relative (`base: './'`), so it works from a project subpath too.

After deploying, change `og:image` in `index.html` to the full URL (for example `https://your-domain/og.png`) so link previews show the image.
