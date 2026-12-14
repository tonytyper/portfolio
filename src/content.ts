// Everything the site says lives here. Edit this file to change copy, links or projects.
// Every fact comes from the resume, the cover letter, the project repos or the live sites.

export type Img = { src: string; alt: string; caption: string; w: number; h: number };
/** A muted, looping clip that plays by itself while it's on screen; `src` is its poster frame. */
export type Clip = Img & { video: string };
export type Link = { label: string; href: string; kind: 'live' | 'code' | 'demo' };
export type Section = { title: string; body: string[] };

export type Project = {
  id: string;
  name: string;
  short: string; // one line for the hero index
  status: string;
  when: string;
  role: string;
  team: string;
  stack: string[];
  tags: string[]; // three for the hero index
  links: Link[];
  cover: Img | Clip;
  highlights: string[];
  summary: string;
  sections: Section[];
  gallery: Img[];
  note?: string;
};

export const person = {
  first: 'Narek',
  nick: 'Tony',
  last: 'Tonoyan',
  full: 'Narek (Tony) Tonoyan',
  role: 'Full-stack & AI engineer',
  location: 'Las Vegas, NV',
  email: 'tonytonoyan86@gmail.com',
  github: 'https://github.com/tonytyper',
  githubHandle: 'tonytyper',
  linkedin: 'https://www.linkedin.com/in/ntonoyan/',
  linkedinHandle: 'ntonoyan',
  resume: 'Narek-Tonoyan-Resume.pdf',
  lede: 'I’m a B.S. of Computer Science student at UNLV, expecting to graduate in 2028. I co-founded Gagamba UAS and am currently leading its software team. When I have a second, I build websites, AI pipelines, and help run the online store for my family’s soap business. Thank you for checking this out!',
};

const shot = (src: string, alt: string, caption: string, w = 1600, h = 1000): Img => ({ src: `img/${src}`, alt, caption, w, h });

