/**
 * Seed content.
 *
 * Two jobs: it is what the site renders when the backend is not configured or
 * a request fails, and `scripts/gen-seed-sql.mjs` turns it into the SQL that
 * first fills the database. After that the admin panel owns the content and
 * this file is only the safety net.
 *
 * Keep this file free of runtime imports (types only) so the SQL generator can
 * load it directly with Node.
 */
import type { Experience, PackageInfo, Project, SiteContent, Tool } from './models';

const NPM_SCOPE = '@code_with_sachin';

export const SEED_PACKAGES: PackageInfo[] = [
  {
    route: 'qr',
    npm: `${NPM_SCOPE}/ngx-style-qr`,
    short: 'style-qr',
    dev: 'यन्त्रम्',
    tagline: 'Styled QR codes as SSR-safe SVG. Zero runtime dependencies.',
    peers: [],
    repo: 'https://github.com/CodeWithSachin/ngx-style-qr',
    external: true,
    playground: true,
  },
  {
    route: 'uusid',
    npm: `${NPM_SCOPE}/uusid`,
    short: 'uusid',
    dev: 'नामाङ्क',
    tagline:
      'Ultra Unique Secure ID generator — sortable, prefixed, encrypted, hierarchical. Zero dependencies.',
    peers: [],
    repo: 'https://github.com/CodeWithSachin/uusid',
    external: true,
    runtime: 'NODE 14+ · BROWSER · TYPESCRIPT',
    license: 'ISC',
    playground: true,
  },
  {
    route: 'motion',
    npm: `${NPM_SCOPE}/ngx-motion`,
    short: 'motion',
    dev: 'गतिः',
    tagline: 'motion.dev directives — scroll reveals, hover springs, press feedback.',
    peers: ['motion'],
    repo: 'https://github.com/CodeWithSachin/ngx-motion',
    external: true,
  },
  {
    route: 'video',
    npm: `${NPM_SCOPE}/ngx-video-js`,
    short: 'video-js',
    dev: 'चलच्चित्रम्',
    tagline: 'Video.js 10 web components as one standalone Angular player. SSR-safe.',
    peers: ['@videojs/html'],
    repo: 'https://github.com/CodeWithSachin/ngx-video-js',
    external: true,
    playground: true,
  },
  {
    route: 'gsap',
    npm: `${NPM_SCOPE}/ngx-gsap`,
    short: 'gsap',
    dev: 'कालः',
    tagline: 'GSAP + Lenis directives — scrub timelines, split text, marquees, sequences.',
    peers: ['gsap', 'lenis'],
    repo: 'https://github.com/CodeWithSachin/ngx-gsap',
    external: true,
  },
];

/**
 * Case-study copy below is a first draft assembled from what the site already
 * said about each project (`draft: true` shows a notice on the page). Replace
 * it with the real story, numbers and screenshots from the admin panel.
 */
