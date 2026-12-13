---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface brief: portfolio home + case studies

Scope: single-page portfolio (home with hero, projects, experience, skills, contact) plus a case-study view per project (hash routes).
Mode: Experience. Audience and job: see PRODUCT.md (recruiters screening SWE interns; first look 10-60 s).
Proof on hand: four real projects from GitHub, real repo screenshots/assets, commit histories.
Constraints: user-pinned steers from the decision round: dark mode, much more brownish palette; code-like/technical font; text animations; faint Nevada state border behind so it reads as Las Vegas; "(Tony)" beside Narek; remove the "Las Vegas NW quadrangle" header line; fully responsive to every viewport; more detail with less clutter; "a little more interesting".
Open decisions: resume PDF, email, LinkedIn URL, experience dates beyond what git history shows.

## Direction contract

THESIS: The portfolio is a live night survey of the Las Vegas valley. Each project is a benchmark surveyed into the terrain, and the visitor's cursor reshapes the ground under it. It refuses the category default, a near-black card grid with one neon accent, by making the page itself a working instrument.

OWN-WORLD: Umber night survey sheet. Deep brown ground with hypsometric warming on high ground, tan contour lines with ochre index contours, a faint dash-dot Nevada state boundary with a Las Vegas pin, sand-white map lettering, and a pale butter yellow (#f2dc96) as the single overprint for everything built (benchmarks, links, summit contours, live readouts). No turquoise or blue anywhere. Tektur (squared techno display) for names and headings, set lowercase; Kode Mono for prose and data. Hairline rules, square corners, coordinate ticks in the collar, benchmark triangles, leader lines.

STORY: The recruiter reads name, focus, school, role and all four projects without scrolling; hovers a project to see its screenshot follow the cursor and its benchmark light up on the map; opens a case study for problem, build, and evidence; then downloads the resume or copies the email.

FIRST VIEWPORT: Full-bleed WebGL terrain. Top collar: benchmark mark and name, nav (Work, Experience, Skills, Contact), Resume button at right. Left column: "narek (tony)" / "tonoyan" decoding in slowly at display size, the role line typing out (no prompt, no caret), a short lede, and Resume, GitHub, LinkedIn, Copy email actions. No status pill or fact list. Middle: faint Nevada outline drawing itself, Las Vegas pin, four project benchmarks with labels. Right: Projects panel, four rows with status, one line, stack and commit counts. Bottom collar: scale bar, one-line ping hint, live coordinate and elevation readout. Signature interaction: cursor raises a pale-yellow summit; click sends a survey ping ripple through the contours.

FORM: Survey map, position 5 of the ordered grounded list (1 drafting sheet, 2 departures board, 3 chip datasheet, 4 transit map, 5 survey map, 6 ground control, 7 neon boneyard). seed:238f2e07bf79d03d

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

REVISION 2026-12-12 (user feedback): strip AI-site tells. No status pill, pulsing dots, blinking caret, terminal prompt, numbered section eyebrows, middot separators, uppercase letterspaced micro labels, glass blur, corner brackets, decorative grid backgrounds, icon-in-every-button, instructional hint copy, or clever section titles. Separators are commas and en dashes. Decode animations run slow enough to read (name 2.4s, headings 1.6s).
