# Kshatriya Portfolio

A cinematic, chapter-based scroll portfolio with a **Rajput warrior / Sanskrit** identity —
structure inspired by [mina-massoud.com](https://mina-massoud.com/) using Angular v22.
Full analysis, theme transposition, and build phases: **[docs/REBUILD-PLAN.md](docs/REBUILD-PLAN.md)**.

## Stack

| Layer                              | Tech                                                                                    |
| ---------------------------------- | --------------------------------------------------------------------------------------- |
| Framework                          | Angular v22 (zoneless, OnPush default, SSR + prerender)                                 |
| Styling                            | Tailwind CSS v4 (`@theme` design tokens in `src/styles.css`)                            |
| Scroll cinematics                  | GSAP 3 + ScrollTrigger + SplitText, Lenis — wrapped in **`@code_with_sachin/ngx-gsap`** |
| Micro-interactions                 | motion.dev — wrapped in **`@code_with_sachin/ngx-motion`**                              |
| QR codes                           | own encoder + SVG renderer — **`@code_with_sachin/ngx-style-qr`**                       |
| Video playback                     | Video.js 10 custom elements — wrapped in **`@code_with_sachin/ngx-video-js`**           |
| WebGL (hero portrait, mask morphs) | OGL (to be added per plan Phase 2/6)                                                    |

## Workspace

The site documents five packages, each published from its own repository and
installed here from npm like any other dependency. Each has a live demo +
integration docs page on the site itself.

| Package                          | Repository                                                     | Docs & demo                                                | Exports                                                                                                            |
| -------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `@code_with_sachin/ngx-style-qr` | [ngx-style-qr](https://github.com/CodeWithSachin/ngx-style-qr) | [/packages/qr](https://sachinsingh.me/packages/qr)         | `<ngx-style-qr>`, `encodeQr()`, `buildSvgModel()`                                                                  |
| `@code_with_sachin/uusid`        | [uusid](https://github.com/CodeWithSachin/uusid)               | [/packages/uusid](https://sachinsingh.me/packages/uusid)   | `uusid()`, `createGenerator()`, `hierarchical()`, `fromContent()`                                                  |
| `@code_with_sachin/ngx-motion`   | [ngx-motion](https://github.com/CodeWithSachin/ngx-motion)     | [/packages/motion](https://sachinsingh.me/packages/motion) | `provideMotion()`, `MotionService`, `ngxInView`, `ngxHoverSpring`, `ngxPress`                                      |
| `@code_with_sachin/ngx-gsap`     | [ngx-gsap](https://github.com/CodeWithSachin/ngx-gsap)         | [/packages/gsap](https://sachinsingh.me/packages/gsap)     | `provideGsap()`, `ScrollService`, `ngxScrub`, `ngxSplitReveal`, `ngxMarquee`, `ngxCountUp`, `<ngx-frame-sequence>` |
| `@code_with_sachin/ngx-video-js` | [ngx-video-js](https://github.com/CodeWithSachin/ngx-video-js) | [/packages/video](https://sachinsingh.me/packages/video)   | `<ngx-video-player>`, `loadVideoJsElements()`                                                                      |

```
src/app/docs/        → docs site: shared shell + one page per package
src/app/portfolio-page/ → the portfolio itself ('' route)
src/                 → SSR app (Express server in src/server.ts)
```

### Changing a package

Work in the package's own repository — each README there covers development and
releasing (`npm run release`). Once a new version is on npm, pick it up here:

```bash
pnpm add @code_with_sachin/ngx-gsap@latest
```

To try unreleased changes in the site first, `npm run pack` in the package repo
and install the tarball here (`pnpm add ../ngx-gsap/code_with_sachin-ngx-gsap-0.1.2.tgz`),
then reinstall from npm before committing.

## Commands

The project uses **pnpm** (the version is pinned in `package.json` → `packageManager`).
Dependency build scripts are allow-listed in `pnpm-workspace.yaml`.

```bash
pnpm install

pnpm start                                # dev → http://localhost:4300
pnpm build                                # production build (browser + server + prerender)
pnpm test                                 # unit tests (Vitest)
pnpm serve:ssr:kshatriya-portfolio        # run SSR server → http://localhost:4000
```

## Deploy (Vercel)

```bash
pnpm add -g vercel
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
