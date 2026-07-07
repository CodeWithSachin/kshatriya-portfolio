/**
 * Renders public/og.png (1200×630) from an inline SVG — plan Phase 9.
 *   node scripts/gen-og.mjs
 */
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0a0a0a"/>
  <!-- sun crest, right side -->
  <g transform="translate(880 315)" opacity="0.9">
    <circle r="150" fill="#c21b2e"/>
    <circle r="150" fill="none" stroke="#c9a24b" stroke-width="7"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M0 -235 L26 -140 0 -164 -26 -140 Z" fill="#f4771f" transform="rotate(${i * 30})"/>`).join('')}
    <path d="M-58 -22 q28 -22 56 -4 M2 -26 q28 -18 56 4" stroke="#1a0505" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M-46 52 q46 34 92 0" stroke="#1a0505" stroke-width="10" fill="none" stroke-linecap="round"/>
  </g>
  <!-- rule -->
  <rect x="80" y="150" width="56" height="6" fill="#c21b2e"/>
  <text x="80" y="130" font-family="Georgia, serif" font-size="26" letter-spacing="12" fill="#f4771f">क्षत्रिय · V.S. 2083</text>
  <!-- name -->
  <text x="76" y="300" font-family="Georgia, serif" font-size="120" font-weight="bold" fill="#f7f2e7">SACHIN</text>
  <text x="76" y="420" font-family="Georgia, serif" font-size="120" font-weight="bold" fill="none" stroke="#c21b2e" stroke-width="3">SINGH</text>
  <!-- role -->
  <text x="80" y="490" font-family="Georgia, serif" font-size="30" fill="#efe7d6" opacity="0.85">Senior Software Engineer — Angular · SSR · Motion</text>
  <text x="80" y="545" font-family="Georgia, serif" font-size="24" letter-spacing="6" fill="#c9a24b">FRONTEND AS KṢĀTRA-DHARMA · BENGALURU</text>
</svg>`;

const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
const out = join(new URL('..', import.meta.url).pathname, 'public', 'og.png');
writeFileSync(out, png);
console.log(`✓ og.png (${(png.length / 1024).toFixed(0)} KB)`);
