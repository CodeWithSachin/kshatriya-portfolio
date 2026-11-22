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
 * Projects. The first four are written from the résumé and are factual; Wave
 * University and Bodh are not on it and still carry placeholder copy
 * (`draft: true` shows a notice on their pages).
 */
export const SEED_PROJECTS: Project[] = [
  {
    slug: 'miles-masterclass',
    dev: 'यन्त्र',
    title: 'Miles Masterclass',
    status: 'LIVE',
    url: 'https://www.milesmasterclass.com',
    blurb:
      'A content and CPE platform for 70,000+ US accounting professionals. I built its first version, and am now the sole frontend architect of its ground-up Angular 21 SSR rewrite.',
    tags: ['Angular 21', 'SSR', 'Design System', 'CPE'],
    role: 'Senior Software Engineer — sole frontend architect',
    period: 'Miles Education · first version 2023, rewrite Aug 2025 – present',
    problem:
      'Miles Masterclass began as a client-side learning system. It had grown into a public, subscription product where discoverability drives sign-ups, and a client-rendered app is slow to first paint and hard for search engines to read.\n\nThe product surface is wide: cinematic Masterclasses, NASBA-compliant CPE credit tracking and certificate generation, Reels, podcasts, live weekly webinars with Q&A, firm-wide compliance reporting, across 20+ content categories. All of it had to keep running while it was rebuilt.',
    approach:
      'A ground-up rewrite in Angular 21 with server-side rendering through @angular/ssr, for SEO and first-contentful-paint gains.\n\nEnterprise architecture throughout: lazy-loaded feature modules, smart and presentational components kept apart, Signal-based state, Deferrable Views for progressive loading, and a custom design system underneath.\n\nThe rewrite ships alongside the existing production platform, which I maintain in parallel, together with the internal tooling around it: automation scripts, admin dashboards and content-management utilities.',
    results: [
      { value: '70,000+', label: 'US accounting professionals served' },
      { value: '20+', label: 'content categories' },
      { value: 'Sole', label: 'frontend architect of the rewrite' },
    ],
    stack: ['Angular', 'Signals', 'SSR', 'TypeScript', 'RxJS'],
    gallery: [],
    draft: false,
    sort: 0,
  },
  {
    slug: 'creadex',
    dev: 'प्रमाण',
    title: 'Creadex',
    status: 'IN PROGRESS',
    url: '',
    blurb:
      'An Open Badges 3.0 digital credentialing platform: issuers design and issue signed badges, earners claim and share them, and anyone can verify them publicly. Built end to end in Go and Angular 22.',
    tags: ['Go', 'Angular 22', 'Open Badges 3.0', 'Multi-tenant SaaS'],
    role: 'Sole builder, from architecture spec and ADRs through CI, deployment and runbooks',
    period: 'Illusion Art · Sep 2026 – present',
    problem:
      'Organisations that issue credentials need them to be verifiable by anyone, portable, and impossible to forge. Creadex is a Credly-style multi-tenant SaaS for that, with Miles Education as its first tenant.\n\nIt is designed for 500 issuers, 5 million badges and 1,000 verifications per minute.',
    approach:
      'A Go 1.27 modular monolith (API and worker binaries, 20+ domain modules behind interface boundaries) on PostgreSQL 17 with per-tenant row-level security, Redis 7 and S3-compatible storage.\n\nCredentials are standards-compliant: Open Badges 3.0 verifiable credentials signed as VC-JWT (EdDSA, Ed25519 per issuer), keys published at /.well-known/openbadges, PNG badges with baked-in metadata, status-list revocation and public verification pages. Issuer signing keys are envelope-encrypted with AES-256-GCM under a master key held in AWS KMS or OpenBao, with documented rotation.\n\nThe integration surface is an OpenAPI 3.1 contract with official JS, Python and Go SDKs built against shared conformance fixtures, webhooks over a transactional outbox, OIDC SSO, API keys, white-label domains and an embeddable badge-card web component.\n\nOn the SaaS side: self-serve signup and trials, a configurable plan matrix, Razorpay billing, a platform console with TOTP and impersonation, and daily analytics rollups. Two Angular 22 apps (issuer admin and earner dashboard). CI runs vet, staticcheck, govulncheck and race-enabled tests; a k6 harness covers load; it is deployed on AWS ap-south-1 with runbooks for migrations, key rotation, backup and restore, and incidents.',
    results: [
      { value: '500', label: 'issuers designed for' },
      { value: '5M', label: 'badges designed for' },
      { value: '1,000', label: 'verifications per minute designed for' },
    ],
    stack: ['Go', 'Angular', 'TypeScript', 'PostgreSQL', 'Redis', 'AWS', 'k6', 'GitHub Actions'],
    gallery: [],
    draft: false,
    sort: 1,
  },
  {
    slug: 'wave-connect',
    dev: 'सेतु',
    title: 'Wave Connect',
    status: 'ON GITHUB',
    url: 'https://github.com/CodeWithSachin/sso.wave-connect',
    blurb:
      'A multi-tenant B2B single sign-on and identity platform in an Nx monorepo: 11 NestJS services and three Angular 21 apps.',
    tags: ['SSO', 'Identity', 'Multi-tenant', 'Nx'],
    role: 'Author',
    period: 'Personal project',
    problem:
      'Businesses want one identity across every product they use, with their own directory, their own authorization rules and an audit trail, without any tenant seeing another.',
    approach:
      'An Nx monorepo holding 11 NestJS services (identity, SSO, authorization, directory, audit, webhooks, admin and developer-portal APIs) and three Angular 21 apps: the login portal, an admin console and a developer portal.\n\nAuthorization runs on OpenFGA and messaging on NATS, with Go and Node SDKs, rate limiting, OpenTelemetry tracing, and Docker, Kubernetes and Terraform infrastructure.\n\nIt evolved from Wave, an 8-service NestJS and Next.js platform with OAuth2 (Google, GitHub, Apple, Microsoft), OTP passwordless login, JWT rotation, RBAC, BullMQ workers and Jaeger tracing.',
    results: [
      { value: '11', label: 'NestJS services' },
      { value: '3', label: 'Angular 21 apps' },
    ],
    stack: ['NestJS', 'Angular', 'TypeScript', 'Nx', 'Go', 'Node.js', 'Docker', 'Next.js'],
    gallery: [],
    draft: false,
    sort: 2,
  },
  {
    slug: 'catch-the-drop',
    dev: 'क्रीडा',
    title: 'Catch the Drop',
    status: 'ON GITHUB',
    url: 'https://github.com/CodeWithSachin/shopify-game',
    blurb: 'A falling-product catcher game built to embed in the Spykar Shopify store.',
    tags: ['Next.js', 'Game', 'Shopify'],
    role: 'Author',
    period: 'Built for Spykar',
    problem:
      'A small, fast game that could sit inside a Shopify storefront and stay smooth on whatever phone a shopper happens to be holding.',
    approach:
      'Next.js 14 App Router with strict TypeScript and Tailwind CSS, Framer Motion for the interface, Zustand for game state, and a requestAnimationFrame loop with delta-time capping so a slow frame never throws the game forward.',
    results: [],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    gallery: [],
    draft: false,
    sort: 3,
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
    sort: 4,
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
    sort: 5,
  },
];

