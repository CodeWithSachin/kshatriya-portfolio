/**
 * Renders public/favicon.svg (sun crest) into:
 *  - public/favicon.ico        (16 + 32 + 48, multi-size)
 *  - public/apple-touch-icon.png (180×180)
 *
 *   node scripts/gen-favicon.mjs
 */
import { Resvg } from '@resvg/resvg-js';
import pngToIco from 'png-to-ico';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const svg = readFileSync(join(root, 'public', 'favicon.svg'), 'utf8');

const png = (size) =>
  new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();

const ico = await pngToIco([png(16), png(32), png(48)]);
writeFileSync(join(root, 'public', 'favicon.ico'), ico);
writeFileSync(join(root, 'public', 'apple-touch-icon.png'), png(180));

console.log(`✓ favicon.ico (${(ico.length / 1024).toFixed(1)} KB) + apple-touch-icon.png`);
