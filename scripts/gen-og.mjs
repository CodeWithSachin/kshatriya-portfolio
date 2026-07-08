/**
 * Renders public/og.png (1200×630) from an inline SVG — plan Phase 9.
 *   node scripts/gen-og.mjs
 */
import { Resvg } from '@resvg/resvg-js';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const root = new URL('..', import.meta.url).pathname;

// Right panel: the real warrior portrait if present, else the sun crest.
const portraitPath = join(root, 'public', 'img', 'portrait-warrior.webp');
let rightPanel = `
  <g transform="translate(880 315)" opacity="0.9">
    <circle r="150" fill="#c21b2e"/>
    <circle r="150" fill="none" stroke="#c9a24b" stroke-width="7"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M0 -235 L26 -140 0 -164 -26 -140 Z" fill="#f4771f" transform="rotate(${i * 30})"/>`).join('')}
  </g>`;

if (existsSync(portraitPath)) {
  const img = sharp(portraitPath).resize({ height: 630 });
  const buf = await img.png().toBuffer();
  const meta = await sharp(buf).metadata();
  const w = meta.width ?? 472;
  const x = 1200 - w;
  rightPanel = `
  <image href="data:image/png;base64,${buf.toString('base64')}" x="${x}" y="0" width="${w}" height="630"/>
  <rect x="${x}" y="0" width="${Math.round(w * 0.45)}" height="630" fill="url(#fade)"/>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0a0a0a"/>
      <stop offset="1" stop-color="#0a0a0a" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#0a0a0a"/>
  ${rightPanel}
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
const out = join(root, 'public', 'og.png');
writeFileSync(out, png);
console.log(`✓ og.png (${(png.length / 1024).toFixed(0)} KB)`);