/** The career, most recent first. Titles, dates and cities are from the résumé. */
export const SEED_EXPERIENCES: Experience[] = [
  {
    id: 'miles-senior-software-engineer',
    company: 'Miles Education',
    role: 'Senior Software Engineer',
    city: 'Bengaluru',
    period: 'Aug 2025 – Present',
    summary:
      'Sole frontend architect of a ground-up SSR rewrite of milesmasterclass.com in Angular 21, taking it from a client-side LMS to an enterprise-grade content and CPE platform for 70,000+ US accounting professionals.',
    highlights: [
      'SSR with @angular/ssr for SEO and first-contentful-paint on a public subscription platform',
      'Lazy-loaded feature modules, Signal-based state, Deferrable Views and a custom design system',
      'Shipping Masterclasses, NASBA-compliant CPE tracking and certificates, Reels, podcasts and live webinars while maintaining the production platform',
      'Internal tooling for engineering and operations: automation scripts, admin dashboards, content utilities',
    ],
    tools: ['Angular', 'Signals', 'SSR', 'TypeScript', 'RxJS'],
    sort: 0,
  },
  {
    id: 'miles-senior-full-stack-developer',
    company: 'Miles Education',
    role: 'Senior Full-Stack Developer',
    city: 'Bengaluru',
    period: 'Jul 2024 – Aug 2025',
    summary:
      'Architected and led the full revamp of the US CPA Learning Management System, and replaced its monolithic Node.js backend with a modular NestJS architecture.',
    highlights: [
      'Migrated legacy patterns to Signals, Deferrable Views and standalone components',
      'Designed and built an Applicant Tracking System for US job-placement workflows',
      'Led the Nx monorepo setup across multiple product lines',
      'Automated student WhatsApp communication at scale with n8n and GupShup',
    ],
    tools: ['Angular', 'Signals', 'RxJS', 'NestJS', 'Node.js', 'Nx', 'n8n'],
    sort: 1,
  },
  {
    id: 'miles-associate-full-stack-developer',
    company: 'Miles Education',
    role: 'Associate Full-Stack Developer',
    city: 'Mumbai',
    period: 'Jul 2023 – Jul 2024',
    summary:
      'Built the first version of Miles Masterclass on Angular, and the CPE LMS that lets licensed CPA and CMA professionals earn renewal credits.',
    highlights: [
      'Video courses, podcasts, webinars and short-form content, serving thousands of active users',
      'The Gameplan module: real-time progress tracking across the CPA journey for students and their Student Relations SPOCs',
    ],
    tools: ['Angular', 'TypeScript', 'RxJS', 'Node.js'],
    sort: 2,
  },
  {
    id: 'miles-associate-angular-developer',
    company: 'Miles Education',
    role: 'Associate Angular Developer',
    city: 'Mumbai',
    period: 'May 2022 – Jul 2023',
    summary:
      'Built the enrollment application for Jain University’s US CMA students, and the licensing tool module within the CPA LMS.',
    highlights: [
      'Multi-step Angular Reactive Forms with custom validation',
      'Licensing tool module inside the CPA LMS',
    ],
    tools: ['Angular', 'TypeScript', 'RxJS'],
    sort: 3,
  },
  {
    id: 'iconicsoft-angular-developer',
    company: 'Iconicsoft Technologies',
    role: 'Angular Developer',
    city: 'Mumbai',
    period: 'May 2021 – Apr 2022',
    summary: 'Managed and enhanced the company’s web presence on Angular, where it all began.',
    highlights: [
      'Researched emerging frontend technologies',
      'Delivered R&D findings to the engineering team',
    ],
    tools: ['Angular', 'TypeScript'],
    sort: 4,
  },
];

