# Rajput Warrior Portfolio — Full Analysis & Rebuild Plan (Angular v22)

Reference: [mina-massoud.com](https://mina-massoud.com/) · Analyzed live in browser, July 2026
Goal: recreate the same cinematic chapter-scroll experience as **your** portfolio with a **Rajput warrior / Sanskrit** identity (in place of the original's samurai/Japanese layer), built with **Angular v22 + Tailwind CSS**, with GSAP and motion.dev integrated as reusable Angular libraries (`ng generate library`), including a plan for producing all assets.

> **Skill workflow**: before scaffolding, follow the Angular skill's _Creating New Projects_ execution rules (explicit version requested → `npx @angular/cli@22`); for all architecture decisions follow the _angular-developer_ guidelines (signals-first, `inject()`, `afterRenderEffect` for third-party DOM, native CSS animations over legacy DSL, Vitest, `ng build` after codegen).

> §1–4 describe the **original site as analyzed** (its Japanese layer intact — that's the factual reference). §4.5 maps every cultural element to its Rajput/Sanskrit counterpart; §5–10 plan **your** build.

> **Since this plan was written:** the Navarasa (tiger) and Drishti (eye) chapters were
> removed from the site, and the journey chapter's three masks were replaced by a real map
> (Mumbai → Bengaluru → the audience in the United States). The rows below are kept as the
> record of the original design.

---

## 1. What the site actually is

A single-page, chapter-based cinematic scroll experience (~24,000px tall, ≈30 viewport-heights). No sub-pages — the "pages" are 11 full-screen chapters connected by scroll-driven animation. Everything is driven by four systems:

1. **Smooth scroll** (Lenis) feeding **GSAP ScrollTrigger** timelines
2. **Scroll-scrubbed image sequences** drawn to `<canvas>` (32 frames each)
3. **WebGL shaders** (OGL) for the hero portrait reveal + transitions
4. **A design system**: dark `#0A0A0A` base, blood-red accent, cream light sections, serif display type, glyph ornamentation, falling petal particles

Original stack (confirmed from its bundles): **Vite (Rolldown) + vanilla TS + GSAP + ScrollTrigger + Lenis + Splitting.js + OGL + cal.com embed + GA4**. 9 canvases, 1 audio track, ~120+ image assets.

---

## 2. Global systems (present on every chapter)

| System                  | Behavior                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Preloader**           | Full-screen dark scene, falling petal particles (canvas), 000→100% counter in giant serif digits (rolling digit animation), "ASSEMBLING SHADERS · PORTRAIT" microcopy, progress hairline, then "TAP TO ENTER · AUDIO ON FOR FULL EXPERIENCE". Click enters the site and starts audio. Preloads fonts, portraits, and all frame sequences (heavy — takes 30s+ on slow networks; see §8 for a better budget). |
| **Audio**               | Looping instrumental theme (`<audio>`), toggle button bottom-left, off until user enters.                                                                                                                                                                                                                                                                                                                   |
| **Chapter rail** (left) | Vertical numerals with labels (HERO/ABOUT/NUMBERS/…/BOOK). Active chapter highlights as you scroll; anchors jump per chapter.                                                                                                                                                                                                                                                                               |
| **Header**              | Logo "NAME · PORTFOLIO + build tag" top-left; hamburger top-right.                                                                                                                                                                                                                                                                                                                                          |
| **Menu overlay**        | Full-screen panel: "INDEX", giant serif italic links HOME/ABOUT/WORK/INSPO/CONTACT with numerals + 00–04 chapter numbers, "AVAILABLE FOR WORK · 2026", dimmed topo-map background. Staggered link reveal; Escape/X closes.                                                                                                                                                                                  |
| **Awwwards rail**       | "w." badge + vertical "Honors" tab pinned mid-left.                                                                                                                                                                                                                                                                                                                                                         |
| **Petals**              | Petal particles (procedural SVG sprites) drift continuously over the preloader and hero.                                                                                                                                                                                                                                                                                                                    |
| **Scroll progress**     | Thin red progress bar at the very top during pinned sequences.                                                                                                                                                                                                                                                                                                                                              |
| **Theme switching**     | Chapters alternate dark → light (Numbers/how-I-work chapters are cream) → dark. Driven per-section, not global toggle.                                                                                                                                                                                                                                                                                      |
| **Micro-detail**        | Film-grain noise overlay (inline SVG feTurbulence data-URIs), pattern backgrounds, dotted rules, corner brackets, script glyphs everywhere.                                                                                                                                                                                                                                                                 |

---

## 3. Chapter-by-chapter breakdown (original behavior = your template)

### CH 00 — Hero (`#hero`)

- Full-screen masked-warrior portrait centered; giant outlined name across the bottom; two diagonal red ribbons crossing in an X behind the portrait, each an infinite **marquee** of slogans with glyph separators; "Available for work · 2026" + "HOVER TO REVEAL" vertical labels right.
- **Portrait (the signature effect)**: OGL WebGL plane with two textures — warrior and modern outfit, same face/mask/framing. The cursor drives a **noise-based dissolve reveal** (organic ink-edge boundary from a baked noise texture); a **depth map** adds subtle mouse-parallax tilt. Red rim-light in both textures.

### CH 01 — Manifesto (`#ch-manifesto`)

- Label row "— MANIFESTO / SO… WHY WILL YOU HIRE ME?"; giant "01" outline watermark; circular ornament.
- "What pulled me in." serif heading + huge italic pull-quote revealing **word-by-word on scroll scrub**, key phrases in red italic; signature line.

### CH 01.5 — Sword Slash (`#samurai-slash` in original) — pinned cinematic

- Black scene, falling snow/ash particles, layered ghost-words ("FEAR × TREMBLE × DREAD × FLINCH") sliding at different parallax speeds; red mid-layer band ("GO ANYWAY" + warrior-code glyphs); bottom italic strip "the hand will shake · the heart will not".
- A photoreal **bloodied fist gripping a sword** descends/rotates through the frame on scroll (single high-res render, transformed).
- A courage quote advances line-by-line with scroll, key words in red serif (original: Marianne Williamson's "Our deepest fear…", 6 lines + attribution).

### CH 02 — About (`#ch-about`)

- "I AM STILL ALIVE." in huge red **outline** caps; "02" watermark; bio paragraphs with red highlights; spec table with dotted leaders (LOCATION/ROLE/YEARS/STATUS + script annotations, red status dot).
- Background: large red **emblem illustration** transitioning sketch → filled on scroll (original: dragon).

### CH 03 — Numbers (`#ch-numbers`) — theme flips to cream

- 4 bordered stat cards, numbers **count up** on enter: **2** International Awards ("Still waiting for my Oscar."), **36+** Open-Source Contributions, **50+** Projects, **∞** Cups of Coffee (red infinity).

### CH 04 — How I Work (`#ch-kitsune` in original) — pinned 32-frame sequence, cream

- Center canvas plays an **ink-style spirit-animal illustration** through 32 scrubbed frames (original: nine-tailed fox → tails + floating glyphs → spirit-fire ignites → petals scatter + gate appears).
- Four "movements" of text swap around the canvas (alternating sides): glyph chip + small-caps label + display heading + short paragraph (Intelligence / Nine-X / Fire / Bridge — see §4.5 mapping).
- "NEXT · THE ROAD" divider.

### CH 05 — Countries (`#ch-countries`) — pinned mask morph, dark

- Full-height **mask portrait morph** between three lands you've worked in (original: Anubis→Liberty→Kangaroo), red glitch/chromatic dissolve between them; background pattern swaps per country; text blocks alternate sides (script tag, CHAPTER ONE/TWO/THREE, texture-filled country name, era tag + story paragraph); red progress bar on top.

### CH 06 — The Eye (`#ch-hitomi` in original) — pinned 32-frame sequence, dark

- Full-bleed canvas: extreme close-up of **eyes with UI screens reflected in the irises**; camera pushes in across 32 frames while the irises turn red.
- Four reflections swap as overlays: Reflect ("EVERYTHING PASSES THROUGH.") / Observe ("Watch the masters." — Awwwards · FWA · Dribbble · Linear · Vercel · Rauno) / Archive ("A LIBRARY BEHIND THE EYES.") / Forge ("Then I forge mine.").

### CH 07 — CTA (`#ch-cta`)

- Divider ornament; two giant outlined marquee rows ("SO NOW IS THE TIME" + glyphs) moving in opposite directions on scroll; red pill button "Are you ready to build something great together? ↗" → anchors to contact.

### CH 08 — Contact (`#ch-contact`)

- "BOOK A CALL / PICK A TIME"; "08" watermark; blurred red-silk background; "LET'S CREATE SOMETHING TOGETHER" giant serif; embedded **cal.com** iframe (dark, red accents) in corner-bracket frame + fallback link; contact rows EMAIL (large red serif) / LINKEDIN / GITHUB / INSTAGRAM with descriptions + ↗, dotted separators; footer bar "◎ NAME © 2026 / PORTFOLIO".

---

## 4. Interaction & technique inventory (what you're actually building)

| #   | Technique                            | Used in                                   | Implementation                                                                                           |
| --- | ------------------------------------ | ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1   | Smooth scroll + scrub                | everywhere                                | Lenis rAF loop → `ScrollTrigger.update`                                                                  |
| 2   | Section pinning                      | slash, how-I-work, countries, eye         | tall section + `position: sticky` inner stage (original uses sticky, not pin-spacers)                    |
| 3   | Canvas frame sequence (32f)          | how-I-work, eye                           | preloaded `ImageBitmap[]`, draw index = eased scroll progress                                            |
| 4   | WebGL cursor reveal + depth parallax | hero portrait                             | OGL plane, 2 textures + depth map + baked noise, uniforms `uMouse`, `uReveal`                            |
| 5   | WebGL/glitch crossfade morph         | countries masks                           | shader dissolve w/ chromatic offset (or CSS blend fallback)                                              |
| 6   | Particles                            | preloader/hero petals, slash snow         | lightweight canvas particle system, sprite pool                                                          |
| 7   | Infinite marquee                     | hero ribbons, CTA rows, slash ghost words | duplicated track + `xPercent` loop; scroll-linked speed/direction                                        |
| 8   | Split-text reveals                   | manifesto quote, headings                 | GSAP SplitText (3.13 rewrite: masking + a11y) words/chars, stagger + scrub — via ngx-gsap `split-reveal` |
| 9   | Quote line-swapping                  | slash                                     | timeline swaps absolutely-positioned lines on scroll thresholds                                          |
| 10  | Count-up stats                       | numbers                                   | GSAP `snap` number tween on enter                                                                        |
| 11  | Sketch→filled image crossfade        | about emblem, countries                   | two stacked images, opacity scrub                                                                        |
| 12  | Outline/stroke display text          | about, watermarks, CTA                    | `-webkit-text-stroke` / SVG text                                                                         |
| 13  | Texture-filled headings              | country names                             | `background-clip: text`                                                                                  |
| 14  | Rolling-digit counter                | preloader                                 | translateY digit columns                                                                                 |
| 15  | Active-chapter rail                  | global                                    | scroll spy per section                                                                                   |
| 16  | Overlay menu                         | global                                    | GSAP timeline (clip/slide + stagger links)                                                               |
| 17  | Audio toggle                         | global                                    | `<audio>` + persisted pref                                                                               |
| 18  | Hover micro-interactions             | contact rows, buttons, menu               | ngx-motion springs (underline/arrow/letter-spacing)                                                      |

---

## 4.5 Theme transposition — Samurai/Japanese → Rajput/Sanskrit

The design mechanics stay identical; only the cultural layer swaps. Every element has a precise counterpart:

### Identity & imagery

| Original                                               | Your version                                                                                                                                                     | Notes                                                                                                                                                                                        |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Samurai in black kimono, menpō half-mask, twin katanas | **Rajput kshatriya**: black angarkha/char-aina armor, **kesariya (saffron) safa**, **iron war mask** (Mehrangarh-armory style), **talwar + dhal shield** on back | Indian armories genuinely had iron battle masks — the hover-reveal mechanic survives. Alternative if masks feel off: bare face with tilak + full mustache, consistent across both portraits. |
| Modern portrait: western suit + tie                    | **Black bandhgala (Jodhpuri suit)**, same mask/safa                                                                                                              | Bandhgala keeps the reveal culturally continuous — royal Rajput formalwear.                                                                                                                  |
| Sakura petals (散華 sange)                             | **Marigold (genda) petals**, kesariya-orange                                                                                                                     | Preloader tag: "पुष्पवृष्टि PUSHPAVRISHTI · PETALS RAIN"                                                                                                                                         |
| Shamisen theme audio                                   | **Ravanahatta + sarangi melody over slow nagada war drums**                                                                                                      | Ravanahatta is the Rajasthani folk string instrument.                                                                                                                                        |
| Dragon emblem (sketch→filled)                          | **Mewar Suryavansha sun crest** (or armored tiger), sketch→filled                                                                                                | The sun-face is the iconic Rajput dynastic emblem.                                                                                                                                           |
| Nine-tailed kitsune fox (九尾の狐)                     | **Royal Bengal tiger in Rajasthani-miniature ink style**, stripes flowing into nine brushstrokes; kesariya sun disc behind                                       | "Nine tails" → **नवरस Navarasa** (the nine rasas of Indian aesthetics) — same "nine mastered facets" meaning.                                                                                |
| Fox-fire flames                                        | **Diya flames (jyoti)** appearing among the brushstrokes                                                                                                         |                                                                                                                                                                                              |
| Torii gate (final fox frames)                          | **Toran arch** or **chhatri** silhouette                                                                                                                         | Toran is the exact Indian cognate of torii.                                                                                                                                                  |
| Eye chapter (瞳 hitomi)                                | **दृष्टि Drishti** — kohl-lined eyes, UI reflections, irises turn kesariya-red                                                                                     |                                                                                                                                                                                              |
| Katana-fist render (slash chapter)                     | **Fist gripping a talwar/khanda hilt**, steel **kada** on the wrist, blood-flecked                                                                               |                                                                                                                                                                                              |
| Seigaiha wave pattern                                  | **Leheriya waves** (Rajasthani tie-dye motif)                                                                                                                    |                                                                                                                                                                                              |
| Topographic contour lines                              | **Jaali lattice** contours                                                                                                                                       |                                                                                                                                                                                              |
| Enso circle ornament                                   | **Sun mandala / lotus ring**                                                                                                                                     |                                                                                                                                                                                              |
| Country masks (Anubis/Liberty/Kangaroo)                | Same morph mechanic — masks match **your** three lands/eras                                                                                                      | Keep per-land background patterns.                                                                                                                                                           |

### Language layer (kanji → Sanskrit/Devanagari)

| Original                                                                                                                                            | Your version                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chapter numerals 零一二三四六七八                                                                                                                   | Devanagari **० १ २ ३ ४ ६ ७ ८** (rail labels: शून्य śūnya, एक eka, द्वि dvi, त्रि tri…)                                                                                                     |
| 侍の道 "way of the samurai" (slash band)                                                                                                            | **क्षात्रधर्म kṣātra-dharma** — "the warrior's dharma"                                                                                                                                    |
| Slogan glyphs: 決意 resolve · 覚悟 readiness · 魂 soul · 斬 cut · 無双 peerless · 覇王 overlord · 美学 aesthetics · 執念 tenacity · 孤高 lone pride | **निश्चय niścaya · प्रण praṇa (the Rajput vow) · आत्मन् ātman · खड्ग khaḍga · अद्वितीय advitīya · महाराणा mahārāṇā · रस rasa · तपस् tapas · स्वाभिमान svābhimāna**                             |
| "CODE LIKE A SAMURAI 斬"                                                                                                                            | "CODE LIKE A KSHATRIYA खड्ग"                                                                                                                                                            |
| "THE FUTURE WEARS A MASK 侍"                                                                                                                        | "THE FUTURE WEARS A MASK क्षत्रिय"                                                                                                                                                       |
| Four movements: 智 Chi Intelligence / 九 Kyū Nine Tails / 霊 Rei Fox-fire / 神 Shin Between Worlds                                                  | **बुद्धि Buddhi** — "READ THE UNWRITTEN." / **नवरस Navarasa** — "NINE RASAS, ONE HAND." / **ज्योति Jyoti** — "LIGHT THE CORRIDOR." / **सेतु Setu** (the bridge) — "CARRY IT ACROSS."        |
| Four reflections: 映 Reflect / 観 Observe / 蔵 Archive / 創 Forge                                                                                   | **प्रतिबिम्ब Pratibimba** / **साक्षी Sākṣī** (the witness) / **कोश Kośa** (treasury) / **सृष्टि Sṛṣṭi** (creation)                                                                          |
| Courage quote (Marianne Williamson)                                                                                                                 | Keep it, **or** Bhagavad Gita 2.3 — **क्लैब्यं मा स्म गमः पार्थ…** ("Yield not to unmanliness, O Pārtha…") revealed line-by-line Sanskrit + English — thematically perfect for fear→resolve. |
| "SO NOW IS THE TIME 今こそ" (CTA marquee)                                                                                                           | "SO NOW IS THE TIME **उत्तिष्ठत जाग्रत**" (uttiṣṭhata jāgrata — "Arise, awake", Kaṭha Upaniṣad)                                                                                           |
| 生きてる ("alive", about tag)                                                                                                                       | **जीवितोऽस्मि jīvito'smi** — "I am alive"                                                                                                                                               |
| 数字 numbers · 目次 index · 予約 booking · 連絡 contact · 永遠 eternal                                                                              | **सङ्ख्या saṅkhyā · अनुक्रम anukrama · संवाद saṁvāda · संपर्क samparka · अनन्त ananta**                                                                                                        |
| Build tag "M.26"                                                                                                                                    | **"V.S. 2083"** (Vikram Samvat year for 2026 CE) — or keep your initials + year                                                                                                        |

### Palette & type

| Token          | Original            | Your version                                                                                                                                                                       |
| -------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base           | ink `#0A0A0A`       | same                                                                                                                                                                               |
| Primary accent | blood red `#C21B2E` | **sindoor red** (same family) **+ kesariya saffron `#F4771F`** as second accent — kesariya is _the_ Rajput valor color; use it for glyph chips, flames, petal gradients, sun crest |
| Light sections | cream               | **ivory with gold-leaf accents** (miniature-painting vibe)                                                                                                                         |
| Display serif  | Harmond             | same (or Boska for cleaner license)                                                                                                                                                |
| Body           | Ranade (Fontshare)  | same — fittingly, by **Indian Type Foundry**                                                                                                                                       |
| Script font    | Noto Sans JP subset | **Tiro Devanagari Sanskrit** (Google Fonts, OFL — designed for classical Sanskrit) subset to the ~40 glyph-words used                                                              |

---

## 5. Tech stack — Angular v22 + Tailwind + animation libraries

Every animation engine here is framework-agnostic. Angular owns DOM structure and state; **GSAP** owns scroll-driven cinematics; **motion.dev** owns micro-interactions; both are wrapped as **workspace libraries** so the integration code is reusable and testable in isolation.

### Core

| Concern            | Choice                                                                                                     | Notes                                                                                                                                                                                                                                                                                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework          | **Angular v22** (current stable, May 2026)                                                                 | Zoneless is the **default** (no Zone.js), `OnPush` is the default CD strategy, Signal Forms + Angular Aria + async signals (`resource`) stable, selectorless components, Vitest default test runner, TypeScript 6 required.                                                                                                                          |
| Rendering          | **Per-route rendering strategies** (v22 router) — prerender (SSG) the single route                         | Crawlable HTML/meta like the original. All canvas/WebGL guarded behind `afterNextRender` / `isPlatformBrowser`.                                                                                                                                                                                                                                      |
| Styling            | **Tailwind CSS v4** via `ng add tailwindcss`                                                               | Automated setup (installs `tailwindcss`, `@tailwindcss/postcss`, `postcss`, adds `@import 'tailwindcss'`). Define the design system in `@theme` tokens (ink/sindoor/kesariya/gold/ivory, font families, easings). Bespoke bits (grain overlay, text-stroke, leheriya/jaali patterns) as small `@utility` extensions — no separate SCSS layer needed. |
| Scroll cinematics  | **GSAP 3.13+ + ScrollTrigger + SplitText** — 100% free since Webflow acquisition, incl. all bonus plugins  | Wrapped in **`ngx-gsap`** library (below). SplitText 3.13 rewrite has built-in masking + screen-reader accessibility — use it instead of SplitType.                                                                                                                                                                                                  |
| Micro-interactions | **motion.dev** (`motion` npm pkg — `animate`, `inView`, `scroll`, springs; mini build ~2.3kb, WAAPI-based) | Wrapped in **`ngx-motion`** library (below). No official Angular wrapper exists — ours is the integration layer.                                                                                                                                                                                                                                     |
| Smooth scroll      | **Lenis** (~4kb)                                                                                           | Lives inside `ngx-gsap` (its rAF loop drives `ScrollTrigger.update`).                                                                                                                                                                                                                                                                                |
| WebGL              | **OGL** (~30kb)                                                                                            | Same as original; Three.js is overkill for 2 shader planes.                                                                                                                                                                                                                                                                                          |
| Accessibility      | **Angular Aria** (stable in v22)                                                                           | Menu overlay (menu/dialog pattern), audio toggle, chapter rail semantics.                                                                                                                                                                                                                                                                            |
| Booking            | **cal.com** inline embed                                                                                   | Free tier; official embed snippet in a component. No site forms needed — if you add a contact form later, use **Signal Forms** (stable v22).                                                                                                                                                                                                         |
| Testing            | **Vitest** (v22 default) + Playwright/Cypress E2E                                                          | Unit-test directives/services in the two libs; E2E scroll smoke tests.                                                                                                                                                                                                                                                                               |
| Analytics          | GA4 or Plausible                                                                                           |                                                                                                                                                                                                                                                                                                                                                      |
| Hosting            | Netlify / Vercel / Firebase Hosting (static)                                                               | + long-cache asset headers.                                                                                                                                                                                                                                                                                                                          |

### Workspace layout (app + two animation libraries)

Per the Angular skill's execution rules (explicit version requested → `npx`):

```bash
npx @angular/cli@22 new kshatriya-portfolio --style=css   # v22 explicitly, per skill Step 1
cd kshatriya-portfolio
ng add tailwindcss                                         # automated Tailwind v4 setup
ng generate library ngx-gsap                               # scroll/cinematic engine wrapper
ng generate library ngx-motion                             # motion.dev micro-interaction wrapper
ng build                                                   # skill rule: build after scaffolding
```

```
projects/
├─ ngx-gsap/                          # LIBRARY — GSAP + Lenis + ScrollTrigger integration
│  └─ src/lib/
│     ├─ provide-gsap.ts              // provideGsap(): registerPlugin(ScrollTrigger, SplitText)
│     │                               //   once, SSR-safe (browser-only factory)
│     ├─ scroll.service.ts            // Lenis instance + rAF loop (zoneless: no CD churn),
│     │                               //   lenis.on('scroll', ScrollTrigger.update), anchorTo()
│     ├─ gsap-context.directive.ts    // wraps gsap.context() per host; auto revert() on destroy
│     ├─ scrub-timeline.directive.ts  // declarative ScrollTrigger: [start],[end],[scrub],[sticky]
│     ├─ split-reveal.directive.ts    // SplitText words/chars scrub reveal (masked)
│     ├─ marquee.directive.ts         // infinite ribbon: [speed],[direction],[scrollBoost]
│     ├─ count-up.directive.ts        // stat counters on enter
│     └─ frame-sequence.component.ts  // canvas scrub player: [frames],[pinLength],[fit]
│
├─ ngx-motion/                        # LIBRARY — motion.dev wrapper (WAAPI micro-interactions)
│  └─ src/lib/
│     ├─ provide-motion.ts            // provideMotion(): reduced-motion global config
│     ├─ motion.service.ts            // animate()/scroll()/inView() facade, SSR-safe
│     ├─ in-view.directive.ts         // entrance fades/slides: [preset],[once],[margin]
│     ├─ hover-spring.directive.ts    // magnetic/spring hovers (contact rows, buttons, menu links)
│     └─ press.directive.ts           // tactile press states (CTA pill, audio toggle)
│
└─ kshatriya-portfolio/               # APP
   └─ src/app/
      ├─ core/    preload.service.ts (manifest → progress signal 0–100)
      │           audio.service.ts (theme playback, muted signal, persisted)
      │           breakpoint.service.ts (desktop/mobile signals)
      ├─ layout/  preloader / header / menu-overlay (Angular Aria menu)
      │           chapter-rail / audio-toggle / footer
      ├─ shared/  petals-canvas / noise-overlay / shader-plane (OGL host)
      └─ sections/ hero (portrait-shader) / manifesto / slash / about / numbers
                   navarasa (tiger frames) / countries (mask-morph shader) / drishti (eye frames)
                   cta / contact (cal-embed)
```

**Division of labor** — `ngx-gsap` for everything scroll-scrubbed or pinned (hero ribbons' scroll boost, manifesto quote, slash cinematic, frame sequences, countries morph progress, CTA marquees, count-ups). `ngx-motion` for everything pointer/viewport-triggered (menu link staggers, contact-row hovers, button presses, entrance fades) — WAAPI springs feel snappier than GSAP for these and cost ~2.3kb.

### Integration rules (the parts that bite)

- **v22 is zoneless + OnPush by default** — nothing to configure, but it means rAF loops and scroll handlers never trigger CD; update UI only through signals.
- Initialize GSAP/Lenis/OGL in `afterNextRender()` (one-time) and use `afterRenderEffect()` when animation state must react to signals (skill guidance for third-party DOM).
- Every directive/component in both libs cleans up via `DestroyRef.onDestroy()`: `gsap.context().revert()`, `trigger.kill()`, `lenis.destroy()`, `gl.dispose()`, motion `controls.stop()`.
- App state as **signals**: `loadProgress`, `entered`, `audioOn`, `activeChapter`, `menuOpen`, `sectionTheme`; `debounced()` (new in v22) for resize-driven `ScrollTrigger.refresh()`.
- One `ScrollTrigger.refresh()` after `document.fonts.ready` + first images.
- `@defer (on viewport)` for below-fold sections (numbers, navarasa, drishti, contact).
- Tailwind + canvas coexistence: Tailwind classes style layout/type; canvases and shader planes are sized by their host elements (`class="absolute inset-0"`), never by JS-measured Tailwind values.
- Devanagari rendering: keep Sanskrit words as real text (not images) with `lang="sa"` for correct shaping/SEO; never letter-split Devanagari with SplitText (conjuncts break) — animate those elements as whole words/lines.
- Run `ng build` after each scaffolding/codegen step (skill rule #3).

### Why not X (for the record)

- **Vanilla Vite (original)**: fastest runtime, but no structure/reuse — and you're an Angular shop.
- **React/Next**: equivalent capability, no advantage for a solo Angular dev.
- **Three.js**: 150kb+ for what two OGL planes do.
- **Angular's legacy animation DSL (`@angular/animations`)**: deprecated direction; skill recommends native CSS / external engines — which is exactly the GSAP + motion.dev split here.
- **CSS-only scroll-driven animations**: not enough control for scrubbed frame sequences/WebGL; Safari coverage still patchy.

---

## 6. Asset production plan (Rajput/Sanskrit theme)

The design lives or dies on ~10 hero assets. Budget real time here; the code is the easy half.

### 6.1 Portraits (hero)

| Asset            | Spec                                                                  | How to produce                                                                                                                                                                                                                                                                                                                                                             |
| ---------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Warrior portrait | ~1600×2000 webp, dark bg, saffron/red rim light                       | AI-generate (Midjourney v7 / Flux / gpt-image): "editorial studio portrait, Rajput warrior in black char-aina armor, kesariya saffron safa, iron war mask in Mehrangarh armory style, talwar and dhal shield on back, dramatic saffron-red rim lighting, black background". Or photoshoot with safa + mask + talwar props (rentable from wedding/costume houses in India). |
| Modern portrait  | same framing/lighting, **black bandhgala (Jodhpuri)**, same mask/safa | Must match pose/framing — use character reference (`--cref` / seed reuse) or img2img from the warrior shot. For a true likeness of _you_: photoshoot is the reliable path; both outfits are easy to source in India.                                                                                                                                                       |
| Depth map        | grayscale of warrior portrait                                         | **Depth-Anything V2 / MiDaS** (free, local or HF space).                                                                                                                                                                                                                                                                                                                   |
| Noise texture    | 512² tiling grayscale                                                 | Procedural canvas script (replicates the original's baked noise).                                                                                                                                                                                                                                                                                                          |

### 6.2 Frame sequences (32 frames each)

Pipeline: **still image → AI video → frames → webp**

1. Base illustrations: **Navarasa tiger** — "Rajasthani miniature ink painting, royal Bengal tiger, stripes flowing into nine brushstroke tails, kesariya sun disc, gold leaf accents"; **Drishti eyes** — "extreme close-up kohl-lined eyes, website interfaces reflected in irises, cinematic".
2. Animate: Kling / Runway Gen-4 / Sora — 3–4s, slow deliberate motion ("ink strokes grow into nine tails, diya flames ignite, marigold petals scatter, toran arch appears" / "slow push-in, irises turn kesariya-red").
3. `ffmpeg -i clip.mp4 -vf "fps=8,scale=1200:-1" frame_%04d.webp` → pick the best 32.
4. Compress: cwebp q70. Target ≤80KB/frame (tiger, contained) and ≤150KB/frame (eyes, full-bleed 1600w).

### 6.3 Country masks

- 3 portraits matching **your** three lands/eras, identical framing/lighting family (e.g., if India is chapter one: a **Nandi bull** or **Ashokan lion capital** styled mask-portrait). AI-generate with one consistent prompt template; upscale (Magnific/Topaz).
- Background patterns per land as subtle dark SVG tiles.

### 6.4 Illustrations & ornaments

- **Mewar sun crest** (sketch + filled variants — "red ink Suryavansha sun face, line sketch" → "same, fully inked with gold accents"), talwar-fist render (AI or Blender + free talwar model; add steel kada on wrist), sun/lotus mandala ring, toran divider, compass glyph, **leheriya wave tile**, **jaali lattice contours** (all simple SVGs — generate or draw in Figma).

### 6.5 Type & audio

| Asset                        | Source                                                                                                                                                                                                                          | License note                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Harmond (display serif)      | free release                                                                                                                                                                                                                    | **"Free for personal use"** — fine for a personal portfolio; swap to **Boska** (Fontshare) for cleaner license.  |
| Ranade (body)                | **Fontshare** — Indian Type Foundry                                                                                                                                                                                             | Free for personal & commercial. Fitting choice for this theme.                                                   |
| **Tiro Devanagari Sanskrit** | Google Fonts (OFL)                                                                                                                                                                                                              | Designed for classical Sanskrit. **Subset** (fonttools/glyphhanger) to the ~40 words used — keep it under ~40KB. |
| Theme music                  | Royalty-free **ravanahatta/sarangi + nagada** track (Pixabay/Artlist "Rajasthani cinematic"), or generate with Suno/Udio: "cinematic Rajasthani war theme, ravanahatta and sarangi melody, slow nagada war drums, dark, sparse" | Keep ≤1.5MB mp3, clean loop point.                                                                               |

### 6.6 Copy

Write your story into the chapter formula (§3), using the §4.5 language table for every glyph/annotation. Suggested voice: the original's dry wit transposes well ("Survived 4 years of school, mastered 3 years of frontend sorcery. Still debugging my life." works verbatim under a kesariya safa). Write copy **before** building sections — length drives layout.

---

## 7. Build plan (phased, dependency-ordered)

| Phase                                             | Scope                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Est. (full-time) |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| **0. Foundation**                                 | v22 workspace via `npx @angular/cli@22 new` (skill execution rules); `ng add tailwindcss` + `@theme` design tokens (ink/sindoor/kesariya/gold/ivory, type scale, easings) + custom utilities (grain, text-stroke, leheriya/jaali patterns); `ng g library ngx-gsap` + `ng g library ngx-motion` scaffolds with `provideGsap()`/`provideMotion()` + Lenis scroll service wired; fonts loaded + Devanagari subset; `ng build` green; deploy pipeline day one | 2–3 d            |
| **1. Global shell + lib directives**              | Preloader (manifest loader + progress signal + rolling counter + marigold petals + enter gate), header, menu overlay (Angular Aria + ngx-motion staggers), chapter rail scroll-spy (Devanagari numerals), audio service/toggle, footer; first ngx-gsap directives (marquee, split-reveal) with Vitest specs                                                                                                                                                | 3–4 d            |
| **2. Hero**                                       | OGL portrait (depth parallax → then cursor noise reveal between warrior/bandhgala), ribbon marquees with Sanskrit glyph separators, outline title. _Hardest single item — timebox the shader; fallback = CSS mask reveal_                                                                                                                                                                                                                                  | 3–5 d            |
| **3. Manifesto + Slash**                          | Split-text scrub quote; pinned slash scene (sticky stage, Gita/Williamson line timeline, talwar transform, parallax ghost marquees, snow/ash particles)                                                                                                                                                                                                                                                                                                    | 3–4 d            |
| **4. About + Numbers**                            | Outline headline, spec table, sun-crest sketch→filled crossfade; theme flip to ivory, stat cards + count-up                                                                                                                                                                                                                                                                                                                                                | 2 d              |
| **5. Frame-sequence engine + Navarasa + Drishti** | `frame-sequence.component` in ngx-gsap (lazy preload on approach, ImageBitmap, devicePixelRatio-aware draw); both chapters incl. movement/reflection text swaps                                                                                                                                                                                                                                                                                            | 3 d              |
| **6. Countries**                                  | Sticky morph stage (shader or blend-mode fallback), per-land text/pattern swaps, texture-filled headings, progress bar                                                                                                                                                                                                                                                                                                                                     | 2–3 d            |
| **7. CTA + Contact**                              | Opposing "उत्तिष्ठत जाग्रत" marquee rows, pill CTA, cal.com embed component + fallback, contact rows with ngx-motion hovers                                                                                                                                                                                                                                                                                                                                   | 1–2 d            |
| **8. Responsive pass**                            | Mobile layouts (portrait stacks, shorter pins, tap-to-reveal instead of hover, reduced particle counts), test iOS Safari scroll                                                                                                                                                                                                                                                                                                                            | 2–3 d            |
| **9. Hardening**                                  | Performance budget (below), `prefers-reduced-motion` variants, a11y (semantic sections, alt text, keyboard menu, focus states, `lang="sa"` on Sanskrit), SEO/OG/meta + prerender, GA4, 404, favicon/webmanifest                                                                                                                                                                                                                                            | 2 d              |

**Total: roughly 3–4 weeks full-time** (5–7 weeks at evenings-and-weekends pace). Asset production (§6) runs in parallel, ~1 week of iteration.

Asset order: portraits + depth map first (unblocks Phase 2), then tiger/eye sequences (Phase 5), land masks (Phase 6), everything else anytime.

---

## 8. Performance, accessibility, SEO

- **Weight budget**: original preloads _everything_ upfront (100+ images; slow entry). Do better: preload only fonts + hero portraits + depth/noise (~2MB) before "TAP TO ENTER"; lazy-preload each frame sequence when its chapter is ~1.5 viewports away. Target <3s to interactive on 4G, ≤25MB total site.
- **Canvas**: `ImageBitmap` + `createImageBitmap` for frames; draw at `min(devicePixelRatio, 2)`; `content-visibility: auto` on far sections.
- **Reduced motion**: `prefers-reduced-motion` → disable Lenis + scrubs, show final static frames, keep opacity fades. An explicit "reduce motion" toggle is a classy touch.
- **Mobile**: hover-reveal becomes touch-follow or auto-crossfade; pinned scenes shortened; particles halved; test on real iOS (Lenis + iOS momentum quirks).
- **A11y**: real `<section>`/heading hierarchy, alt text on all imagery, keyboard-openable menu (Angular Aria), visible focus, contrast-checked red/kesariya-on-black, `lang="sa"` (Sanskrit) / `lang="hi"` spans so screen readers pick Indic voices.
- **SEO**: prerendered HTML, full OG/Twitter meta + 1200×630 OG image, canonical, webmanifest, GA4. Optional: submit to Awwwards like the original.
- **Fallbacks**: WebGL unavailable → static warrior portrait + CSS mask hover; JS disabled → cal.com direct link.

## 9. Risks & honest notes

- **The hero shader and the two matching portraits are the make-or-break items.** Prototype them in week 1, not week 3.
- Matching two AI portraits (same face/pose, different outfit) takes iteration; a real photoshoot (safa + mask + talwar props, then bandhgala) is the reliable path — and easier to source for this theme than the samurai one.
- **Cultural care**: Rajput heritage is a living identity. Keep the treatment reverent, get details right (safa style, tilak, talwar vs khanda naming), use kesariya knowingly (it signifies sacrifice/valor), and have a native Hindi/Sanskrit reader proof every Devanagari string — rendering errors in conjuncts are instantly visible to native readers.
- Devanagari + display animation: never split Sanskrit words into characters (conjunct ligatures break); animate whole words/lines.
- Pinned sticky scenes + Lenis on iOS Safari always need a device-testing day. Budget it.
- Font licensing: keep Harmond only while this stays a personal site.
- This is a **design-structure replica** of someone's awarded site with a new cultural skin. The re-theming makes it substantially yours, but still credit inspiration ("Design inspired by Mina Massoud") somewhere tasteful, and don't present the underlying concept as original when submitting to galleries.

---

## 10. Quick-start checklist

1. Write your copy for all 11 chapters (§3 template + §4.5 language table).
2. Generate/shoot the two portraits (warrior + bandhgala) + depth map.
3. Scaffold per the Angular skill's execution rules, then wire the stack:
   ```bash
   npx @angular/cli@22 new kshatriya-portfolio --style=css
   cd kshatriya-portfolio && ng add tailwindcss
   ng generate library ngx-gsap && ng generate library ngx-motion
   npm i gsap lenis ogl motion
   ng build   # must be green before writing features (skill rule)
   ```
4. Define Tailwind `@theme` tokens: ink `#0A0A0A`, sindoor red scale, kesariya `#F4771F`, gold, ivory; Harmond/Ranade/Tiro Devanagari Sanskrit families; custom easings.
5. Build Phase 0–1, deploy a skeleton with preloader + smooth scroll immediately.
6. Prototype the hero shader with placeholder images before polishing anything else.
