# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Vite 6 + TypeScript (strict), no UI framework. The page is prerendered to static HTML at build time (`src/render.ts`, run from `vite.config.ts`), so content is indexable and readable without JavaScript. A WebGL2 fragment shader draws the map from real elevation data; a 2D canvas draws borders; plain DOM/CSS carries all content. Tooling: Vitest (unit), Playwright (e2e, desktop + mobile), ESLint (typescript-eslint), Prettier, GitHub Actions CI with Lighthouse CI budgets. Node build scripts (sharp, topojson-client, us-atlas, world-atlas) produce the map data. Static output deploys to Vercel or GitHub Pages (not deployed yet). The user said "your call" on stack and asked to "use as many technologies as possible when there's the chance", as long as each one does real work.

## Users

Primary: technical recruiters and engineering hiring managers screening SWE internship candidates. They arrive from a resume link, LinkedIn, or an application portal, often on a laptop between other candidates. They give a first look of 10 to 60 seconds and decide whether to dig in. They need to find, fast: who this is, the strongest projects, what stack each uses, proof it's real (live links, repos), the resume, and how to reach out.

Secondary: engineers on an interview loop who open the site to look at project depth and code quality before or after a call.

## Product Purpose

A personal portfolio for Narek "Tony" Tonoyan that gets him a software engineering internship (full-stack/web and AI/ML/data roles). Success: a recruiter leaves the first screen knowing his name, school, role focus, and best project, and reaches any project, the resume, or contact in one click. The site is also a work sample in its own right, so its build quality is evidence of skill.

## Positioning

He has shipped production software real people use: the site for Gagamba UAS, a drone startup he co-founded and where he is Lead Software Engineer, whose team won first place at UNLV's President's Innovation Challenge; a live storefront with Stripe checkout for his family's soap business; and the live official site for UNLV's Armenian Student Association, on its own domain. These are deployed, used, and maintained, which most intern portfolios full of tutorial clones can't say.

## Operating Context

Recruiters skim on desktop Chrome or Safari, sometimes on a phone from a LinkedIn link. They open project links in new tabs, download the resume PDF, and copy the email. Engineers may open GitHub repos straight from the project entries.

## Capabilities and Constraints

Sections the user confirmed: Projects (the core), Resume (PDF), Experience & education, Skills / tech stack, Contact & links (email, GitHub, LinkedIn). Since 2026-12-15 experience, education and skills all live in the About section; the nav is Work, About, Contact.

Must be fully interactive with the mouse and its position, with polished animation, but nothing extraneous. Organization must let a recruiter find projects immediately.

Must stay usable with reduced motion, on touch devices (no hover-only information), and on a keyboard.

## Brand Commitments

Name as he presents it: Narek (Tony) Tonoyan. GitHub: tonytyper. LinkedIn: linkedin.com/in/ntonoyan. Public email: tonytonoyan86@gmail.com. Location: Las Vegas, NV. Phone number stays off the site. His voice (from his cover letter): plain, specific, values clarity for users and for the next engineer; "I don't ship anything I haven't read."

## Evidence on Hand

From public GitHub repos (scanned 2026-12-13):

