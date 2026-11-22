/**
 * Generates placeholder frame sequences (32 SVGs each) for the
 * Navarasa (tiger) and Drishti (eyes) chapters — plan §6.2.
 * Replace with real AI-video-derived webp frames later; same filenames.
 *
 *   node scripts/gen-frames.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const N = 32;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const hex = (a, b, t) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return (
    '#' +
    pa
      .map((v, i) =>
        Math.round(lerp(v, pb[i], t))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};

// ---------------------------------------------------------------- navarasa
function navarasaFrame(t) {
  const sunCy = lerp(310, 225, t);
  const sunR = lerp(78, 115, t);
  let tails = '';
  for (let k = 0; k < 9; k++) {
    const vis = clamp01((t * 1.2 - k / 9) * 6);
    if (vis <= 0) continue;
    const a = -80 + k * 20; // fan angle
    const len = lerp(120, 235, clamp01(t * 1.2 - k / 9));
    tails += `<g transform="rotate(${a} 450 585)" opacity="${vis.toFixed(2)}">
      <path d="M450 585 Q ${450 + len * 0.25} ${585 - len * 0.7}, 450 ${585 - len}"
            fill="none" stroke="#1c1917" stroke-width="${lerp(24, 13, k / 8)}" stroke-linecap="round"/>
      ${t > 0.5 ? `<ellipse cx="450" cy="${585 - len - 8}" rx="9" ry="14" fill="#f4771f" opacity="${clamp01((t - 0.5) * 2.2).toFixed(2)}"/>` : ''}
    </g>`;
  }
  let petals = '';
  const pv = clamp01((t - 0.68) / 0.32);
  if (pv > 0) {
    for (let p = 0; p < 14; p++) {
      const px = 200 + ((p * 137) % 500);
      const py = 240 + ((p * 89) % 420) + (1 - pv) * 60;
      petals += `<ellipse cx="${px}" cy="${py}" rx="7" ry="4" fill="#c21b2e" opacity="${(pv * 0.7).toFixed(2)}" transform="rotate(${p * 40} ${px} ${py})"/>`;
    }
  }
  const toran = clamp01((t - 0.85) / 0.15);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">
  <circle cx="450" cy="${sunCy.toFixed(1)}" r="${sunR.toFixed(1)}" fill="#f4771f" opacity="0.92"/>
  ${tails}
  <g>
    <circle cx="450" cy="470" r="72" fill="#f7f2e7" stroke="#1c1917" stroke-width="7"/>
    <path d="M398 425 l-20 -34 l38 12 Z M502 425 l20 -34 l-38 12 Z" fill="#1c1917"/>
    <path d="M420 460 q12 -10 24 0 M456 460 q12 -10 24 0" stroke="#1c1917" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M436 500 q14 10 28 0" stroke="#c21b2e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M405 435 q-14 -6 -22 4 M495 435 q14 -6 22 4 M410 480 q-16 8 -18 20 M490 480 q16 8 18 20"
          stroke="#1c1917" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>
  ${petals}
  ${
    toran > 0
      ? `<g opacity="${toran.toFixed(2)}" stroke="#8b0f1d" stroke-width="8" fill="none">
    <path d="M330 850 V 760 M570 850 V 760 M305 765 H 595 M320 738 H 580"/>
  </g>`
      : ''
  }
</svg>`;
}

// ---------------------------------------------------------------- drishti
function drishtiFrame(t) {
  const scale = lerp(1, 1.62, t);
  const iris =
    t < 0.5 ? hex('#efe7d6', '#f4771f', t * 2) : hex('#f4771f', '#c21b2e', (t - 0.5) * 2);
  const pupil = lerp(13, 27, t);
  const glow = (0.25 + 0.45 * t).toFixed(2);
  const eye = (cx) => `
    <g>
      <path d="M${cx - 150} 450 Q ${cx} ${450 - 92}, ${cx + 150} 450 Q ${cx} ${450 + 92}, ${cx - 150} 450 Z"
            fill="#16100c" stroke="#efe7d6" stroke-width="5"/>
      <circle cx="${cx}" cy="450" r="52" fill="${iris}"/>
      <circle cx="${cx}" cy="450" r="${pupil.toFixed(1)}" fill="#0a0a0a"/>
      <rect x="${cx - 30}" y="425" width="22" height="14" rx="2" fill="#f7f2e7" opacity="${glow}" transform="skewX(-12)"/>
      <rect x="${cx + 6}" y="438" width="14" height="9" rx="2" fill="#f7f2e7" opacity="${(glow * 0.8).toFixed(2)}" transform="skewX(-12)"/>
      <path d="M${cx - 150} 450 Q ${cx} ${450 + 92}, ${cx + 150} 450" fill="none" stroke="#0a0a0a" stroke-width="14" stroke-linecap="round"/>
      <path d="M${cx - 158} 444 Q ${cx} ${450 + 104}, ${cx + 158} 444" fill="none" stroke="#1c1917" stroke-width="6" stroke-linecap="round"/>
      <path d="M${cx - 140} ${450 - 74} Q ${cx} ${450 - 128}, ${cx + 140} ${450 - 74}" fill="none" stroke="#1c1917" stroke-width="16" stroke-linecap="round"/>
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <rect width="1600" height="900" fill="#0a0a0a"/>
  <g transform="translate(800 450) scale(${scale.toFixed(3)}) translate(-800 -450)">
    <ellipse cx="800" cy="450" rx="640" ry="330" fill="#160d0a" opacity="0.65"/>
    ${eye(520)}
    ${eye(1080)}
    <path d="M775 430 q25 -18 50 0 l-12 96 q-13 10 -26 0 Z" fill="#20140f" opacity="0.85"/>
  </g>
  <rect width="1600" height="900" fill="url(#v)" opacity="0.55"/>
  <defs><radialGradient id="v" cx="50%" cy="50%" r="70%">
    <stop offset="55%" stop-color="#0a0a0a" stop-opacity="0"/>
    <stop offset="100%" stop-color="#0a0a0a"/>
  </radialGradient></defs>
</svg>`;
}

// ---------------------------------------------------------------- write
const root = new URL('..', import.meta.url).pathname;
for (const [name, fn] of [
  ['navarasa', navarasaFrame],
  ['drishti', drishtiFrame],
]) {
  const dir = join(root, 'public', 'frames', name);
  mkdirSync(dir, { recursive: true });
  for (let i = 0; i < N; i++) {
    writeFileSync(join(dir, `f${String(i + 1).padStart(2, '0')}.svg`), fn(i / (N - 1)));
  }
  console.log(`✓ ${name}: ${N} frames`);
}