export const SEED_PROJECTS: Project[] = [
  {
    slug: 'miles-masterclass',
    dev: 'यन्त्र',
    title: 'Miles Masterclass',
    status: 'LIVE',
    url: 'https://www.milesmasterclass.com',
    blurb:
      'AI-powered CPE training for accounting professionals — the platform behind 70,000+ users. Built solo on the frontend: cinematic course delivery, SSR, and a design system that holds it together.',
    tags: ['Angular', 'SSR', 'Design System', 'AI'],
    role: 'Senior Software Engineer — sole frontend engineer',
    period: 'Miles Education · Bengaluru',
    problem:
      'Accounting professionals in the US have to earn continuing education credits every year, and most of the options feel like compliance paperwork. Miles wanted the opposite: masterclasses that feel like cinema, delivered to tens of thousands of CPAs, while still meeting NASBA requirements.',
    approach:
      'A ground-up Angular platform, server-rendered so course pages are fast and indexable, with a design system underneath so every surface stays consistent.\n\nThe frontend was built solo, so the quiet parts mattered as much as the visible ones: signals for state, a monorepo that keeps the pieces honest, and motion used where it carries meaning rather than everywhere.',
    results: [
      { value: '70,000+', label: 'professionals served' },
      { value: 'Solo', label: 'frontend engineer' },
      { value: 'NASBA', label: 'compliant CPE delivery' },
    ],
    stack: ['Angular', 'Signals', 'SSR', 'TypeScript', 'Tailwind CSS', 'GSAP'],
    gallery: [],
    draft: true,
    sort: 0,
  },
  {
    slug: 'wave-connect-sso',
    dev: 'सेतु',
    title: 'Wave Connect SSO',
    status: 'COMING SOON',
    url: '',
    blurb:
      'Single sign-on across the Wave estate — one identity, every product, multi-tenant from the first line.',
    tags: ['SSO', 'Identity', 'Multi-tenant'],
    role: 'Frontend engineering',
    period: 'In progress',
    problem:
      'Every product in the Wave estate had its own front door. People needed one identity that works everywhere, and each tenant needed its own boundaries.',
    approach:
      'One sign-on surface shared by every product, designed as multi-tenant from the first line rather than retrofitted later.',
    results: [],
    stack: ['Angular', 'TypeScript'],
    gallery: [],
    draft: true,
    sort: 1,
  },
  {
    slug: 'wave-university',
    dev: 'विद्या',
    title: 'Wave University',
    status: 'COMING SOON',
    url: '',
    blurb:
      'The learning surface of the Wave platform: cohorts, curricula and progress, tenant-aware end to end.',
    tags: ['Angular', 'LMS', 'Multi-tenant'],
    role: 'Frontend engineering',
    period: 'In progress',
    problem:
      'Institutions on the Wave platform need to run cohorts, publish curricula and follow progress, each inside its own tenant.',
    approach:
      'A learning surface that is tenant-aware end to end, so cohorts, curricula and progress never leak between institutions.',
    results: [],
    stack: ['Angular', 'TypeScript'],
    gallery: [],
    draft: true,
    sort: 2,
  },
  {
    slug: 'bodh',
    dev: 'बोध',
    title: 'Bodh',
    status: 'COMING SOON',
    url: '',
    blurb:
      'Multi-tenant knowledge and assessment engine — one deployment, many institutions, isolated data.',
    tags: ['Multi-tenant', 'Platform'],
    role: 'Frontend engineering',
    period: 'In progress',
    problem:
      'Many institutions want the same knowledge and assessment tooling without sharing a database or a deployment bill.',
    approach: 'One deployment serving many institutions, with each tenant’s data kept isolated.',
    results: [],
    stack: ['Angular', 'TypeScript'],
    gallery: [],
    draft: true,
    sort: 3,
  },
];

/**
 * Periods and role titles here are placeholders taken from the site's existing
 * copy. Correct them in the admin panel.
 */
export const SEED_EXPERIENCES: Experience[] = [
  {
    id: 'miles-masterclass',
    company: 'Miles Education',
    role: 'Senior Software Engineer · Masterclass platform',
    city: 'Bengaluru',
    period: 'Now',
    summary:
      'A ground-up, server-rendered CPE platform for US accounting professionals, built solo on the frontend.',
    highlights: [
      'Cinematic course delivery for 70,000+ professionals',
      'Server-side rendering and a design system holding every surface together',
      'NASBA-compliant learning flows',
    ],
    tools: ['Angular', 'Signals', 'SSR', 'TypeScript', 'Tailwind CSS', 'GSAP'],
    sort: 0,
  },
  {
    id: 'miles-ats',
    company: 'Miles Education',
    role: 'Applicant tracking system',
    city: 'Bengaluru',
    period: 'Earlier',
    summary: 'The hiring pipeline product: the second of four roles in four years at Miles.',
    highlights: ['Pipeline and candidate workflows', 'Shared component foundations'],
    tools: ['Angular', 'TypeScript', 'RxJS'],
    sort: 1,
  },
  {
    id: 'miles-lms',
    company: 'Miles Education',
    role: 'Learning management system',
    city: 'Bengaluru',
    period: 'Earlier',
    summary: 'Where Bengaluru began: the learning platform that taught me the tempo.',
    highlights: ['Course and progress surfaces', 'Learning the stack and the pace'],
    tools: ['Angular', 'TypeScript', 'RxJS'],
    sort: 2,
  },
  {
    id: 'iconicsoft',
    company: 'Iconicsoft',
    role: 'Web presence and R&D',
    city: 'Mumbai',
    period: 'Where it began',
    summary: 'Mumbai taught me hunger: small screens, long locals, first commits like prayers.',
    highlights: ['Client web presence', 'Research and prototypes'],
    tools: ['TypeScript'],
    sort: 3,
  },
];

