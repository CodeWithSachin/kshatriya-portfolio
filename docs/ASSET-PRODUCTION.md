# Asset Production Pack

Every placeholder in the site, with paste-ready generation prompts, exact output specs,
processing commands, and the code touchpoints for the swap. Produce in this order —
portraits first (they define the visual identity), frames last (most iteration).

**Global consistency rules**

- One character across both portraits: in Midjourney use `--cref <warrior-image-url>` when
  generating the bandhgala shot (or reuse the seed in Flux). A real photoshoot beats AI here.
- Keep one lighting language everywhere: black void background, strong saffron-red rim light
  from the left, soft gold fill. Paste the same "LIGHTING" sentence into every prompt.
- Upscale finals with Magnific/Topaz before compressing.
- Convert with cwebp: `cwebp -q 80 in.png -o out.webp` (frames: `-q 70`).

---

## 1 · Hero portraits (the identity)

| Spec             | Value                                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| Files            | `public/img/portrait-warrior.webp`, `public/img/portrait-modern.webp`                                                 |
| Size             | 1600×2000 (4:5), webp q80, ≤350KB each                                                                                |
| Code touchpoints | `src/app/app.html` (three `src` paths on `<app-portrait-shader>`), `src/app/core/preload.service.ts` (manifest paths) |

**Warrior prompt (Midjourney v7 / Flux):**

> Editorial studio portrait of an Indian man, chest-up, facing camera dead-on. Black
> char-aina chest armor over black angarkha, deep kesariya saffron safa (Rajasthani turban),
> ornate iron war mask covering the upper face (Mehrangarh armory style), curved talwar and
> dhal shield crossed on his back. LIGHTING: pure black background, dramatic saffron-red rim
> light from the left, faint gold fill, cinematic contrast. Hyperreal skin and metal texture,
> 85mm lens, f/2.8. --ar 4:5 --style raw

**Bandhgala prompt (same face — use `--cref` / seed):**

> Same man, same framing, same iron war mask and kesariya safa. Now wearing a tailored black
> bandhgala (Jodhpuri suit) with gold buttons, white pocket square. Same LIGHTING sentence.
> --ar 4:5 --style raw --cref <warrior-url>

## 2 · Depth map