export const projects: Project[] = [
  {
    id: 'gagamba',
    name: 'Gagamba UAS',
    short: 'Co-founded a startup building window-cleaning drones. I own its software.',
    status: 'Lead SWE',
    when: 'Feb 2026 – now',
    role: 'Co-founder & Lead Software Engineer',
    team: '5 engineers on software, 4 teams overall',
    stack: [
      'Next.js',
      'TypeScript',
      'React',
      'Tailwind CSS',
      'Supabase',
      'jsPDF',
      'Docker',
      'nginx',
      'DigitalOcean',
      'Python',
      'YOLO26',
      'ByteTrack',
    ],
    tags: ['Next.js', 'TypeScript', 'Docker'],
    links: [
      { label: 'gagamba.co', href: 'https://www.gagamba.co', kind: 'live' },
      { label: 'Code', href: 'https://github.com/GagambaDev/Gagamba', kind: 'code' },
    ],
    cover: shot(
      'gagamba-home.webp',
      'The gagamba.co home page: the Gagamba logo beside the line “Gagamba UAS builds autonomous, tetherless drones that clean high-rise windows.”',
      'gagamba.co, home page',
    ),
    highlights: [
      'Led 5 engineers to ship gagamba.co, the pitch site behind a President’s Innovation Challenge win and 4 business competitions.',
      'Built the client portal and the annotation server, and prototyped the first window detector at 11 ms per frame.',
      '$25,000+ secured in competition funding.',
    ],
    summary:
      'Gagamba UAS builds autonomous, tetherless drones that clean high-rise windows. I co-founded it in February 2026 and own the software across all four teams: the public site, the client portal, the annotation infrastructure and the first computer-vision models.',
    sections: [
      {
        title: 'gagamba.co',
        body: [
          'gagamba.co is the company’s main pitch asset. It carried a first-place finish at UNLV’s President’s Innovation Challenge and four other business competitions, and its home page walks through the drone part by part as you scroll.',
          'I lead five developers on it. They usually come to me when a task isn’t clear, so I write every GitHub issue in detail, then make the final pass on their work myself so the site reads like one person wrote it. The repo is past 52 pull requests, and this fall that process got an investor rebrand live in under three weeks.',
        ],
      },
      {
        title: 'Client portal',
        body: [
          'I directed the build of a React and TypeScript portal that draws each building facade as a grid of window panels, each in one of five condition states. One click turns a job into a PDF report with jsPDF, replacing manual write-ups.',
        ],
      },
      {
        title: 'Annotation server',
        body: [
          'Labeling flight footage needs a shared Label Studio instance. I self-hosted one for 4 to 6 annotators at a time on a 2 GB DigitalOcean server, a quarter of the recommended RAM. It runs in Docker behind nginx, with key-only SSH and two layers of auth.',
        ],
      },
      {
        title: 'First detector',
        body: [
          'Before we had labeled footage of our own, I prototyped a YOLO26-nano window detector fine-tuned on 41 public images, with ByteTrack keeping each window’s identity from frame to frame. On 975 frames of flight footage it ran at 11 ms per frame (384×640 on an RTX 2080) with zero in-domain training data. That prototype became the defect detection pipeline.',
        ],
      },
    ],
    gallery: [
      shot(
        'gagamba-tour-propellers.webp',
        'The drone tour on gagamba.co, showing the propellers with a short description and spec chips.',
        'The scroll-driven drone tour on gagamba.co',
        1440,
        900,
      ),
      shot(
        'gagamba-tour-nozzle.webp',
        'The drone tour on gagamba.co, showing the pressure nozzle.',
        'Each part of the drone gets an equal share of the scroll',
        1440,
        900,
      ),
      shot(
        'gagamba-first-place.webp',
        'The Gagamba UAS team on stage holding a large first-place check.',
        'The team after the President’s Innovation Challenge win',
        1400,
        933,
      ),
    ],
  },
  {
    id: 'defects',
    name: 'Window Defect Detection',
    short: 'On-device vision that finds grime, pane edges and haze in drone footage.',
    status: 'In progress',
    when: 'Jul 2026 – now',
    role: 'Built for Gagamba UAS',
    team: 'Gagamba UAS',
    stack: ['Python', 'PyTorch', 'YOLO26', 'ByteTrack', 'TensorRT', 'ROS 2', 'Label Studio'],
    tags: ['PyTorch', 'YOLO26', 'TensorRT'],
    links: [],
    cover: {
      video: 'video/window-seg.mp4',
      src: 'img/window-seg.webp',
      alt: 'Drone footage of an office building’s windows. Each pane of glass is filled in by a YOLO26n-seg mask and labeled with its ByteTrack ID and confidence.',
      caption: 'YOLO26n-seg pane masks with ByteTrack IDs, on test footage',
      w: 960,
      h: 540,
    },
    highlights: [
      'Grime is found with object detection, pane edges with segmentation, and haze with a patch classifier.',
      'Budgeted for 25–35 FPS on a Jetson Orin Nano, with inference on the drone.',
      '227 annotation-ready frames from a fixed-geometry capture protocol.',
    ],
    summary:
      'A cleaning drone has to know where the dirt is before it sprays. This pipeline turns the drone’s camera feed into a map of what needs cleaning, and it runs entirely on the drone.',
    sections: [
      {
        title: 'Models',
        body: [
          'Window defects don’t look alike, so I matched each one to the task that fits it: YOLO26 nano object detection for localized grime, YOLO26 nano-seg segmentation for the edges of each pane, and a patch-grid classifier for haze spread across the glass.',
        ],
      },
      {
        title: 'On the drone',
        body: [
          'Everything runs onboard a Jetson Orin Nano inside a ROS 2 perception stack, accelerated with TensorRT. I budgeted the pipeline for 25 to 35 frames per second so inference never leaves the drone and costs nothing in the cloud.',
        ],
      },
      {
        title: 'Data',
        body: [
          'I wrote a capture protocol with fixed hover-angle geometry and a Python script that pulls frames from raw flight video. It produced 227 annotation-ready frames of deliberately varied quality to reduce overfitting.',
          'Each model gets its own label taxonomy and Label Studio XML config (boxes, polygons and a grid for grime severity), and images are sorted by defect type so three annotation tasks run in parallel.',
        ],
      },
      {
        title: 'First prototype',
        body: [
          'The first step was a YOLO26-nano window detector with ByteTrack identity tracking: 11 ms per frame at 384×640 on an RTX 2080 across 975 frames of flight footage, fine-tuned on just 41 public images.',
        ],
      },
    ],
    gallery: [
      shot(
        'gagamba-drone.webp',
        'CAD render of a quadcopter airframe with circular propeller guards.',
        'Drone airframe, CAD render from the Gagamba repo',
        1400,
        855,
      ),
    ],
  },
  {
    id: 'ochar',
    name: 'ochar soap co.',
    short: 'Online store for my family’s handmade soap, with Stripe checkout and live stock.',
    status: 'Live',
    when: 'May – Dec 2026',
    role: 'Sole developer',
    team: 'Solo',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Stripe', 'Vercel'],
    tags: ['Next.js', 'Stripe', 'Supabase'],
    links: [
      { label: 'ocharsoap.co', href: 'https://www.ocharsoap.co', kind: 'live' },
      { label: 'Code', href: 'https://github.com/tonytyper/ochar', kind: 'code' },
    ],
    cover: shot(
      'ochar-home.webp',
      'The ochar soap co. home page: the headline “Soap, Made Slowly and by Hand.” beside a photo of a boxed bar of soap.',
      'ocharsoap.co, home page',
    ),
    highlights: [
      'Stripe Checkout with signed webhooks that record each order and take sold bars off the shelf.',
      'Prices are always computed on the server, so a cart can’t be edited to pay less.',
      'Runs with no keys at all, falling back to a built-in catalog and order-by-email.',
    ],
    summary:
      'ochar soap co. is my family’s soap business: every bar is poured, cut and boxed by hand, about ten at a time. I built the whole store, from the catalog to payments to email.',
    sections: [
      {
        title: 'Checkout',
        body: [
          'Prices always come from the catalog on the server, never from the browser, so editing a cart can’t lower the total. Payment goes through Stripe Checkout, and a signed webhook saves each paid order to Supabase and takes the bars sold off each soap’s stock. A soap that runs out moves to out of stock by itself.',
        ],
      },
      {
        title: 'Inventory',
        body: [
          'Soap cures for six weeks, so every bar is for sale, curing or out of stock. Shoppers can ask to be emailed when a curing or sold-out bar is ready, and catalog changes show up on the site within five minutes with no redeploy.',
        ],
      },
      {
        title: 'Store settings',
        body: [
          'Shipping rates, the Ochar Club’s 15% first-order code (one per email) and sales tax through Stripe Tax are set in one settings file the family can edit. Shipping is a flat $5.99 for one to three bars and free from four.',
        ],
      },
      {
        title: 'Without keys',
        body: [
          'With no Supabase or Stripe keys, the shop still runs on a catalog in the code and offers order-by-email instead of card checkout. Reviews stay hidden until approved, and the FAQ assistant runs entirely in the browser, so nothing typed into it is sent anywhere.',
        ],
      },
    ],
    gallery: [
      shot(
        'ochar-shop.webp',
        'The ochar soap co. shop page: a grid of soap bars in kraft boxes with names, prices and add-to-cart buttons.',
        'The shop, grouped into for sale, curing and out of stock',
      ),
    ],
  },
  {
    id: 'asa',
    name: 'ASA of UNLV',
    short: 'Official site of UNLV’s Armenian Student Association, with a 200+ photo archive.',
    status: 'Live',
    when: 'Apr – Sep 2026',
    role: 'Sole developer and designer',
    team: 'Solo',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Node.js', 'Vercel'],
    tags: ['Next.js', 'Supabase', 'Node.js'],
    links: [
      { label: 'asaofunlv.com', href: 'https://www.asaofunlv.com', kind: 'live' },
      { label: 'Code', href: 'https://github.com/tonytyper/ASA-Website', kind: 'code' },
    ],
    cover: shot(
      'asa-home.webp',
      'The ASA of UNLV home page: “Armenian Student Association” set over a collage of Armenian art, carpets and pomegranates.',
      'asaofunlv.com, home page',
    ),
    highlights: [
      'Static prerender with hourly ISR, plus on-demand revalidation so new albums go live instantly.',
      'Supabase Postgres with row-level security behind a 16-album, 200+ photo gallery.',
      'A Node.js CLI processes and uploads photos, so the service key never touches a browser.',
    ],
    summary:
      'The Armenian Student Association connected me more with my roots, so I built it a permanent home online. Its 40 members now have one place for events, officers, donations and over 200 photos, instead of a presence scattered across social media.',
    sections: [
      {
        title: 'Rendering',
        body: [
          'A 10-component Next.js App Router site, prerendered as static pages with hourly ISR caching. Albums ingested from the terminal trigger on-demand revalidation so they go live instantly, and past events move to the archive automatically.',
        ],
      },
      {
        title: 'Photo uploads',
        body: [
          'The gallery runs on a Supabase Postgres schema with row-level security. Photos go up through a Node.js command-line tool I wrote, which decodes iPhone HEIC files, isolates errors per photo and uploads to storage. It uses a database key that skips the security rules, so it stays on my terminal and never goes near a browser.',
        ],
      },
      {
        title: 'Design',
        body: [
          'The palette comes from the Armenian flag, carpets and fruit, section dividers are traditional knotwork drawn as SVG, and headings pair Armenian script with English. Donations use Venmo deep links with a QR code generated at build time, and every component works from the keyboard.',
        ],
      },
    ],
    gallery: [
      shot(
        'asa-about.webp',
        'The ASA about section: text on a terracotta background beside a stack of event photos.',
        'About section with live member stats',
        1440,
        900,
      ),
      shot(
        'asa-donate.webp',
        'The ASA donate section with preset Venmo amounts and a QR code.',
        'Venmo deep links and a build-time QR code',
        1440,
        900,
      ),
    ],
  },
  {
    id: 'sincity',
    name: 'Sin City Saviors',
    short: 'Hackathon team build: an AI companion that spots risky betting and steps in.',
    status: 'Hackathon',
    when: 'Feb 2026',
    role: 'Team member',
    team: 'Hackathon team',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'NextAuth', 'Claude API'],
    tags: ['Next.js', 'Claude API', 'Postgres'],
    links: [
      { label: 'Live demo', href: 'https://sin-city-saviors-q3gsnuy3v-jevsunbos-projects.vercel.app', kind: 'demo' },
      { label: 'Code', href: 'https://github.com/Jevsunbo/SinCitySaviors', kind: 'code' },
    ],
    cover: shot(
      'scs-home.webp',
      'The Sin City Saviors home page: “Play smarter. Stay in control.” above a mock live session with a risk score of 82.',
      'Sin City Saviors, home page',
    ),
    highlights: [
      'A live risk engine flags loss chasing, betting-speed spikes and bankroll erosion.',
      'When risk crosses a threshold, Claude streams a personal check-in from a companion named Ace.',
      'Demo mode runs a scripted session from safe to high risk in about 15 seconds.',
    ],
    summary:
      'Built with a team at a hackathon in February 2026. Sin City Saviors watches a casino player’s session in real time and suggests a break when the betting starts to look risky.',
    sections: [
      {
        title: 'How it works',
        body: [
          'Before a session, a 30-second check-in on mood, stress and intent sets how closely the companion watches. During play, a risk engine scores loss chasing, betting-speed spikes, session length and bankroll erosion in real time.',
          'When the score crosses a threshold, Ace, powered by Claude through the Vercel AI SDK, streams a short personal message and suggests something else to do, like dinner or a show. Signed-in players keep a history of sessions, peak risk scores and check-ins.',
        ],
      },
      {
        title: 'Try it',
        body: [
          'Open the live demo, start a session, finish the quick check-in, then press Demo Mode on the dashboard. It runs a scripted session that climbs from safe to high risk in about 15 seconds, so you can watch Ace step in.',
        ],
      },
    ],
    gallery: [
      shot(
        'scs-how.webp',
        'The “How Ace works” section: three steps, check in, live risk monitoring, and Ace steps in.',
        'How Ace works',
        1440,
        900,
      ),
    ],
    note: 'Team project, credited to the whole team.',
  },
];