export const SEED_TOOLS: Tool[] = [
  { name: 'Angular', category: 'Framework', note: 'Versions 6 through 22. Home turf.', sort: 0 },
  { name: 'Signals', category: 'Framework', note: 'State, derived state, resources.', sort: 1 },
  { name: 'SSR', category: 'Framework', note: 'Server rendering and hydration.', sort: 2 },
  { name: 'Tailwind CSS', category: 'Framework', note: 'Design tokens to utilities.', sort: 3 },
  { name: 'TypeScript', category: 'Language', note: 'Strict, always.', sort: 4 },
  { name: 'RxJS', category: 'Language', note: 'Streams where streams belong.', sort: 5 },
  { name: 'GSAP', category: 'Motion', note: 'Scroll-scrubbed timelines.', sort: 6 },
  { name: 'motion.dev', category: 'Motion', note: 'Springs and micro-interactions.', sort: 7 },
  { name: 'Lenis', category: 'Motion', note: 'Smooth scroll.', sort: 8 },
  { name: 'WebGL · OGL', category: 'Motion', note: 'Shaders for the hero portrait.', sort: 9 },
  { name: 'NestJS', category: 'Backend', note: 'APIs when the frontend needs one.', sort: 10 },
  { name: 'FastAPI', category: 'Backend', note: 'Small, fast Python tools.', sort: 11 },
  { name: 'Supabase', category: 'Backend', note: 'Postgres, auth and storage.', sort: 12 },
  { name: 'Nx', category: 'Tooling', note: 'Monorepos that stay honest.', sort: 13 },
  { name: 'Vitest', category: 'Tooling', note: 'Unit tests.', sort: 14 },
  { name: 'Vercel', category: 'Tooling', note: 'Deploys and previews.', sort: 15 },
];

export const SEED_SITE_CONTENT: SiteContent = {
  about: {
    bio: [
      'Senior Software Engineer. Based in *Bengaluru — India*. Survived an MCA at Manipal, mastered 4+ years of *Angular sorcery* — versions 6 through 21. Still debugging my life.',
      'I build platforms the way a *talwar gets forged* — slow, obsessive, a little dramatic. Signals, SSR, monorepos, and the quiet parts of a product nobody notices when they’re done right — currently a cinematic CPE platform serving 70,000+ professionals, built solo on the frontend.',
    ],
    specs: [
      { label: 'LOCATION', value: 'Bengaluru · India', sa: 'भारत', dot: false },
      { label: 'ROLE', value: 'Senior Software Engineer', sa: '', dot: false },
      { label: 'YEARS', value: '4+ in the craft', sa: '', dot: false },
      { label: 'STATUS', value: 'Available for work · 2026', sa: '', dot: true },
    ],
  },
  numbers: [
    {
      value: '4',
      suffix: '+',
      label: 'Years in the Craft',
      note: 'Angular 6 → 21. Still counting.',
    },
    {
      value: '70',
      suffix: 'K+',
      label: 'Professionals Served',
      note: 'One cinematic CPE platform, built solo on the frontend.',
    },
    {
      value: '15',
      suffix: '+',
      label: 'Angular Versions Survived',
      note: 'Signals, SSR, zoneless — earned, not skimmed.',
    },
    { value: '∞', suffix: '', label: 'Cups of Chai', note: 'Fueled by kadak chai & deadlines.' },
  ],
  journey: [
    {
      dev: 'मुंबई',
      kicker: 'CHAPTER · ONE',
      name: 'MUMBAI',
      tag: 'WHERE IT BEGAN',
      body: 'Mumbai taught me hunger. Iconicsoft — web presence, R&D, small screens, long locals. The first commits looked like prayers.',
    },
    {
      dev: 'बेंगलुरु',
      kicker: 'CHAPTER · TWO',
      name: 'BENGALURU',
      tag: 'THE FORGE · HOME BASE',
      body: 'Bengaluru opened the room. Miles Education — four roles in four years: LMS, ATS, then a ground-up SSR platform. I didn’t just learn the stack — I learned the tempo. This is still where I work.',
    },
    {
      dev: 'विश्व',
      kicker: 'THE AUDIENCE',
      name: 'FROM INDIA, FOR THE WORLD',
      tag: 'BENGALURU → UNITED STATES',
      body: 'I’ve never worked in the US — I build for it, from Bengaluru. 70,000+ CPA professionals, NASBA compliance, cinematic masterclasses. Their standards became my baseline.',
    },
  ],
  contact: {
    email: 'sachinnnsingh0510@gmail.com',
    calLink: 'devil-oper/15min',
    links: [
      {
        label: 'LINKEDIN',
        href: 'https://www.linkedin.com/in/sachinasingh',
        note: 'Professional DMs welcome. Keep it career-related… or not.',
      },
      {
        label: 'GITHUB',
        href: 'https://github.com/CodeWithSachin',
        note: 'Nx monorepos, FastAPI tools — maybe find this site’s code.',
      },
    ],
  },
};
