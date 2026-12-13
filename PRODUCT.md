# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Vite + TypeScript, no UI framework, with canvas/WebGL for the pointer-reactive field and plain DOM/CSS for content, so the content stays indexable, fast, and readable without JavaScript. Static output deploys free to GitHub Pages or Vercel. The user said "your call", and wants heavy mouse interaction and animation.

## Users

Primary: technical recruiters and engineering hiring managers screening SWE internship candidates. They arrive from a resume link, LinkedIn, or an application portal, often on a laptop between other candidates. They give a first look of 10 to 60 seconds and decide whether to dig in. They need to find, fast: who this is, the strongest projects, what stack each uses, proof it's real (live links, repos), the resume, and how to reach out.

Secondary: engineers on an interview loop who open the site to look at project depth and code quality before or after a call.

## Product Purpose

A personal portfolio for Narek "Tony" Tonoyan that gets him a software engineering internship (full-stack/web and AI/ML/data roles). Success: a recruiter leaves the first screen knowing his name, school, role focus, and best project, and reaches any project, the resume, or contact in one click. The site is also a work sample in its own right, so its build quality is evidence of skill.

## Positioning

He has shipped production software real people use: the site for Gagamba UAS, a drone startup where he is one of two Lead Software Engineers and whose team won first place at UNLV's President's Innovation Challenge; a live storefront with Stripe checkout for his family's soap business; and the live official site for UNLV's Armenian Student Association, on its own domain. These are deployed, used, and maintained, which most intern portfolios full of tutorial clones can't say.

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