export const SEED_TOOLS: Tool[] = [
  // Frontend
  { name: 'Angular', category: 'Frontend', note: 'Versions 6 through 22. Home turf.' },
  { name: 'Signals', category: 'Frontend', note: 'State, derived state, resources.' },
  { name: 'SSR', category: 'Frontend', note: 'Server rendering with @angular/ssr.' },
  { name: 'TypeScript', category: 'Frontend', note: 'Strict, always.' },
  { name: 'RxJS', category: 'Frontend', note: 'Streams where streams belong.' },
  { name: 'Tailwind CSS', category: 'Frontend', note: 'Design tokens to utilities.' },
  { name: 'React', category: 'Frontend', note: 'When the job calls for it.' },
  { name: 'Next.js', category: 'Frontend', note: 'App Router, on the React side.' },
  // Motion
  { name: 'GSAP', category: 'Motion', note: 'Scroll-scrubbed timelines.' },
  { name: 'motion.dev', category: 'Motion', note: 'Springs and micro-interactions.' },
  { name: 'Lenis', category: 'Motion', note: 'Smooth scroll.' },
  { name: 'WebGL · OGL', category: 'Motion', note: 'Shaders for this site’s hero portrait.' },
  // Backend
  { name: 'Node.js', category: 'Backend', note: 'Services, tooling and scripts.' },
  { name: 'NestJS', category: 'Backend', note: 'Modular backends and microservices.' },
  { name: 'Express.js', category: 'Backend', note: 'Small, direct HTTP services.' },
  { name: 'Go', category: 'Backend', note: 'Modular monoliths, APIs and workers.' },
  // Database
  { name: 'PostgreSQL', category: 'Database', note: 'With per-tenant row-level security.' },
  { name: 'Redis', category: 'Database', note: 'Caching and queues.' },
  { name: 'MySQL', category: 'Database', note: 'Relational, where it already lives.' },
  { name: 'MongoDB', category: 'Database', note: 'Document stores.' },
  { name: 'Firebase', category: 'Database', note: 'Realtime and auth for small apps.' },
  { name: 'Supabase', category: 'Database', note: 'Postgres, auth and storage.' },
  // Tooling
  { name: 'Nx', category: 'Tooling', note: 'Monorepos across product lines.' },
  { name: 'Docker', category: 'Tooling', note: 'Containers for every service.' },
  { name: 'AWS', category: 'Tooling', note: 'EC2, RDS, S3 and KMS.' },
  { name: 'GitHub Actions', category: 'Tooling', note: 'CI and release pipelines.' },
  { name: 'k6', category: 'Tooling', note: 'Load testing.' },
  { name: 'n8n', category: 'Tooling', note: 'Workflow automation.' },
  { name: 'Vitest', category: 'Tooling', note: 'Unit tests.' },
  { name: 'Vercel', category: 'Tooling', note: 'Deploys and previews.' },
].map((tool, sort) => ({ ...tool, sort }) as Tool);

