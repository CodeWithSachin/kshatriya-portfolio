import { SEED_PACKAGES } from '../content/seed';

/**
 * Single source of truth for the docs site.
 *
 * The published READMEs point at these routes, so change `SITE` here and in the
 * package READMEs together.
 *
 * This is the www address on purpose: the bare domain answers with a redirect
 * to it, and canonical links, the sitemap and Open Graph URLs should name the
 * address that actually serves the page.
 */
export const SITE = 'https://www.sachinsingh.me';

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

/**
 * The registry the docs pages are built from. The list itself lives with the
 * rest of the seed content; the home page reads the editable copy through
 * `ContentService`, while each docs page is hand-written and resolves its own
 * entry from here.
 */
export const PACKAGES: PackageInfo[] = SEED_PACKAGES;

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