export const experience = [
  {
    org: 'Gagamba UAS',
    title: 'Co-founder & Lead Software Engineer',
    when: 'Feb 2026 – Present',
    where: 'Las Vegas, NV',
    tagline: '',
    bullets: [
      'Co-founded an autonomous facade-cleaning drone startup and own the full software stack across 4 teams.',
      'Part of the founding team that has won $25,000+ in competition funding.',
      'Led 5 engineers to ship gagamba.co (Next.js, TypeScript, Tailwind), the pitch asset in a President’s Innovation Challenge win and 4 business competitions.',
      'Prototyped a YOLO26-nano window detector with ByteTrack tracking at 11 ms per frame across 975 frames of flight footage, trained on 41 public images.',
      'Directed a React/TypeScript client portal that draws each facade as a panel grid over 5 condition states and exports 1-click jsPDF reports.',
      'Self-hosted Label Studio for 4–6 annotators on a 2 GB DigitalOcean server, secured with Docker, nginx, key-only SSH and 2-layer auth.',
    ],
    project: 'gagamba',
  },
  {
    org: 'Adidas',
    title: 'Sales Associate',
    when: 'Nov 2025 – Present',
    where: 'Las Vegas, NV',
    tagline: '',
    bullets: [
      'Track conversion rate, units per transaction and average ticket to beat performance targets, and run point-of-sale and inventory systems at high volume.',
    ],
    project: '',
  },
];

