/**
 * Luma-keys a frame sequence: pixels near black become transparent
 * (soft knee preserves anti-aliased edges). h264 sources can't carry
 * alpha, so this bakes true transparency into the webp frames instead
 * of relying on mix-blend tricks.
 *
 *   node scripts/key-frames.mjs frames/talwar [low=10] [high=52]
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const rel = process.argv[2] ?? 'frames/talwar';
const LOW = Number(process.argv[3] ?? 10);
const HIGH = Number(process.argv[4] ?? 52);

const dir = join(new URL('..', import.meta.url).pathname, 'public', rel);
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.webp'))
  .sort();

const smooth = (v) => {
  const t = Math.min(1, Math.max(0, (v - LOW) / (HIGH - LOW)));
  return t * t * (3 - 2 * t);
};

let total = 0;
for (const f of files) {
  const p = join(dir, f);
  const img = sharp(p);
  const { width, height } = await img.metadata();
  const rgb = await img.removeAlpha().raw().toBuffer();

  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) {
    const r = rgb[i],
      g = rgb[i + 1],
      b = rgb[i + 2];
    rgba[j] = r;
    rgba[j + 1] = g;
    rgba[j + 2] = b;
    rgba[j + 3] = Math.round(smooth(Math.max(r, g, b)) * 255);
  }

  const out = await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 80 })
    .toBuffer();
  await sharp(out).toFile(p);
  total += out.length;
}
console.log(`✓ keyed ${files.length} frames in ${rel} (${(total / 1024).toFixed(0)} KB total)`);