- **Gagamba UAS** (company repo, proprietary and going private: never link it): marketing site for a startup building autonomous, tetherless window-cleaning drones for high-rises. Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Supabase, Resend email, Clerk. Tony (Co-founder & Lead Software Engineer) builds it with five other developers, leads the work through GitHub issues and still codes parts of it. He did not build the scroll-driven drone tour. On the site, don't itemize which parts he built. Team result: first place at the President's Innovation Challenge. Product claims on the site (29x less water, $240K saved per building per year, $48M Las Vegas market) belong to the company, not to Tony.
- **ochar soap co.** (tonytyper/ochar): e-commerce store for ochar soap co., his family's homemade natural soap. Next.js 16, Tailwind v4, Supabase (products, orders, messages, reviews, storage), Stripe Checkout with signed webhooks that decrement inventory, server-side pricing so the cart can't be tampered with, a restock cron job, Ochar Club email signup with one-time discount codes, a scripted in-browser FAQ chat assistant, an accessibility page, sitemap/robots/OG images. Hosted on Vercel. Sole author.
- **ASA of UNLV** (tonytyper/ASA-Website): official site of the Armenian Student Association, live at asaofunlv.com. Next.js 16, React 19, TypeScript, Tailwind v4, Supabase Storage. Masonry photo gallery with an ingest script and on-demand revalidation, past events archive themselves automatically, officer directory with a year toggle, Venmo deep-link donations with a QR code, custom domain on Vercel. Sole author.
- **Sin City Saviors** (Jevsunbo/SinCitySaviors, team hackathon project, 2026): AI responsible-gambling companion. Real-time risk engine (loss chasing, velocity spikes, bankroll erosion), Claude-powered "Ace" companion streaming interventions, Next.js, NextAuth, Prisma with Neon Postgres. Tony is on the team repo, but commits are under a teammate. **Confirmed with the user: credit it as a team hackathon project, with no claims about which parts he built.**
- Minor: CRUD-project (Next.js + Supabase starter), Projects (a 2024 Python gradebook), GagambaDev/portal (teammate's work), ODIN_Drone (README only). Not featured unless the user asks.

Confirmed by the user on 2026-12-12 (resume, cover letter, headshot):

- Education: UNLV, B.S. Computer Science, Minor in Mathematics, GPA 3.6/4.0, expected May 2028. 3x Dean's List, 2x President's Innovation Challenge winner. Coursework: Data Structures & Algorithms, Operating Systems, Systems Programming, Computational Linear Algebra, Statistical Methods, Implementation of Programming Languages. Started Fall 2024.
- Gagamba UAS: Co-founder & Lead Software Engineer, Feb 2026 to present, $25,000+ secured in competition funding (by the founding team). Helps lead the development of all its software; builds gagamba.co with 5 other developers and leads the work, the pitch asset in a President's Innovation Challenge win and 4 business competitions; repo up to 52 pull requests; investor rebrand live in under three weeks; YOLO26-nano window detector with ByteTrack over 975 frames of 30 FPS flight footage (384x640, RTX 2080), fine-tuned on 41 public images; the team is annotating its own frames for an improved model; self-hosted Label Studio for 4-6 annotators on a 2 GB DigitalOcean server with Docker, nginx, key-only SSH, 2-layer auth.
- Window Defect Detection Pipeline (Jul 2026 to present): YOLO26 nano detection for grime, YOLO26 nano-seg segmentation for pane edges (SAM was dropped from the site in round 9), patch-grid classifier for haze; TensorRT budget of 25-35 FPS on Jetson Orin Nano inside ROS 2; Label Studio XML configs for 3 parallel annotation tasks; capture protocol and Python frame extraction, 227 annotation-ready frames.
- ASA site (Apr to Sept 2026): 10-component App Router site for a 40-member org, static prerender with hourly ISR, Supabase Postgres with row-level security for a 16-album 200+ photo gallery, Node.js CLI for image processing and uploads (service key never reaches the browser).
- Adidas Sales Associate, Nov 2025 to present. Student organization leadership: AI & Data Science Club VP, ACM officer, Rebel Start-Up IT Manager.
- Live links: gagamba.co, ocharsoap.co, asaofunlv.com, Sin City Saviors demo on Vercel (approved to link).
- Assets: resume PDF (public/Narek-Tonoyan-Resume.pdf), headshot (public/img/tony.webp), screenshots of all four live sites, Gagamba drone render and first-place photo (approved).
- Featured projects only: Gagamba UAS, Window Defect Detection Pipeline, ochar soap co., ASA of UNLV, Sin City Saviors. Never feature the minor repos.
- Skills: from the resume, filtered to full-stack and AI/ML roles (LinkedIn could not be read without a login).

## Product Principles

1. Recruiter first: name, focus, best work, resume, and contact are reachable from the first screen.
2. Shipped beats described: every project leads with what is live and who uses it, then the stack, then the links.
3. The site is a code sample: its interaction and performance prove skill, so no effect costs readability or speed.
4. Claim only what's true: team results are credited as team results, and unconfirmed contributions stay unclaimed.

## Accessibility & Inclusion

WCAG 2.2 AA contrast; full keyboard navigation; `prefers-reduced-motion` gets a calm, fully functional version; pointer effects never hide content; touch devices get equivalent interactions.

## Current Design (as built, 2026-12-12)

Direction: "Survey map" (one of three looks proposed; the user picked it). A dark, warm topographic sheet of Nevada with Las Vegas pinned, projects placed on the map as survey points, and a project index panel beside it.

**Palette** (CSS custom properties in `src/style.css` `:root`): background `#140a07`, surfaces `#1d0f0b` / `#2a150f`, ink `#f5e8da`, secondary ink `#d9bfa6`, muted `#ad8a72`, faint `#6f4b3b`, accent orange `#f08a4b` (buttons, active states, focus), red `#c4462f` (project bars on the timeline), ochre `#d9a35c` (work bars, Dean's List marks). Hairlines are cream at 8%, 15% and 26% alpha. No blue, teal or turquoise anywhere (the user removed it twice).

**Type**: Tektur Variable (squared techno display) for the name, headings, project names and the header mark ("narek (tony) tonoyan", the nickname in a lighter weight), always lowercase via CSS. Kode Mono Variable for everything else. Both OFL, self-hosted through Fontsource. Header: mark 17px, nav 15px, Resume button 14px, header height 70px. Smallest text is 11–12px (the detector's floor). The user asked for Motech, Riosark or Proto Mono; all three were rejected for licensing (Motech is personal-use only, Proto Mono is paid, Riosark's free version needs a donation for commercial use and lacks punctuation).

**Hero**: lowercase "narek (tony)" / "tonoyan"; "(tony)" is the same font and weight at 0.64em in `#d9bfa6`. Subtext reads exactly "Full-stack & AI engineer in Las Vegas, NV" and types out with no caret and no prompt. Then the owner's own four-sentence lede ("I’m a B.S. of Computer Science student at UNLV…", ending "Welcome to my portfolio!" on its own line; keep it verbatim) and four plain-text buttons: Resume (download), GitHub, LinkedIn, Copy email. Right column: "projects" index with five rows (name, status, one line, three tags). Bottom collar: 50 mi scale bar, "Click the map to drop a survey ping", live coordinates and elevation in feet.

**Map**: lives in the hero only. It shows all of Nevada, fitted into the open band, and scrolls up with the hero; then the whole map fades out, so the sections below sit on a plain background (the owner didn't want contours behind the text people read). Scrolling back up brings it back.

The style follows how good topographic backgrounds are made:
- a smooth, large-scale height field;
- a few thin lines of one fixed width in one warm colour at about 20% opacity, index lines only a step more opaque (never thicker; varying width read as AI-generated);
- nothing else competing: no hillshade, no glow fills, and the ground almost flat.

Real elevation comes from AWS Terrain Tiles in three nested grids (Las Vegas area at 600 px/degree, Nevada at 40, North America at 8). The terrain is generalised to the zoom, as cartographers do for small-scale maps: each grid has a pyramid of smoothed levels, and the shader reads the one whose cells are about 14 px on screen. Only shapes bigger than about 35 px survive, at any zoom. Other map details:
- the contour interval follows the zoom and stays coarse (200 m over Nevada), with crossfades between intervals;
- borders are faint context (7–11%, Nevada 30%);
- lines fade and darken behind up to 8 visible text blocks;
- as the hero scrolls away the map dims, then fades out completely.

Hovering open map brightens the lines near the cursor a little; clicking sends a ring of light along the lines. Neither moves the terrain. Las Vegas is marked. A label sits on whichever side of its marker is clear of text, fades to a faint marker when neither side is, and hides when the marker itself is under a card. The cursor readout shows real (ungeneralised) ground in feet ("280 ft below sea level" below zero), and only while the map is showing. The header has no map readout. In a case study the sheet is slightly see-through, the page under it is hidden, and reading down zooms the map slowly in. There is no "NEVADA" label and no lat/lon grid; only longitude ticks along the hero's top neatline.

**Map dots**: five dots, one per project, placed by fractions of the open band between the intro and the index (`STATION_AT` in `src/main.ts`), not at real coordinates. Hovering a dot or its project row does the same thing: both highlight, a dashed leader line joins them, and a preview card of the project's cover appears left of the index. Clicking a dot pins that state until the next click elsewhere; clicking the pinned dot again opens the write-up. Clicking a dot's name opens the write-up in one click (the name turns orange on hover). Dots show whenever the intro and index sit side by side (desktop and laptop). When the open band is narrower than 260 px (1366×768, 1280×720 and similar), the dots show without labels and a label rises above a dot on hover or when its row is active. The preview card moves above or below the active dot so it never covers it.

**Sections**: work (five alternating project blocks with a framed cover, three highlights, stack, "Read more" and live/code links), about (one section: portrait that develops from sepia to color under the cursor, three paragraphs and the education card; then a short experience block: the timeline from Aug 2024 to Jun 2028 (cursor scrubber, dashed "today" line), the Gagamba and Adidas role cards and the student organization leadership card; then skills chips that report which projects used each skill), contact (large email with copy button, Resume, LinkedIn and GitHub tiles). Footer credits the map data sources and links the source repo; after the copyright it carries the owner's sign-off watermark in Armenian, "Լա՞վ ես, ապե։" (keep exactly).

**Case studies**: `#work/<id>` opens a full-screen sheet with a circular clip-path reveal from the click point. Each has a summary, role, team, stack, links, cover, plain-titled sections and a gallery. Esc and "Close" return to the page. "Next" cycles projects.

**Motion**: name decodes in 1.7 s (240 ms stagger), headings 1.15 s on scroll, case titles 1.1 s, scramble steps every 60 ms with lowercase glyphs. Blocks rise in on scroll. Moving into a section, its rule is drawn across from the left, the title rises out of it, and the header's place name resolves to the camera's new stop. Reduced motion skips all of it and shows everything at once. An inline head script adds `motion` to `<html>`, and a 3.5 s failsafe reveals everything if the module never runs.

**Breakpoints**: 1240px (tighter hero), 1040px (index moves under the intro in two columns, peek card off), 860px (menu button, single-column projects), 640px (phone: single column, collar hidden, map labels hidden). Short desktop screens (min-width 1041px, max-height 820px) compress the hero so all five index rows fit.

## Direction History

1. First brief: as high-tech and impressive as possible, techy font and colors, fully mouse-interactive, beautiful animation with nothing extra, recruiters must find projects instantly. Targets: full-stack/web and AI/ML/data internships.
2. Look chosen: Survey map. Changes asked then: more detail with less clutter, remove the "Las Vegas NW quadrangle" header, put "(Tony)" next to Narek, faint Nevada borders behind so it reads as Las Vegas, fully responsive, more interesting, code-like font, animated text, a browner dark mode.
3. Second round: remove AI-site tells (the status pill, middots, unnecessary descriptions and similar), remove all light blue, use a more niche techy font, slow the scramble so it can be read, make headers and the name lowercase.
4. Third round: scramble a little faster, "(tony)" bigger and matching the name, bigger header text, remove the triangle-with-dot logo everywhere, subtext "Full-stack & AI engineer in Las Vegas, NV", declutter Nevada, make clicking a map dot do what hovering its project does, a warm dark red/brown/orange palette, contours matching Nevada's real topography, borders continuing across the whole page but dim, and more technologies in the repo.
5. Fourth round (2026-12-13): the contours still looked wrong (ranges drew as hollow blobs, lines broke into dashes, flat basins filled with noise loops) and the map dots had disappeared on laptop screens. Fixed with smooth B-spline sampling of half-float heights, no noise wobble on real data, 200 m contours that keep their index lines on steep slopes, and a compact dot mode for narrow bands.
6. Fifth round (2026-12-13): the contours still looked jagged on a real GPU, the hover summit looked wrong, sections below the hero showed nonsense readings like −13,000 ft, and the map vanished below the hero. The map should be the theme of the whole site and change as people scroll and click. Built the camera flight with real landmarks, three nested grids with exact B-spline sampling and zoom-aware contours, the traced-contour hover, light-only pings, text masks for every section, place markers, the header instrument readout, and the map behind case studies.
7. Sixth round (2026-12-13): the owner found the fifth round cluttered: dense jagged lines, a loud hover effect and busy scrolling. Asked to research how other sites make smooth topographic displays and match that. Findings: smooth large-scale fields, thin single-colour low-opacity lines, and anti-aliasing do the work; at small scale cartographers generalise the terrain before contouring. Rebuilt the map that way: a smoothed pyramid read at ~10 px cells (later ~14 px), coarser intervals, uniform thin lines, no hillshade or tint bands, no traced contour, a gentle cursor light, fainter borders, and fewer place labels.
8. Overnight polish (2026-12-13, owner asleep, no commits): smoother generalisation (~14 px cells) and thinner steep bands, so only shapes over ~35 px survive and cliffs read as a few even lines. Place labels pick the clear side of their marker, and markers under cards hide. Past the hero the Nevada outline fades back. The readout no longer shows over project images. On the timeline, a year label gives way when "Today" would overlap it (it did on phones). Fixed a race where reopening a case study during the close animation left a blank page, with an e2e test for it. The Las Vegas ring no longer pulses (pulsing dots are on the list of tells below).
9. Owner's list (2026-12-13): map dots redrawn as one element (dot plus box-shadow gap and ring) on whole pixels so every ring is concentric, and the leader line starts at the measured dot centre (it was off by the compact padding). "(tony)" added to the header mark; the header's contour interval removed for room. New lede in the owner's words. About: AI tools are for efficiency, and nothing ships without the owner's own quality assurance. Defect diagram now reads YOLO26 nano (grime), YOLO26 nano-seg (pane edges), patch-grid haze classifier. Contours drawn at one fixed width, and the cliff thinning made abrupt, because lines that swelled and faded looked AI-generated. Section transition: the rule draws across, the title rises out of it, and the header place name resolves. Footer watermark "Լա՞վ ես, ապե։".
10. Project clip (2026-12-14): the window defect detection cover is now the owner's test clip instead of the SVG diagram: YOLO26n-seg pane masks with ByteTrack IDs on drone footage. Re-encoded to 960 px H.264 at CRF 32 with no audio and fast start (16 MB down to 5.5 MB), with a WebP poster from 0:09. It plays muted and looped, by itself, only while at least 30% is on screen, so nothing downloads until someone scrolls to it; it pauses when scrolled away or when a case study covers it. Under reduced motion it doesn't play by itself and shows controls instead. The hover preview uses the poster.
11. Gagamba credit (2026-12-14): the drone render from gagamba.co's tour (frame 1, trimmed onto a transparent 16:10 canvas) replaced the old CAD render in the window defect detection write-up; Gagamba's own page keeps the gagamba.co home page as its cover, because that's the work recruiters want to see, and has no drone render. The owner asked that no Gagamba mention discredit the developers: the copy says he builds the site with five other developers, leads the work through GitHub issues and still codes parts of it, without itemizing who built what. The client portal (unfinished) is not mentioned, the "4 teams" count is gone, the company repo isn't linked (it's proprietary and going private), the first detector is described by the footage's 30 FPS rather than 11 ms per frame, the "zero in-domain training data" line is gone, and the defect write-up says the team is annotating its own frames for a better model. "I own its software" became "I help lead the development of all its software".
12. No AI-use mention (2026-12-14): the owner asked to remove any mention of using AI tools, so the about line from round 9 is gone. AI as his field (the AI engineer title, AI pipelines, the club, Sin City Saviors' Claude companion) stays. Don't add an AI-tools line back.
13. Name search and favicon (2026-12-14): the owner wants the site to come up first for "Tony Tonoyan". The browser-tab title stays "Narek (Tony) Tonoyan · Full-stack & AI engineer" (the owner asked to keep it); the meta description and og:title lead with "Tony Tonoyan (Narek Tonoyan)", og:site_name is Tony Tonoyan, and the JSON-LD is a graph of WebSite (name Tony Tonoyan), ProfilePage and Person. The favicon is an original 16×16 pixel-art orange cat face (with 48px PNG and apple-touch-icon exports), drawn here because downloaded pixel cats couldn't be license-checked.
14. Map dot names (2026-12-15): clicking a project's name next to its map dot opens the write-up in one click; the dot itself still pins first. In compact mode the label takes clicks while it's showing, with an invisible strip over the gap so it stays up as the cursor moves onto it.
15. Plain background below the hero, About merged (2026-12-15): the owner didn't want contour lines behind the text, so the map (and the place flight through the Spring Mountains, Red Rock, UNLV and North America) is gone below the hero: Nevada scrolls up with the hero and the map fades out, as it did before the flight. The header readout went with it, and the Las Vegas close-up grid is no longer loaded. Experience moved into About (bio and education, then experience, then skills) and was trimmed for recruiters: three short Gagamba bullets, one Adidas bullet and no location lines. The timeline was briefly removed, and the owner asked for it back, so it heads the experience block. The old #experience anchor still lands on the experience block.

AI-site tells removed and to keep out: status pills, pulsing dots, blinking carets, terminal `$` prompts, numbered section eyebrows ("01 /"), middot separators (use commas and dashes), uppercase letter-spaced micro labels, glass blur, corner brackets, decorative grid backgrounds, an icon on every button, instructional hint copy ("hover to…"), clever section titles, triangle-and-dot logos, three-item icon fact lists, em dashes in copy.

## Working Agreements

- Nothing goes to GitHub without the owner's explicit approval. Show the exact commit messages first; push only after a yes.
- Commits are grouped by feature, not one big commit. Messages are short, lowercase and past tense, like "added the styling" or "updated the readme and design notes". No co-author or tool attribution lines, and keep mentions of AI tools out of the repo.
- Push straight to `main`.
- The phone number never appears on the site. The transcript is never published; it was used only to check facts. No student ID anywhere.
- Claim only what is confirmed (see Evidence on Hand). Gagamba's company metrics are the company's, not his. On every Gagamba mention, credit the team: the site is built by him and five other developers, he leads the work through GitHub issues and still codes parts of it; don't itemize who built which part. Don't mention the client portal (unfinished), the number of teams, or link the company repo. His own: the annotation server and the first detector. Never "own", "built" or "shipped" alone for team work. Sin City Saviors is credited to the team with no claims about his part.
- Copy stays plain: commas and en dashes, no middots, no em dashes (a unit test enforces this).
- Before calling anything done: `npm run check`, `npm run build`, and `npm run test:e2e` (`PW_CHANNEL=msedge` on Windows).

## Open Items

- Not deployed yet. Choose Vercel or GitHub Pages, then make `og:image` in `index.html` an absolute URL.
- Lighthouse has not produced a local score: the CLI hung against headless Edge on Windows. The CI `lighthouse` job will report one; read it and tune if performance is under 0.85.
- Case studies would be stronger with one honest "what I'd do differently" line each. This needs the owner's input; do not invent it.
- The resume PDF on the site may include the phone number. The owner should check and decide.
- Map dot positions in the hero are layout fractions, not geographic, on purpose: the projects are not tied to places.
- Untested on low-end integrated GPUs. Each pixel does 16 texel fetches per grid sample (32 while the pyramid level is between two levels, more where grids blend), with backing resolution capped at 1.25x and redraws only on change. If it is slow somewhere, lower the cap to 1x or drop the level crossfade.
- The impeccable finish review and DESIGN.md documentation have not been run for the current design.