export const leadership = [
  { role: 'Vice President', org: 'AI & Data Science Club, UNLV' },
  { role: 'Officer', org: 'ACM, UNLV' },
  { role: 'IT Manager', org: 'Rebel Start-Up, UNLV' },
];

export const education = {
  school: 'University of Nevada, Las Vegas',
  degree: 'B.S. Computer Science, Minor in Mathematics',
  when: 'Aug 2024 – May 2028 (expected)',
  gpa: '3.6 / 4.0',
  honors: ['3× Dean’s List', '2× President’s Innovation Challenge winner'],
  coursework: [
    'Data Structures & Algorithms',
    'Operating Systems',
    'Systems Programming',
    'Computational Linear Algebra',
    'Statistical Methods',
    'Implementation of Programming Languages',
  ],
};

// Skills kept to what full-stack and AI/ML internships look for.
export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'C/C++', 'SQL', 'HTML/CSS'] },
  { group: 'Web', items: ['React', 'Next.js', 'Node.js', 'Tailwind CSS', 'shadcn/ui', 'Stripe', 'jsPDF'] },
  { group: 'Data', items: ['PostgreSQL', 'Supabase'] },
  { group: 'ML & vision', items: ['PyTorch', 'YOLO26', 'ByteTrack', 'TensorRT', 'ROS 2', 'Label Studio'] },
  { group: 'Infrastructure', items: ['Docker', 'Linux', 'nginx', 'DigitalOcean', 'Vercel', 'Git/GitHub'] },
];