export const SEED_SITE_CONTENT: SiteContent = {
  about: {
    bio: [
      'Senior Software Engineer. Based in *Bengaluru — India*. Survived an MCA at Manipal University Jaipur, then 5+ years of *Angular sorcery* — versions 6 through 22. Still debugging my life.',
      'I build platforms the way a *talwar gets forged* — slow, obsessive, a little dramatic. Right now that means being the sole frontend architect of a ground-up *Angular 21 SSR rewrite* of milesmasterclass.com, for 70,000+ US accounting professionals, while the live platform keeps shipping.',
      'Full-stack when it is needed: *NestJS, Node.js and Go*. Author of five open-source npm packages, and builder of Creadex, an Open Badges 3.0 credentialing platform.',
    ],
    specs: [
      { label: 'LOCATION', value: 'Bengaluru · India', sa: 'भारत', dot: false },
      { label: 'ROLE', value: 'Senior Software Engineer', sa: '', dot: false },
      { label: 'YEARS', value: '5+ in the craft', sa: '', dot: false },
      { label: 'EDUCATION', value: 'MCA · Manipal University Jaipur', sa: '', dot: false },
      { label: 'STATUS', value: 'Available for work · 2026', sa: '', dot: true },
    ],
  },
  numbers: [
    {
      value: '5',
      suffix: '+',
      label: 'Years in the Craft',
      note: 'Angular 6 → 22. Still counting.',
    },
    {
      value: '70',
      suffix: 'K+',
      label: 'Professionals Served',
      note: 'US accounting professionals on one CPE platform.',
    },
    {
      value: '15',
      suffix: '+',
      label: 'Angular Versions Survived',
      note: 'Signals, SSR, zoneless — earned, not skimmed.',
    },
    {
      value: '5',
      suffix: '',
      label: 'npm Packages Published',
      note: 'Open source, SSR-safe, each with a live demo here.',
    },
  ],
  journey: [
    {
      dev: 'मुंबई',
      kicker: 'CHAPTER · ONE',
      name: 'MUMBAI',
      tag: 'WHERE IT BEGAN · 2021 – 2024',
      body: 'Mumbai taught me hunger. Iconicsoft Technologies first, then two years at Miles Education from the same city: the enrollment app, the licensing tool, the first version of Miles Masterclass.',
    },
    {
      dev: 'बेंगलुरु',
      kicker: 'CHAPTER · TWO',
      name: 'BENGALURU',
      tag: 'THE FORGE · HOME BASE',
      body: 'Bengaluru, since July 2024. The CPA LMS revamp, an Applicant Tracking System, the Nx monorepo — and now the ground-up SSR rewrite of milesmasterclass.com. This is still where I work.',
    },
    {
      dev: 'विश्व',
      kicker: 'THE AUDIENCE',
      name: 'FROM INDIA, FOR THE WORLD',
      tag: 'BENGALURU → UNITED STATES',
      body: 'I’ve never worked in the US — I build for it, from Bengaluru. 70,000+ US accounting professionals, NASBA compliance, cinematic masterclasses. Their standards became my baseline.',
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
        note: 'Five npm packages, Nx monorepos — maybe find this site’s code.',
      },
    ],
  },
};
