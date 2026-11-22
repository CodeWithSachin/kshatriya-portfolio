/**
 * Fetches the tool logos for the Shastra chapter from theSVG (thesvg.org) and
 * stores them in the repository, so the site never depends on that service at
 * runtime:
 *
 *   public/img/tools/<tool>.svg           one file per tool, in its real colours
 *   src/app/sections/tool-icons.data.ts   which tools have a logo
 *
 * For each tool the variant drawn for dark backgrounds is used when theSVG has
 * one (the cards are dark); otherwise the default. A logo that is plain black
 * with no dark variant is flagged so the page can invert it.
 *
 * Signals, SSR and Lenis are not products with a logo there. They get a plain
 * line glyph drawn here, never an imitation of someone's mark.
 *
 * A tool is matched by the slug of its name ('Tailwind CSS' → 'tailwind-css').
 * To give a new tool a logo, add its slug to LOGOS below and run this again.
 * Until then its card shows its initials.
 *
 * The logos are trademarks of their owners, shown to identify the tools used.
 * theSVG's licence for each file is recorded in the generated data file.
 *
 *   node scripts/gen-tool-icons.mjs      (needs network access)
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const SOURCE = 'https://thesvg.org';

/**
 * Tool slug → theSVG slug. `variant` is preferred over 'dark' when given;
 * `invert` overrides the automatic check for an all-black logo.
 */
const LOGOS = {
  angular: { icon: 'angular' },
  typescript: { icon: 'typescript' },
  rxjs: { icon: 'rxjs' },
  'tailwind-css': { icon: 'tailwind-css' },
  react: { icon: 'react' },
  // A black disc with a white N: readable on a dark card only when inverted.
  'next-js': { icon: 'nextdotjs', invert: true },
  gsap: { icon: 'gsap' },
  'motion-dev': { icon: 'motion' },
  'webgl-ogl': { icon: 'webgl' },
  'node-js': { icon: 'nodedotjs' },
  nestjs: { icon: 'nestjs' },
  'express-js': { icon: 'expressdotjs' },
  go: { icon: 'go' },
  postgresql: { icon: 'postgresql' },
  redis: { icon: 'redis' },
  mysql: { icon: 'mysql' },
  mongodb: { icon: 'mongodb' },
  firebase: { icon: 'firebase' },
  supabase: { icon: 'supabase' },
  nx: { icon: 'nx' },
  docker: { icon: 'docker' },
  aws: { icon: 'amazon-web-services' },
  'github-actions': { icon: 'github-actions' },
  k6: { icon: 'k6' },
  n8n: { icon: 'n8n', variant: 'color' },
  vitest: { icon: 'vitest' },
  vercel: { icon: 'vercel' },
};

/** Tool slug → line glyph (24×24) and the colour it is drawn in. */
const GLYPHS = {
  // A value changing over time. Angular's red, since these are Angular signals.
  signals: { color: '#DD0031', body: '<path d="M2 12h3.5l2.5-7 4 14 3-9 1.5 2H22"/>' },
  // A server answering a browser.
  ssr: {
    color: '#F7F2E7',
    body: '<rect x="3" y="3.5" width="18" height="7" rx="1.5"/><rect x="3" y="13.5" width="18" height="7" rx="1.5"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>',
  },
  // Scroll, smoothed.
  lenis: {
    color: '#FF98A2',
    body: '<rect x="8" y="2.5" width="8" height="13" rx="4"/><path d="M12 6v3M5 20c2.3-2 4.7-2 7 0s4.7 2 7 0"/>',
  },
};

async function get(path, as = 'text') {
  const response = await fetch(SOURCE + path, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response[as]();
}

/**
 * These files come from the internet and end up served by the site, so refuse
 * anything that could run or phone home: scripts, event handlers, embedded
 * HTML, and references to anything outside the file itself.
 */
function assertInert(svg, name) {
  const problems = [
    [/<script/i, 'a <script>'],
    [/\son\w+\s*=/i, 'an event handler'],
    [/<foreignObject/i, 'a <foreignObject>'],
    [/(?:href|src)\s*=\s*["'](?!#)/i, 'an external reference'],
    [/url\(\s*["']?(?!#)/i, 'an external url()'],
    [/<!ENTITY|<!DOCTYPE[^>]*\[/i, 'an entity declaration'],
  ].filter(([pattern]) => pattern.test(svg));
  if (problems.length) {
    throw new Error(`${name}: refusing a file with ${problems.map(([, what]) => what).join(', ')}`);
  }
  if (!/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(svg)) throw new Error(`${name}: not an SVG`);
}

/** True when every colour in the file is near-black: it would vanish on a dark card. */
function isAllDark(svg) {
  if (/currentColor|<(?:linear|radial)Gradient/i.test(svg)) return false;
  const colors = [
    ...svg.matchAll(/(?:fill|stroke|stop-color)\s*[=:]\s*["']?(#[0-9a-f]{3,8})\b/gi),
  ].map(([, hex]) => hex);
  // No colour stated at all means the SVG default, which is black.
  if (colors.length === 0) return true;
  return colors.every((hex) => {
    const full = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1, 7);
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
  });
}

const index = await get('/api/icons-full.json', 'json');
const entries = new Map(
  (Array.isArray(index) ? index : index.icons).map((icon) => [icon.slug, icon]),
);

const outDir = new URL('../public/img/tools/', import.meta.url);
mkdirSync(outDir, { recursive: true });
for (const file of readdirSync(outDir)) rmSync(new URL(file, outDir));

const icons = {};

for (const [tool, { icon, variant, invert }] of Object.entries(LOGOS)) {
  const entry = entries.get(icon);
  if (!entry) throw new Error(`theSVG has no icon "${icon}" (for ${tool})`);
  const chosen = [variant, 'dark', 'default'].find((name) => name && entry.variants[name]);
  const svg = await get(entry.variants[chosen]);
  assertInert(svg, `${icon}/${chosen}`);
  writeFileSync(new URL(`${tool}.svg`, outDir), svg.trim() + '\n');
  icons[tool] = {
    invert: invert ?? isAllDark(svg),
    source: `${icon}/${chosen}`,
    license: entry.license,
  };
}

for (const [tool, { color, body }] of Object.entries(GLYPHS)) {
  writeFileSync(
    new URL(`${tool}.svg`, outDir),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>\n`,
  );
  icons[tool] = { invert: false, source: 'drawn for this site', license: 'own work' };
}

const sorted = Object.fromEntries(Object.entries(icons).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(
  new URL('../src/app/sections/tool-icons.data.ts', import.meta.url),
  `// Generated by scripts/gen-tool-icons.mjs. Do not edit by hand.\n` +
    `/**\n * Tools that have a logo at public/img/tools/<slug>.svg.\n` +
    ` * \`invert\`: the logo is plain black and has to be inverted on the dark cards.\n` +
    ` * \`source\` and \`license\` record where each file came from (theSVG, thesvg.org).\n */\n` +
    `export const TOOL_ICONS: Readonly<\n  Record<string, { invert: boolean; source: string; license: string }>\n> = ${JSON.stringify(sorted, null, 2)};\n`,
);

const inverted = Object.entries(icons)
  .filter(([, icon]) => icon.invert)
  .map(([tool]) => tool);
console.log(
  `${Object.keys(icons).length} tool icons written` +
    (inverted.length ? `; inverted: ${inverted.join(', ')}` : ''),
);