// Which featured projects use a skill (for the "used in" readout). Aliases map skill names to stack names.
const alias: Record<string, string[]> = {
  'Git/GitHub': [],
  Linux: ['Docker', 'nginx'],
  'HTML/CSS': ['Next.js'],
  JavaScript: ['TypeScript'],
  SQL: ['PostgreSQL', 'Supabase'],
  PostgreSQL: ['PostgreSQL', 'Supabase'],
  'C/C++': [],
  'shadcn/ui': [],
};
export function usedIn(skill: string): string[] {
  const names = alias[skill] ?? [skill];
  return projects.filter((p) => p.stack.some((s) => names.includes(s))).map((p) => p.name);
}

// Timeline rows: months as YYYY-MM. end 'now' runs to today.
export const traverse = {
  start: '2024-08',
  end: '2028-06',
  rows: [
    { label: 'UNLV, B.S. Computer Science', start: '2024-08', end: '2028-05', kind: 'edu' },
    { label: 'Adidas, Sales Associate', start: '2025-11', end: 'now', kind: 'work' },
    { label: 'Gagamba UAS, Lead SWE', start: '2026-02', end: 'now', kind: 'lead', project: 'gagamba' },
    { label: 'Sin City Saviors, hackathon', start: '2026-02', end: '2026-02', kind: 'proj', project: 'sincity' },
    { label: 'ASA of UNLV site', start: '2026-04', end: '2026-09', kind: 'proj', project: 'asa' },
    { label: 'ochar soap co.', start: '2026-05', end: '2026-12', kind: 'proj', project: 'ochar' },
    { label: 'Window defect detection', start: '2026-07', end: 'now', kind: 'proj', project: 'defects' },
  ],
  marks: [
    { at: '2024-12', label: 'Dean’s List' },
    { at: '2025-05', label: 'Dean’s List' },
    { at: '2025-12', label: 'Dean’s List' },
  ],
};
