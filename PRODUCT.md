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

Sections the user confirmed: Projects (the core), Resume (PDF), Experience & education, Skills / tech stack, Contact & links (email, GitHub, LinkedIn).

Must be fully interactive with the mouse and its position, with polished animation, but nothing extraneous. Organization must let a recruiter find projects immediately.

Must stay usable with reduced motion, on touch devices (no hover-only information), and on a keyboard.

## Brand Commitments

Name as he presents it: Narek (Tony) Tonoyan. GitHub: tonytyper. LinkedIn: linkedin.com/in/ntonoyan. Public email: tonytonoyan86@gmail.com. Location: Las Vegas, NV. Phone number stays off the site. His voice (from his cover letter): plain, specific, values clarity for users and for the next engineer; "I don't ship anything I haven't read."

## Evidence on Hand

From public GitHub repos (scanned 2026-12-13):

- **Gagamba UAS** (GagambaDev/Gagamba): marketing site for a startup building autonomous, tetherless window-cleaning drones for high-rises. Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Supabase, Resend email, Clerk. Tony (Co-founder & Lead Software Engineer) built the navbar and footer, led the brand rebuild (fonts, type scale, colors, hero, header, reduced-motion support in scroll reveals), and built the scroll-driven drone tour where each part gets an equal share of the scroll. Team result: first place at the President's Innovation Challenge. Product claims on the site (29x less water, $240K saved per building per year, $48M Las Vegas market) belong to the company, not to Tony.
- **ochar** (tonytyper/ochar): e-commerce store for ochar, his family's homemade natural soap. Next.js 16, Tailwind v4, Supabase (products, orders, messages, reviews, storage), Stripe Checkout with signed webhooks that decrement inventory, server-side pricing so the cart can't be tampered with, a restock cron job, Ochar Club email signup with one-time discount codes, a scripted in-browser FAQ chat assistant, an accessibility page, sitemap/robots/OG images. Hosted on Vercel. Sole author.
- **ASA of UNLV** (tonytyper/ASA-Website): official site of the Armenian Student Association, live at asaofunlv.com. Next.js 16, React 19, TypeScript, Tailwind v4, Supabase Storage. Masonry photo gallery with an ingest script and on-demand revalidation, past events archive themselves automatically, officer directory with a year toggle, Venmo deep-link donations with a QR code, custom domain on Vercel. Sole author.
- **Sin City Saviors** (Jevsunbo/SinCitySaviors, team hackathon project, 2026): AI responsible-gambling companion. Real-time risk engine (loss chasing, velocity spikes, bankroll erosion), Claude-powered "Ace" companion streaming interventions, Next.js, NextAuth, Prisma with Neon Postgres. Tony is on the team repo, but commits are under a teammate. **Confirmed with the user: credit it as a team hackathon project, with no claims about which parts he built.**
- Minor: CRUD-project (Next.js + Supabase starter), Projects (a 2024 Python gradebook), GagambaDev/portal (teammate's work), ODIN_Drone (README only). Not featured unless the user asks.

Confirmed by the user on 2026-12-12 (resume, cover letter, headshot):

- Education: UNLV, B.S. Computer Science, Minor in Mathematics, GPA 3.6/4.0, expected May 2028. 3x Dean's List, 2x President's Innovation Challenge winner. Coursework: Data Structures & Algorithms, Operating Systems, Systems Programming, Computational Linear Algebra, Statistical Methods, Implementation of Programming Languages. Started Fall 2024.
- Gagamba UAS: Co-founder & Lead Software Engineer, Feb 2026 to present, $40,000 secured in competition funding. Owns the full software stack across 4 teams; led 5 engineers to ship gagamba.co, the pitch asset in a President's Innovation Challenge win and 4 business competitions; repo up to 52 pull requests; investor rebrand live in under three weeks; YOLO26-nano window detector with ByteTrack at 11 ms/frame (384x640, RTX 2080) over 975 frames, fine-tuned on 41 public images; React/TypeScript client portal (facade panel grid, 5-state condition taxonomy, 1-click jsPDF reports); self-hosted Label Studio for 4-6 annotators on a 2 GB DigitalOcean server with Docker, nginx, key-only SSH, 2-layer auth.
- Window Defect Detection Pipeline (Jul 2026 to present): YOLO26 detection for grime, SAM segmentation for pane edges, patch-grid classifier for haze; TensorRT budget of 25-35 FPS on Jetson Orin Nano inside ROS 2; Label Studio XML configs for 3 parallel annotation tasks; capture protocol and Python frame extraction, 227 annotation-ready frames.
- ASA site (Apr to Sept 2026): 10-component App Router site for a 40-member org, static prerender with hourly ISR, Supabase Postgres with row-level security for a 16-album 200+ photo gallery, Node.js CLI for image processing and uploads (service key never reaches the browser).
- Adidas Sales Associate, Nov 2025 to present. Leadership: AI & Data Science Club VP, ACM officer, Rebel Start-Up IT Manager.
- Live links: gagamba.co, ocharsoap.co, asaofunlv.com, Sin City Saviors demo on Vercel (approved to link).
- Assets: resume PDF (public/Narek-Tonoyan-Resume.pdf), headshot (public/img/tony.webp), screenshots of all four live sites, Gagamba drone render and first-place photo (approved).
- Featured projects only: Gagamba UAS, Window Defect Detection Pipeline, ochar, ASA of UNLV, Sin City Saviors. Never feature the minor repos.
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

**Type**: Tektur Variable (squared techno display) for the name, headings, project names and the header mark, always lowercase via CSS. Kode Mono Variable for everything else. Both OFL, self-hosted through Fontsource. Header: mark 17px, nav 15px, Resume button 14px, header height 70px. Smallest text is 11–12px (the detector's floor). The user asked for Motech, Riosark or Proto Mono; all three were rejected for licensing (Motech is personal-use only, Proto Mono is paid, Riosark's free version needs a donation for commercial use and lacks punctuation).

**Hero**: lowercase "narek (tony)" / "tonoyan"; "(tony)" is the same font and weight at 0.64em in `#d9bfa6`. Subtext reads exactly "Full-stack & AI engineer in Las Vegas, NV" and types out with no caret and no prompt. Then a three-sentence lede and four plain-text buttons: Resume (download), GitHub, LinkedIn, Copy email. Right column: "projects" index with five rows (name, status, one line, three tags). Bottom collar: 50 mi scale bar, "Click the map to drop a survey ping", live coordinates and elevation in feet.

**Map**: real elevation from AWS Terrain Tiles, packed into `public/data/elev-detail.webp` (lon −125 to −109, lat 31 to 45, 40 px/degree) and `elev-wide.webp` (lon −150 to −70, lat −36 to 56, 8 px/degree). Contours every 250 m on land with a heavier line every 1000 m, every 750 m under water, and a coastline line at 0 m. Hypsometric tint from oxblood sea to rust highlands, with hillshade from the north-west. Natural Earth state, country (dashed) and coastline borders cover the whole page at 12–20% alpha. Nevada's outline is 40% alpha (20% on phones) and draws itself in on load. The map develops outward from Las Vegas over about 2.6 s. The cursor raises a summit (+1100 m, orange contours), and clicking open map sends a ping ripple. Below the hero the map dims to about half strength. The readout and the dot labels show real ground elevation in feet. There is no "NEVADA" label and no lat/lon grid; only longitude ticks along the top neatline.

**Map dots**: five dots, one per project, placed by fractions of the open band between the intro and the index (`STATION_AT` in `src/main.ts`), not at real coordinates. Hovering a dot or its project row does the same thing: both highlight, a dashed leader line joins them, and a preview card of the project's cover appears left of the index. Clicking a dot pins that state until the next click elsewhere; clicking the pinned dot again opens the write-up. Dots show only when the intro and index sit side by side with enough room (wide desktop).

**Sections**: work (five alternating project blocks with a framed cover, three highlights, stack, "Read more" and live/code links), experience (a timeline from Aug 2024 to Jun 2028 with a cursor scrubber and a dashed "today" line, then role cards and leadership), about (portrait that develops from sepia to color under the cursor, three paragraphs, education card, skills chips that report which projects used each skill), contact (large email with copy button, Resume, LinkedIn and GitHub tiles). Footer credits the map data sources and links the source repo.

**Case studies**: `#work/<id>` opens a full-screen sheet with a circular clip-path reveal from the click point. Each has a summary, role, team, stack, links, cover, plain-titled sections and a gallery. Esc and "Close" return to the page. "Next" cycles projects.

**Motion**: name decodes in 1.7 s (240 ms stagger), headings 1.15 s on scroll, case titles 1.1 s, scramble steps every 60 ms with lowercase glyphs. Blocks rise in on scroll. Reduced motion skips all of it and shows everything at once. An inline head script adds `motion` to `<html>`, and a 3.5 s failsafe reveals everything if the module never runs.

**Breakpoints**: 1240px (tighter hero), 1040px (index moves under the intro in two columns, peek card off), 860px (menu button, single-column projects), 640px (phone: single column, collar hidden, map labels hidden). Short desktop screens (min-width 1041px, max-height 820px) compress the hero so all five index rows fit.

## Direction History

1. First brief: as high-tech and impressive as possible, techy font and colors, fully mouse-interactive, beautiful animation with nothing extra, recruiters must find projects instantly. Targets: full-stack/web and AI/ML/data internships.
2. Look chosen: Survey map. Changes asked then: more detail with less clutter, remove the "Las Vegas NW quadrangle" header, put "(Tony)" next to Narek, faint Nevada borders behind so it reads as Las Vegas, fully responsive, more interesting, code-like font, animated text, a browner dark mode.
3. Second round: remove AI-site tells (the status pill, middots, unnecessary descriptions and similar), remove all light blue, use a more niche techy font, slow the scramble so it can be read, make headers and the name lowercase.
4. Third round: scramble a little faster, "(tony)" bigger and matching the name, bigger header text, remove the triangle-with-dot logo everywhere, subtext "Full-stack & AI engineer in Las Vegas, NV", declutter Nevada, make clicking a map dot do what hovering its project does, a warm dark red/brown/orange palette, contours matching Nevada's real topography, borders continuing across the whole page but dim, and more technologies in the repo.

AI-site tells removed and to keep out: status pills, pulsing dots, blinking carets, terminal `$` prompts, numbered section eyebrows ("01 /"), middot separators (use commas and dashes), uppercase letter-spaced micro labels, glass blur, corner brackets, decorative grid backgrounds, an icon on every button, instructional hint copy ("hover to…"), clever section titles, triangle-and-dot logos, three-item icon fact lists, em dashes in copy.

## Working Agreements

- Nothing goes to GitHub without the owner's explicit approval. Show the exact commit messages first; push only after a yes.
- Commits are grouped by feature, not one big commit. Messages are short, lowercase and past tense, like "added the styling" or "updated the readme and design notes". No co-author or tool attribution lines, and keep mentions of AI tools out of the repo.
- Push straight to `main`.
- The phone number never appears on the site. The transcript is never published; it was used only to check facts. No student ID anywhere.
- Claim only what is confirmed (see Evidence on Hand). Gagamba's company metrics are the company's, not his. Sin City Saviors is credited to the team with no claims about his part.
- Copy stays plain: commas and en dashes, no middots, no em dashes (a unit test enforces this).
- Before calling anything done: `npm run check`, `npm run build`, and `npm run test:e2e` (`PW_CHANNEL=msedge` on Windows).

## Open Items

- Not deployed yet. Choose Vercel or GitHub Pages, then make `og:image` in `index.html` an absolute URL.
- Lighthouse has not produced a local score: the CLI hung against headless Edge on Windows. The CI `lighthouse` job will report one; read it and tune if performance is under 0.85.
- Below the hero the map runs into the Pacific south of Nevada, so lower sections show mostly faint ocean contours. Possible fixes: shift the lower page's map window east over Mexico, or accept it.
- Case studies would be stronger with one honest "what I'd do differently" line each. This needs the owner's input; do not invent it.
- The resume PDF on the site may include the phone number. The owner should check and decide.
- Map dot positions are layout fractions, not geographic. They could be tied to real Las Vegas-area coordinates if wanted.
- Untested on low-end integrated GPUs. The shader does 8 texel fetches plus 4 noise octaves per pixel, with backing resolution capped at 1.25x.
- The impeccable finish review and DESIGN.md documentation have not been run for the current design.

