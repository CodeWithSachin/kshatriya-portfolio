# Kshatriya Portfolio

A cinematic, chapter-based scroll portfolio with a **Rajput warrior / Sanskrit** identity —
structure inspired by [mina-massoud.com](https://mina-massoud.com/) using Angular v22.
Full analysis, theme transposition, and build phases: **[docs/REBUILD-PLAN.md](docs/REBUILD-PLAN.md)**.

## Stack

| Layer | Tech |
|---|---|
| Framework | Angular v22 (zoneless, OnPush default, SSR + prerender) |
| Styling | Tailwind CSS v4 (`@theme` design tokens in `src/styles.css`) |
| Scroll cinematics | GSAP 3 + ScrollTrigger + SplitText, Lenis — wrapped in **`projects/ngx-gsap`** |
| Micro-interactions | motion.dev — wrapped in **`projects/ngx-motion`** |
| WebGL (hero portrait, mask morphs) | OGL (to be added per plan Phase 2/6) |

## Workspace

```
projects/ngx-gsap      → provideGsap(), ScrollService (Lenis), ngxScrub, ngxSplitReveal,
                         ngxMarquee, ngxCountUp, <ngx-frame-sequence>
projects/ngx-motion    → provideMotion(), MotionService, ngxInView, ngxHoverSpring, ngxPress
src/                   → SSR app (Express server in src/server.ts)
```

## Commands

```bash
npm install

# libraries first (app tsconfig paths point at dist/)
ng build ngx-gsap && ng build ngx-motion

ng serve                                  # dev
ng build                                  # production build (browser + server + prerender)
npm run serve:ssr:kshatriya-portfolio     # run SSR server → http://localhost:4000
```

## Deploy (Vercel)

```bash
npm i -g vercel
vercel        # first run: link the project, accept the Angular preset
vercel --prod
```

`*.vercel.app` is already in the SSR host allowlist. When you attach a custom
domain: add it to `security.allowedHosts` in `angular.json`, set the absolute
`og:image` URL in `src/index.html`, rebuild, redeploy.

## Notes

- **SSRF host allowlist (v22)**: the SSR server validates the `Host` header at runtime
  against `security.allowedHosts` in `angular.json` (a build-time option — currently
  `localhost`, `127.0.0.1`). Add your production domain before deploying.
- **Devanagari**: keep Sanskrit as real text with `lang="sa"`; never split it per-character
  (conjuncts break) — `ngxSplitReveal` defaults to word mode.
- Design inspired by Mina Massoud; all content, imagery, and cultural layer are original.
