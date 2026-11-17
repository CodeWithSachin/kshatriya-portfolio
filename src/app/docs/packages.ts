/**
 * Single source of truth for the docs site.
 *
 * The published READMEs point at these routes, so change `SITE` here and in the
 * package READMEs together — nothing else hardcodes the domain.
 */
export const SITE = 'https://sachinsingh.me';

/** Parent path for every package page. */
export const DOCS_BASE = '/packages';

export const NPM_SCOPE = '@code_with_sachin';

export interface PackageInfo {
  /** Route segment under /packages, e.g. 'qr' → /packages/qr */
  route: string;
  /** Full npm name. */
  npm: string;
  /** Short display name for the nav. */
  short: string;
  /** Devanagari kicker, matching the portfolio's voice. */
  dev: string;
  tagline: string;
  /** Runtime peers a consumer has to install alongside. */
  peers: string[];
  /** Source repository. Defaults to the portfolio workspace. */
  repo?: string;
  /** Published from its own repo rather than this workspace. */
  external?: boolean;
  /**
   * The page has a `<section id="playground">`, so the hero offers a jump to it.
   * Set it and add the id together — the button is useless without the anchor.
   */
  playground?: boolean;
  /** Runtime kicker shown in the hero. Defaults to Angular. */
  runtime?: string;
  /** SPDX licence. Defaults to MIT. */
  license?: string;
}

export const WORKSPACE_REPO = 'https://github.com/CodeWithSachin/kshatriya-portfolio';

export const PACKAGES: PackageInfo[] = [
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
    npm: '@code_with_sachin/uusid',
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

/** `npm i` line for a package, peers included. */
export function installLine(pkg: PackageInfo): string {
  return `npm i ${[pkg.npm, ...pkg.peers].join(' ')}`;
}

/**
 * Look a package up by its route segment.
 *
 * Pages used to index into PACKAGES directly, which silently mis-bound every
 * page after a new entry was inserted mid-array — /packages/motion rendered
 * uusid's name and install line. Throwing here turns that class of mistake into
 * a build-time-obvious failure instead of wrong content.
 */
export function packageByRoute(route: string): PackageInfo {
  const found = PACKAGES.find((p) => p.route === route);
  if (!found) throw new Error(`ngx docs: no package registered for route "${route}"`);
  return found;
}
