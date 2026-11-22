/**
 * One-shot pipeline for raw assets dropped into public/ (plan §6 / ASSET-PRODUCTION.md):
 *  - PNGs → resized webp in public/img/
 *  - tiger.mp4 / drishti*.mp4 → 32 webp frames each in public/frames/<name>/
 *  - raw sources moved to assets-src/ (kept out of the deployed bundle)
 *
 *   node scripts/process-assets.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import ffmpeg from 'ffmpeg-static';

const root = new URL('..', import.meta.url).pathname;
const pub = join(root, 'public');
const src = join(root, 'assets-src');
mkdirSync(src, { recursive: true });

const info = (f) => sharp(f).metadata();

// ---------- 1 · stills → webp ------------------------------------------------
const stills = [
  ['portrait-warrior 1.png', 'img/portrait-warrior.webp', 1600],
  ['portrait-modern 1.png', 'img/portrait-modern.webp', 1600],
  ['portrait-depth.png', 'img/portrait-depth.webp', 1600],
  ['talwar 1.png', 'img/talwar.webp', 900],
  ['mask-ganesha 1.png', 'img/mask-ganesha.webp', 1400],
  ['mask-nandi 1.png', 'img/mask-nandi.webp', 1400],
  ['mask-eagle 1.png', 'img/mask-eagle.webp', 1400],
];

for (const [from, to, maxW] of stills) {
  const inPath = join(pub, from);
  if (!existsSync(inPath)) {
    console.log(`· skip (missing): ${from}`);
    continue;
  }
  const meta = await info(inPath);
  const outPath = join(pub, to);
  await sharp(inPath)
    .resize({ width: Math.min(maxW, meta.width ?? maxW), withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(outPath);
  const out = await info(outPath);
  console.log(
    `✓ ${to}  ${meta.width}×${meta.height} → ${out.width}×${out.height}  (${((out.size ?? 0) / 1024).toFixed(0)} KB)`,
  );
  renameSync(inPath, join(src, from));
}

// ---------- 2 · videos → 32 frames -------------------------------------------
function probe(file) {
  try {
    execFileSync(ffmpeg, ['-i', file], { stdio: 'pipe' });
  } catch (e) {
    const s = e.stderr.toString();
    const d = s.match(/Duration: (\d+):(\d+):(\d+\.\d+)/);
    const r = s.match(/, (\d{2,5})x(\d{2,5})[ ,]/);
    return {
      dur: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0,
      w: r ? +r[1] : 0,
      h: r ? +r[2] : 0,
    };
  }
  return { dur: 0, w: 0, h: 0 };
}

async function extract(video, outDir, scaleW, count = 32) {
  const tmp = join(root, 'tmp-frames');
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const { dur, w, h } = probe(video);
  const fps = (count + 1) / Math.max(0.5, dur); // aim ≥count, trim
  execFileSync(
    ffmpeg,
    [
      '-i',
      video,
      '-vf',
      `fps=${fps.toFixed(4)},scale=${Math.min(scaleW, w)}:-2`,
      '-y',
      join(tmp, 'f%04d.png'),
    ],
    { stdio: 'pipe' },
  );

  const pngs = readdirSync(tmp)
    .filter((f) => f.endsWith('.png'))
    .sort()
    .slice(0, count);
  mkdirSync(join(pub, outDir), { recursive: true });
  // clear old placeholder frames
  for (const f of readdirSync(join(pub, outDir))) rmSync(join(pub, outDir, f));
  let i = 1;
  let total = 0;
  for (const f of pngs) {
    const out = join(pub, outDir, `f${String(i).padStart(2, '0')}.webp`);
    await sharp(join(tmp, f)).webp({ quality: 72 }).toFile(out);
    total += (await info(out)).size ?? 0;
    i++;
  }
  rmSync(tmp, { recursive: true, force: true });
  console.log(
    `✓ ${outDir}: ${pngs.length} frames from ${video.split('/').pop()} (${w}×${h}, ${dur.toFixed(2)}s) — ${(total / 1024).toFixed(0)} KB total`,
  );
}

const tiger = join(pub, 'tiger.mp4');
if (existsSync(tiger)) {
  await extract(tiger, 'frames/navarasa', 960);
  renameSync(tiger, join(src, 'tiger.mp4'));
}

// talwar: 48 frames — the slash chapter has the longest scrub (≈500vh)
const talwar = join(pub, 'talwar.mp4');
if (existsSync(talwar)) {
  await extract(talwar, 'frames/talwar', 900, 48);
  renameSync(talwar, join(src, 'talwar.mp4'));
}

// two drishti takes → prefer the wider aspect; tie → the larger file
const takes = ['drishti.mp4', 'drishti1.mp4']
  .map((f) => join(pub, f))
  .filter(existsSync)
  .map((f) => ({ f, ...probe(f) }))
  .sort((a, b) => b.w / b.h - a.w / a.h || 0);
if (takes.length) {
  await extract(takes[0].f, 'frames/drishti', 1400);
  for (const t of ['drishti.mp4', 'drishti1.mp4']) {
    if (existsSync(join(pub, t))) renameSync(join(pub, t), join(src, t));
  }
  console.log(`  (picked ${takes[0].f.split('/').pop()}; both takes moved to assets-src/)`);
}

console.log('done.');