| Spec | Value                                                                                                                                                                          |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| File | `public/img/portrait-depth.webp` — grayscale, same 1600×2000                                                                                                                   |
| Tool | [Depth-Anything V2 on Hugging Face](https://huggingface.co/spaces/depth-anything/Depth-Anything-V2) — upload the **warrior** portrait, download the depth PNG, convert to webp |

White = near (face), black = far. No prompt needed.

## 3 · Talwar fist (slash chapter)

| Spec | Value                                                                                                                   |
| ---- | ----------------------------------------------------------------------------------------------------------------------- |
| File | `public/img/talwar.webp` (PNG with alpha → webp), ~600×1600 vertical                                                    |
| Code | `src/app/sections/slash.ts` (one `src`); rotation origin is the grip (~18% from top) — keep the fist in the upper fifth |

> Photoreal render, isolated on black: a battle-worn fist gripping a talwar hilt vertically,
> blade pointing down. Steel kada bracelet on the wrist, blood-flecked knuckles, disc pommel
> with gold inlay, long curved blade with a thin red light streak along the edge. Same
> LIGHTING sentence. --ar 3:8 --style raw

## 4 · Navarasa tiger frames (32)

| Spec  | Value                                                                          |
| ----- | ------------------------------------------------------------------------------ |
| Files | `public/frames/navarasa/f01.webp … f32.webp`, 1200×1200, q70, ≤80KB each       |
| Code  | `src/app/sections/navarasa.ts` — change `.svg` → `.webp` in the `frames` array |

**Step 1 — base still:**

> Rajasthani miniature ink painting on ivory paper: a royal Bengal tiger seated in profile,
> its stripes flowing upward into nine long calligraphic brushstroke tails, a large flat
> kesariya-orange sun disc behind its head, sparse gold-leaf accents. Elegant negative space,
> museum quality. --ar 1:1

**Step 2 — animate (Kling / Runway Gen-4, 4s):**

> Slow, deliberate ink animation: the nine brushstroke tails grow and unfurl one by one,
> small diya flames ignite at the tail tips, red marigold petals scatter across the
> composition, a toran arch fades in at the base. Camera static. Ink-wash style preserved.

**Step 3 — extract + compress:**

```bash
ffmpeg -i tiger.mp4 -vf "fps=8,scale=1200:-1" tmp/f%04d.png
# pick the best 32, renumber f01..f32, then:
for f in tmp/f*.png; do cwebp -q 70 "$f" -o "public/frames/navarasa/$(basename ${f%.png}).webp"; done
```

## 5 · Drishti eye frames (32)

| Spec  | Value                                                                   |
| ----- | ----------------------------------------------------------------------- |
| Files | `public/frames/drishti/f01.webp … f32.webp`, 1600×900, q70, ≤150KB each |
| Code  | `src/app/sections/drishti.ts` — `.svg` → `.webp`                        |

**Base still:**

> Extreme macro close-up of an Indian man's eyes, kohl-lined, filling a cinematic 16:9 frame.
> Website interfaces and code editors reflected in the irises. Dark moody grade, black
> background. Hyperdetailed lashes and skin. --ar 16:9 --style raw

**Animate (4s):** slow push-in toward the eyes; irises gradually shift from natural brown to
saffron then deep sindoor red; reflections flicker like scrolling websites. Camera dolly only.

Same ffmpeg/cwebp pipeline, `scale=1600:-1`.

## 6 · Journey masks (3)

| Spec  | Value                                                                                       |
| ----- | ------------------------------------------------------------------------------------------- |
| Files | `public/img/mask-ganesha.webp`, `mask-nandi.webp`, `mask-eagle.webp` — 1200×1600 (3:4), q80 |
| Code  | `src/app/sections/journey.ts` — `srcs` array                                                |

One template, three subjects — keep the LIGHTING sentence identical so the morph feels like
one sculpture changing:

> Museum-grade sculptural bust portrait of **[SUBJECT]**, centered, chest-up, facing camera.
> Carved obsidian-and-gold treatment, fine surface detail. Same LIGHTING sentence. --ar 3:4 --style raw

- [SUBJECT 1 — Mumbai]: "Lord Ganesha with an ornate crown, one broken tusk (ekadanta), trunk sweeping left, red tilak"
- [SUBJECT 2 — Bengaluru]: "Nandi the sacred bull, polished black basalt like the Basavanagudi temple idol, garland of red flowers, bronze temple bell"
- [SUBJECT 3 — USA]: "a bald eagle, white head feathers rendered like carved marble, golden beak and eye"

## 7 · Theme audio

| Spec | Value                                                                        |
| ---- | ---------------------------------------------------------------------------- |
| File | `public/audio/theme.mp3` — ≤1.5MB, clean loop point, ~90–120s                |
| Code | none — `AudioService` already points at it; the toggle appears automatically |

**Suno/Udio prompt:**

> Cinematic Rajasthani war meditation, instrumental. A lone ravanahatta melody over slow deep
> nagada war drums, sparse sarangi swells, dark and restrained, ambient tanpura drone.
> No vocals. Loopable, consistent intensity. 100 BPM.

Royalty-free alternative: search Pixabay Music / Artlist for "Rajasthani cinematic",
"ravanahatta", or "Indian war drums ambient".

## 8 · Optional upgrades

- **Sun crest / talwar / favicon**: current hand-drawn SVGs are shippable; regenerate only if
  you want painted texture (same prompts style as §6, "Mewar Suryavansha sun face emblem").
- **OG image**: after portraits exist, rebuild `public/og.png` with the real warrior photo
  (edit `scripts/gen-og.mjs` to embed it), and set the absolute URL in `src/index.html`.

---

## Swap checklist

| #   | Asset              | Target file(s)                | Code to touch                              |
| --- | ------------------ | ----------------------------- | ------------------------------------------ |
| 1   | Warrior portrait   | `img/portrait-warrior.webp`   | `app.html` srcA + `preload.service.ts`     |
| 2   | Bandhgala portrait | `img/portrait-modern.webp`    | `app.html` srcB + `preload.service.ts`     |
| 3   | Depth map          | `img/portrait-depth.webp`     | `app.html` srcDepth + `preload.service.ts` |
| 4   | Talwar fist        | `img/talwar.webp`             | `sections/slash.ts` img src                |
| 5   | Tiger frames ×32   | `frames/navarasa/f01–32.webp` | `sections/navarasa.ts` extension           |
| 6   | Eye frames ×32     | `frames/drishti/f01–32.webp`  | `sections/drishti.ts` extension            |
| 7   | Masks ×3           | `img/mask-*.webp`             | `sections/journey.ts` srcs                 |
| 8   | Audio              | `audio/theme.mp3`             | none                                       |

After each swap: `npx ng build` and scroll the chapter. Delete the replaced `.svg`
placeholders once everything looks right.
