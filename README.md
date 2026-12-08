# Kshatriya Portfolio

A cinematic, chapter-based scroll portfolio with a **Rajput warrior / Sanskrit** identity —
structure inspired by [mina-massoud.com](https://mina-massoud.com/) using Angular v22.
Full analysis, theme transposition, and build phases: **[docs/REBUILD-PLAN.md](docs/REBUILD-PLAN.md)**.

## Stack

| Layer                 | Tech                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------- |
| Framework             | Angular v22 (zoneless, OnPush default, SSR + prerender)                                 |
| Styling               | Tailwind CSS v4 (`@theme` design tokens in `src/styles.css`)                            |
| Scroll cinematics     | GSAP 3 + ScrollTrigger + SplitText, Lenis — wrapped in **`@code_with_sachin/ngx-gsap`** |
| Micro-interactions    | motion.dev — wrapped in **`@code_with_sachin/ngx-motion`**                              |
| QR codes              | own encoder + SVG renderer — **`@code_with_sachin/ngx-style-qr`**                       |
| Video playback        | Video.js 10 custom elements — wrapped in **`@code_with_sachin/ngx-video-js`**           |
| WebGL (hero portrait) | OGL                                                                                     |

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

## Content

Packages, projects, experiences, tools and the editable site copy (bio, stats,
contact) are read through `ContentService` (`src/app/core/content.service.ts`).
Every read is an `httpResource`; each one falls back to the bundled seed in
`src/app/content/seed.ts` when no backend is configured or a request fails, so
the site never renders empty.

**Without a backend** (the committed default) the site is fully static and
renders from the seed.

**With Supabase:**

1. Create a project and run `supabase/migrations/*.sql`, then `supabase/seed.sql`
   (regenerate it with `pnpm db:seed-sql` after editing the seed).
2. Create your user under Authentication, disable public sign-ups, and make
   yourself an admin from the SQL editor:
   `insert into public.admins (user_id) select id from auth.users where email = '<you>';`
3. In Vercel, set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for the
   Production and Preview environments. `scripts/write-env.mjs` bakes them in at
   build time and refuses anything that looks like a secret key.

Row level security does the enforcing: anonymous visitors can read published
rows only, and writes require a signed-in user listed in `admins`.

Content pages then render per request and are cached at the CDN for five
minutes, so an edit goes live without a redeploy.

## Analytics

Google Analytics 4, loaded directly with gtag.js (no Tag Manager), behind a
consent banner using Consent Mode v2. The code lives in `src/app/core/analytics/`.

- **Off unless configured.** With `GA4_MEASUREMENT_ID` empty, which is the
  committed default, nothing loads: no script, no banner, no requests. Set it in
  Vercel for **Production only**, so preview deployments never send data.
  `scripts/write-env.mjs` bakes it in at build time and rejects anything that
  isn't a `G-…` ID.
- **Consent.** GA4 starts with `analytics_storage: denied`. It sends cookieless
  pings and sets no cookies until the visitor clicks Accept. Decline removes
  any `_ga` cookies. The choice is stored in `localStorage` (`kp-consent`), and
  "Cookie settings" in the footer reopens the banner. Browsers that send Global
  Privacy Control are treated as having declined and are never asked.
  `/privacy` explains all of this to visitors.
- **Performance.** gtag.js and `web-vitals` load after the `load` event, when the
  browser is idle. The server and prerendered HTML never include either one.
- **Events.** Page views are sent per router navigation. A fragment-only change
  doesn't count as a new page. Every other event, and its parameters, is typed
  in `src/app/core/analytics/events.ts`, so an event name or parameter that
  isn't in that file won't compile. Components send events through
  `AnalyticsService`; for a link, use the `[appTrack]` directive:
  `<a [appTrack]="{ name: 'contact_click', params: { method: 'github' } }">`.
- **Bookings.** A confirmed cal.com booking sends `generate_lead`. The listener
  accepts messages only from cal.com origins and sends no booking details.
- **UTM tags.** Tag the links you hand out, such as
  `https://www.sachinsingh.me/?utm_source=resume&utm_medium=pdf`, so GA4 can
  attribute those visits.

### GA4 property setup (once)

1. Create a GA4 property with a web stream for `https://www.sachinsingh.me`, and
   copy its `G-…` ID into Vercel → Production → `GA4_MEASUREMENT_ID`.
2. Enhanced measurement:
   - Turn **off** "page changes based on browser history events", because the
     app sends page views itself. Also turn off site search, form interactions
     and video engagement.
   - Keep scrolls, outbound clicks and file downloads on.
3. Data retention: 14 months. Google signals: off. Ads personalization: off.
4. Custom definitions → register these event-scoped dimensions: `chapter_id`,
   `package`, `project_slug`, `method`, `link_type`, `control`, `metric_name`,
   `rating`, `source`, `mode`, `destination`, `content_type`. Register `value`
   as a custom metric.
5. Key events: mark `generate_lead` and `contact_click`.
6. Internal traffic: activate the "Internal traffic" data filter. Then, in each
   of your own browsers, run
   `localStorage.setItem('kp-analytics-internal', '1')` once in the console, so
   your own visits are tagged `traffic_type=internal`.
7. Unwanted referrals: add `cal.com` and `app.cal.com`, so a booking doesn't
   reset the visit's source.

### Testing it

```bash
GA4_MEASUREMENT_ID=G-XXXXXXX GA4_DEBUG=1 node scripts/write-env.mjs
pnpm build && pnpm serve:ssr:kshatriya-portfolio
git checkout src/environments/environment.ts   # never commit the generated file
```

Open GA4 → Admin → DebugView. `GA4_DEBUG=1` and dev builds (`pnpm start` with
an ID set) route events there instead of into the reports.

## Tool logos

The logos on the Shastra cards are fetched from [theSVG](https://thesvg.org) by
`pnpm gen:icons` and committed under `public/img/tools/`, so the site does not
depend on that service at runtime. The script picks each logo's dark-background
variant where one exists, refuses any file that contains scripts, event handlers
or external references, and records each file's source and licence in
`src/app/sections/tool-icons.data.ts`.

To add a logo for a new tool, add its slug to `LOGOS` in
`scripts/gen-tool-icons.mjs` and run the command again.

The logos are trademarks of their respective owners and are shown only to
identify the tools used. The Angular logo is © Google LLC, licensed CC BY 4.0.

## Quality gates

```bash
pnpm lint            # angular-eslint (templates included)
pnpm format:check    # Prettier
pnpm test            # Vitest
pnpm build           # production build
```

`.github/workflows/ci.yml` runs all four on every pull request. Node is pinned
in `.nvmrc` / `engines`.

## Deploy (Vercel)

Vercel builds with pnpm (`vercel.json` → `buildCommand`) and gives every pull
request its own preview deployment, which is the staging environment.

- **Security headers** live in `vercel.json` and nowhere else. Vercel applies
  them at the edge; `src/server.ts` reads the same list so `serve:ssr` answers
  identically. Loading something from a new origin (a font, an embed, an API)
  means adding it to the `Content-Security-Policy` there. Google Analytics needs
  only `https://www.googletagmanager.com` in `script-src`; its beacons are
  already covered by `connect-src https:`.
- **Hosts**: the SSR server validates the `Host` header against
  `security.allowedHosts` in `angular.json` (a build-time option). Add any new
  domain there before pointing it at the deployment.
- **Health**: `GET /healthz` returns `{"status":"ok"}`.
- **SEO**: `robots.txt` points at `/sitemap.xml`, which `src/server.ts`
  generates. The canonical origin is `SITE` in `src/app/docs/packages.ts`.

## Notes

- **CSP and inline scripts**: `script-src` allows `'unsafe-inline'` because
  Angular's SSR output carries inline bootstrap scripts and prerendered pages
  cannot take a per-request nonce (`autoCsp` is not available with SSR).
  External script origins are still restricted to the listed hosts.
- **Devanagari**: keep Sanskrit as real text with `lang="sa"`; never split it per-character
  (conjuncts break) — `ngxSplitReveal` defaults to word mode.
