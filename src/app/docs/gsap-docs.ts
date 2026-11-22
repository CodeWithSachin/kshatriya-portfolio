import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import gsap from 'gsap';
import {
  CountUpDirective,
  FrameSequenceComponent,
  MarqueeDirective,
  ScrollService,
  ScrubTimelineDirective,
  SplitRevealDirective,
} from '@code_with_sachin/ngx-gsap';

import { ApiRow, ApiTable } from './api-table';
import { CodeBlock } from './code-block';
import { DocsShell } from './docs-shell';
import { ExampleCard } from './example-card';
import { packageByRoute } from './packages';
import { SetupSection } from './setup-section';

const MARQUEE = `<div ngxMarquee [speed]="80" class="whitespace-nowrap">
  <span>CRAFT OVER HYPE ·&nbsp;</span>
</div>

<!-- direction -1 runs rightwards -->
<div ngxMarquee [speed]="140" [direction]="-1">…</div>`;

const COUNT_UP = `<span [ngxCountUp]="70000" suffix="+" [duration]="2"></span>`;

const SPLIT = `<h2 ngxSplitReveal mode="words" [stagger]="0.05">
  Every pixel is a promise
</h2>

<!-- ⚠️ Never use mode="chars" on Devanagari or other Indic scripts —
     conjunct ligatures break when split per character. -->
<p ngxSplitReveal mode="lines" [scrubbed]="false">…</p>`;

const SCRUB = `@Component({
  imports: [ScrubTimelineDirective],
  template: \`
    <!-- Range it so the motion happens while the element is on screen:
         'top 90%' → 'top 15%' spans almost the whole visible pass.
         A fractional scrub adds catch-up smoothing. -->
    <section ngxScrub start="top 90%" end="top 15%" [scrub]="0.6"
             (timelineReady)="build($event)">
      <div class="bar"></div>
    </section>
  \`,
})
export class Chapter {
  // The directive runs your callback inside a gsap.context() scoped to the
  // host, so plain selector strings only match inside this section — and
  // everything reverts automatically on destroy.
  protected build(tl: gsap.core.Timeline): void {
    tl.to('.bar', { width: '100%', ease: 'none' });
  }
}`;

const FRAMES = `<ngx-frame-sequence
  class="relative block h-screen"
  [frames]="frames"
  [pinLength]="150"
  fit="cover"
>
  <!-- projected content rides along while pinned -->
  <h3 class="absolute inset-0 grid place-items-center">{{ caption() }}</h3>
</ngx-frame-sequence>

// frames are preloaded as ImageBitmaps ~2 viewports before arrival
protected readonly frames = Array.from(
  { length: 48 },
  (_, i) => \`/frames/talwar/f\${String(i + 1).padStart(2, '0')}.webp\`,
);`;

const SCROLL_SERVICE = `import { ScrollService } from '@code_with_sachin/ngx-gsap';

export class App {
  private readonly scroll = inject(ScrollService);

  constructor() {
    // Call once, from the root component, after first render.
    afterNextRender(() => this.scroll.init());
  }

  // progress is a signal — bind it straight into a progress bar.
  protected readonly progress = this.scroll.progress;

  toContact() { this.scroll.scrollTo('#contact', -80); }
  pause()     { this.scroll.stop(); }
  resume()    { this.scroll.start(); }
}`;

const PARALLAX = `<div ngxScrub start="top 95%" end="top 10%" [scrub]="0.5"
     (timelineReady)="buildParallax($event)" class="relative h-56 overflow-hidden">
  <p class="plx-back">दूर</p>
  <p class="plx-mid">मध्य</p>
  <p class="plx-front">निकट</p>
</div>

// One timeline, three rates — they can never drift apart.
protected buildParallax(tl: gsap.core.Timeline): void {
  tl.to('.plx-back',  { y: -20,  ease: 'none', duration: 1 }, 0)
    .to('.plx-mid',   { y: -60,  ease: 'none', duration: 1 }, 0)
    .to('.plx-front', { y: -110, ease: 'none', duration: 1 }, 0);
}`;

const PINNED = `<div ngxScrub [pin]="true" start="top top" end="+=120%" [scrub]="0.4"
     (timelineReady)="buildPinned($event)" class="grid h-72 place-items-center">
  <div>
    <p class="pin-glyph">क्षत्र</p>
    <p class="pin-caption">HELD WHILE YOU SCROLL</p>
  </div>
</div>

protected buildPinned(tl: gsap.core.Timeline): void {
  tl.fromTo('.pin-glyph',   { scale: 0.7, autoAlpha: 0.3 },
                            { scale: 1.15, autoAlpha: 1, ease: 'none', duration: 1 }, 0)
    .fromTo('.pin-caption', { letterSpacing: '0.3em' },
                            { letterSpacing: '0.9em', ease: 'none', duration: 1 }, 0);
}`;

const GALLERY = `<div ngxScrub [pin]="true" start="top top" end="+=140%" [scrub]="0.4"
     (timelineReady)="buildGallery($event)" class="overflow-hidden">
  <div class="gallery-row flex gap-6">
    @for (rasa of rasas; track rasa.sa) { <div class="w-56 shrink-0">…</div> }
  </div>
</div>

// A function value is re-evaluated on every ScrollTrigger refresh,
// so the distance stays correct through resizes.
protected buildGallery(tl: gsap.core.Timeline): void {
  tl.to('.gallery-row', {
    x: () => {
      const row = document.querySelector<HTMLElement>('.gallery-row')!;
      return -(row.scrollWidth - row.parentElement!.clientWidth + 24);
    },
    ease: 'none',
    duration: 1,
  });
}`;

const EXTERNAL = `<ngx-frame-sequence #ext [frames]="frames" [external]="true" fit="contain"
                   class="relative block h-64" />

<input type="range" min="0" max="100" (input)="driveFrames($event)" />

private readonly extSeq = viewChild<FrameSequenceComponent>('ext');

protected driveFrames(event: Event): void {
  const pct = Number((event.target as HTMLInputElement).value);
  this.extSeq()?.setProgress(pct / 100);   // clamped to 0–1 internally
}`;

const SPLIT_MODES = `<p ngxSplitReveal mode="words"  [scrubbed]="false">…</p>
<p ngxSplitReveal mode="lines"  [scrubbed]="false">…</p>
<p ngxSplitReveal mode="chars"  [scrubbed]="false">…</p>

<!-- Devanagari: words is safe, chars is not — a conjunct like क्ष is one
     glyph built from several code points, and splitting it breaks the shape. -->
<p ngxSplitReveal mode="words" lang="sa">क्षत्रियस्य धर्मः शौर्यम्</p>`;

const TICKER = `<div ngxMarquee [speed]="45">
  @for (t of tickers; track t) { <span class="px-5">{{ t }}</span> }
</div>
<div ngxMarquee [speed]="90" [direction]="-1">
  @for (t of tickers; track t) { <span class="px-5">{{ t }}</span> }
</div>`;

const MARQUEE_ROWS: ApiRow[] = [
  { name: 'speed', type: 'number', default: '90', notes: 'Pixels per second.' },
  { name: 'direction', type: '1 | -1', default: '1', notes: '1 scrolls leftwards, -1 rightwards.' },
];

const COUNT_ROWS: ApiRow[] = [
  {
    name: 'ngxCountUp',
    type: 'number',
    notes: 'Required. Target value; counting starts when the host hits 85% of the viewport, once.',
  },
  { name: 'duration', type: 'number', default: '1.6', notes: 'Seconds, eased with power2.out.' },
  {
    name: 'suffix',
    type: 'string',
    default: "''",
    notes: 'Appended to every frame — "+", "%", "k".',
  },
];

const SPLIT_ROWS: ApiRow[] = [
  {
    name: 'mode',
    type: "'lines' | 'words' | 'chars'",
    default: "'words'",
    notes: 'Never use chars on Indic scripts — conjunct ligatures break.',
  },
  {
    name: 'scrubbed',
    type: 'boolean',
    default: 'true',
    notes: 'true ties progress to scroll; false plays once on enter and reverses on exit.',
  },
  { name: 'stagger', type: 'number', default: '0.03', notes: 'Seconds between each piece.' },
  { name: 'y', type: 'number', default: '28', notes: 'Travel in pixels.' },
];

const SCRUB_ROWS: ApiRow[] = [
  {
    name: 'start',
    type: 'string',
    default: "'top bottom'",
    notes: 'ScrollTrigger start position.',
  },
  {
    name: 'end',
    type: 'string',
    default: "'bottom top'",
    notes: 'ScrollTrigger end position, e.g. "+=150%".',
  },
  {
    name: 'scrub',
    type: 'boolean | number',
    default: 'true',
    notes: 'A number adds that many seconds of catch-up smoothing.',
  },
  {
    name: 'pin',
    type: 'boolean',
    default: 'false',
    notes: 'Pin the host for the duration of the timeline.',
  },
  { name: 'markers', type: 'boolean', default: 'false', notes: "ScrollTrigger's debug markers." },
  {
    name: 'timelineReady',
    type: 'output<gsap.core.Timeline>',
    notes: 'Populate the timeline synchronously in the handler.',
  },
];

const FRAME_ROWS: ApiRow[] = [
  {
    name: 'frames',
    type: 'string[]',
    notes: 'Required. Image URLs in order, decoded to ImageBitmaps on approach.',
  },
  {
    name: 'pinLength',
    type: 'number',
    default: '200',
    notes: 'Viewport-heights of scroll the pin consumes. 0 disables pinning.',
  },
  {
    name: 'fit',
    type: "'cover' | 'contain'",
    default: "'cover'",
    notes: 'How each frame fills the canvas.',
  },
  {
    name: 'external',
    type: 'boolean',
    default: 'false',
    notes: 'Creates no scroll trigger of its own — drive it with setProgress().',
  },
  {
    name: 'progress',
    type: 'Signal<number>',
    notes: '0–1 sequence progress; drive overlay swaps off it.',
  },
  {
    name: 'setProgress(p)',
    type: '(number) => void',
    notes: 'External-drive entry point; clamps to 0–1.',
  },
];

const SCROLL_ROWS: ApiRow[] = [
  {
    name: 'init()',
    type: '() => void',
    notes:
      'Starts Lenis and syncs ScrollTrigger. Idempotent, browser-only, and skipped under reduced motion.',
  },
  {
    name: 'progress',
    type: 'Signal<number>',
    notes: '0–1 page scroll progress. Updated outside change detection.',
  },
  {
    name: 'refresh()',
    type: '() => void',
    notes:
      'Re-measure every ScrollTrigger. Called for you after setup, fonts and height changes — call it yourself after anything else that moves the page late.',
  },
  {
    name: 'scrollTo(target, offset?)',
    type: '(string | number | HTMLElement, number) => void',
    notes: 'Falls back to scrollIntoView when Lenis is off.',
  },
  {
    name: 'stop() / start()',
    type: '() => void',
    notes: 'Pause and resume smooth scrolling — useful behind a modal.',
  },
  {
    name: 'destroy()',
    type: '() => void',
    notes: 'Called automatically when the root injector is destroyed.',
  },
];

/** Demo + integration docs for @code_with_sachin/ngx-gsap. */
@Component({
  selector: 'app-gsap-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DocsShell,
    CodeBlock,
    ApiTable,
    SetupSection,
    ExampleCard,
    MarqueeDirective,
    CountUpDirective,
    SplitRevealDirective,
    ScrubTimelineDirective,
    FrameSequenceComponent,
  ],
  template: `
    <app-docs-shell [pkg]="pkg">
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">Why</h2>
        <p class="max-w-2xl font-body text-ivory/70">
          GSAP and ScrollTrigger are the heavy machinery behind scroll-driven sites, and wiring them
          into Angular means the same boilerplate every time: register plugins once, browser-only;
          do DOM work after render; scope everything to a
          <code class="text-kesariya-300">gsap.context()</code> so it reverts on destroy. This
          package is that boilerplate, written once, as directives.
        </p>
        <ul class="flex max-w-2xl list-disc flex-col gap-2 pl-5 font-body text-ivory/60">
          <li>Every directive early-returns on the server; nothing touches the DOM there.</li>
          <li>
            Reduced motion is a first-class path — timelines jump to their final state, marquees
            freeze, counters print their final value, sequences draw their last frame.
          </li>
          <li>Lenis smooth scroll is synced to ScrollTrigger and driven off gsap.ticker.</li>
          <li>
            Triggers re-measure themselves after the page settles — marquee clones, SplitText
            rewraps and font swaps all move content that ScrollTrigger has already measured.
          </li>
        </ul>
      </section>

      <app-setup-section
        [pkg]="pkg"
        provider="provideGsap()"
        [providerRequired]="true"
        providerNote="Without it ScrollTrigger and SplitText are never registered and every directive here silently does nothing."
        [symbols]="[
          'MarqueeDirective',
          'CountUpDirective',
          'SplitRevealDirective',
          'ScrubTimelineDirective',
          'FrameSequenceComponent',
        ]"
      />

      <!-- Marquee -->
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">ngxMarquee</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Wraps the host's content in a track and clones it until the row is at least twice the host
          width, then loops it linearly. Clones are
          <code class="text-kesariya-300">aria-hidden</code>.
        </p>

        <div class="flex flex-col gap-3 overflow-hidden rounded-2xl border border-ivory/10 py-6">
          <div ngxMarquee [speed]="70" class="font-display text-3xl text-ivory/80">
            @for (s of slogans; track s) {
              <span class="px-6">{{ s }}</span>
              <span class="text-sindoor-500">·</span>
            }
          </div>
          <div
            ngxMarquee
            [speed]="130"
            [direction]="-1"
            class="font-devanagari text-2xl text-kesariya-300"
          >
            @for (s of devanagari; track s) {
              <span class="px-6" lang="sa">{{ s }}</span>
            }
          </div>
        </div>

        <app-code-block lang="html" [code]="marqueeSample" />
        <app-api-table [rows]="marqueeRows" caption="INPUTS" />
      </section>

      <!-- Count up + split reveal -->
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">ngxCountUp &amp; ngxSplitReveal</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Both fire on scroll. The demo remounts them so you can replay without scrolling away.
        </p>

        <button type="button" (click)="replay()" [class]="chip" class="self-start">replay ↻</button>

        <div class="rounded-2xl border border-ivory/10 p-8">
          @if (showScrollDemos()) {
            <div class="flex flex-wrap gap-10">
              @for (stat of stats; track stat.label) {
                <div>
                  <p class="font-display text-5xl text-kesariya-300">
                    <span [ngxCountUp]="stat.value" [suffix]="stat.suffix" [duration]="1.8"></span>
                  </p>
                  <p class="mt-1 font-body text-xs tracking-[0.25em] text-ivory/40">
                    {{ stat.label }}
                  </p>
                </div>
              }
            </div>
            <h3
              ngxSplitReveal
              mode="words"
              [scrubbed]="false"
              [stagger]="0.06"
              class="mt-10 max-w-xl font-display text-3xl leading-tight text-ivory/85"
            >
              Every pixel is a promise, and every promise is kept
            </h3>
          }
        </div>

        <app-code-block lang="html" [code]="countSample" />
        <app-api-table [rows]="countRows" caption="NGXCOUNTUP INPUTS" />
        <app-code-block lang="html" [code]="splitSample" />
        <app-api-table [rows]="splitRows" caption="NGXSPLITREVEAL INPUTS" />
      </section>

      <!-- Scrub -->
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">ngxScrub</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          A scroll-scrubbed timeline bound to the host. Scroll through the strip below — the bar and
          the glyph are driven by scroll position, not time.
        </p>

        <!--
          start/end matter more than anything else here. 'bottom 40%' on a short
          element finishes the timeline while the element is still halfway down
          the viewport — the whole animation plays before the reader looks at it.
          Ending on the element's own top keeps the range on screen.
        -->
        <div
          ngxScrub
          start="top 90%"
          end="top 15%"
          [scrub]="0.6"
          (timelineReady)="buildScrub($event)"
          class="flex flex-col gap-6 rounded-2xl border border-ivory/10 p-8"
        >
          <div class="h-2 w-full overflow-hidden rounded-full bg-ivory/10">
            <div class="scrub-bar h-full w-0 rounded-full bg-sindoor-500"></div>
          </div>
          <p class="scrub-glyph font-devanagari text-6xl text-kesariya-300" lang="sa">खड्ग</p>
        </div>

        <p class="max-w-2xl font-body text-sm text-ivory/45">
          Pick the range so it plays <em>while the element is on screen</em>. A short block with
          <code class="text-kesariya-300">end="bottom 40%"</code> is finished before it reaches the
          middle of the viewport; ending on its own <code class="text-kesariya-300">top</code> keeps
          the motion where the reader is looking. A fractional
          <code class="text-kesariya-300">scrub</code> adds catch-up smoothing so it never feels
          stepped.
        </p>

        <app-code-block [code]="scrubSample" />
        <app-api-table [rows]="scrubRows" caption="INPUTS &amp; OUTPUTS" />
      </section>

      <!-- Frame sequence -->
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">&lt;ngx-frame-sequence&gt;</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          A scroll-scrubbed canvas image sequence. Frames are fetched and decoded to ImageBitmaps
          about two viewports before arrival, drawn at devicePixelRatio capped at 2. Keep scrolling
          — the section below pins and plays 48 frames.
        </p>
      </section>

      <ngx-frame-sequence
        class="relative -mx-4 block sm:-mx-6 h-screen overflow-hidden"
        [frames]="frames"
        [pinLength]="150"
        fit="contain"
      >
        <div class="pointer-events-none absolute inset-0 grid place-items-end justify-center pb-16">
          <p class="font-body text-[10px] tracking-[0.4em] text-ivory/50">
            NGX-FRAME-SEQUENCE · 48 FRAMES
          </p>
        </div>
      </ngx-frame-sequence>

      <section class="flex flex-col gap-3">
        <app-code-block lang="html" [code]="framesSample" />
        <app-api-table [rows]="frameRows" caption="INPUTS &amp; MEMBERS" />
      </section>

      <!-- ScrollService -->
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">ScrollService</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Lenis smooth scroll, synced to ScrollTrigger and driven off
          <code class="text-kesariya-300">gsap.ticker</code>. The rAF loop never touches change
          detection, so it is zoneless-friendly — read
          <code class="text-kesariya-300">progress</code> as a signal instead.
        </p>

        <div class="flex flex-wrap items-center gap-3">
          <button type="button" (click)="enableLenis()" [class]="chip">
            {{ lenisOn() ? 'Lenis running' : 'Enable Lenis' }}
          </button>
          <button type="button" (click)="scroll.scrollTo(0)" [class]="chip">scrollTo(0)</button>
          <span class="font-body text-xs text-ivory/50">
            progress · <span class="text-kesariya-300">{{ progressPercent() }}%</span>
          </span>
        </div>
        <div class="h-1.5 w-full overflow-hidden rounded-full bg-ivory/10">
          <div
            class="h-full rounded-full bg-kesariya-500 transition-[width] duration-100"
            [style.width.%]="progressPercent()"
          ></div>
        </div>
        <p class="font-body text-xs text-ivory/35">
          Reduced motion keeps native scrolling — init() returns early and progress stays at 0.
        </p>

        <app-code-block [code]="scrollSample" />
        <app-api-table [rows]="scrollRows" caption="MEMBERS" />
      </section>

      <!-- Recipes -->
      <section class="flex flex-col gap-6">
        <div class="flex flex-col gap-3">
          <h2 class="font-display text-3xl">Recipes</h2>
          <p class="max-w-2xl font-body text-ivory/60">
            Patterns built from the same five directives. Each one is live on this page — scroll it,
            then take the markup.
          </p>
        </div>

        <app-example
          title="Parallax layers"
          tag="NGXSCRUB"
          note="One timeline, three targets moving at different rates. Because everything is on the same scrubbed timeline, the layers can never drift out of sync."
          [code]="parallaxSample"
        >
          <div
            ngxScrub
            start="top 95%"
            end="top 10%"
            [scrub]="0.5"
            (timelineReady)="buildParallax($event)"
            class="relative h-56 overflow-hidden rounded-xl bg-gradient-to-b from-sindoor-900/40 to-ink"
          >
            <p
              class="plx-back absolute inset-x-0 top-10 text-center font-display text-6xl text-ivory/10"
            >
              दूर
            </p>
            <p
              class="plx-mid absolute inset-x-0 top-20 text-center font-display text-4xl text-sindoor-500/70"
            >
              मध्य
            </p>
            <p
              class="plx-front absolute inset-x-0 top-28 text-center font-devanagari text-3xl text-kesariya-300"
            >
              निकट
            </p>
          </div>
        </app-example>

        <app-example
          title="Pinned chapter"
          tag="NGXSCRUB · PIN"
          note="pin holds the section while the timeline runs, so the scroll distance becomes animation time. end='+=120%' spends 1.2 viewport-heights of scroll on it."
          [code]="pinnedSample"
        >
          <div
            ngxScrub
            [pin]="true"
            start="top top"
            end="+=120%"
            [scrub]="0.4"
            (timelineReady)="buildPinned($event)"
            class="grid h-72 place-items-center overflow-hidden rounded-xl border border-ivory/10 bg-ink-soft"
          >
            <div class="text-center">
              <p class="pin-glyph font-devanagari text-7xl text-sindoor-500" lang="sa">क्षत्र</p>
              <p class="pin-caption mt-4 font-body text-sm tracking-[0.3em] text-ivory/40">
                HELD WHILE YOU SCROLL
              </p>
            </div>
          </div>
        </app-example>

        <app-example
          title="Horizontal gallery"
          tag="NGXSCRUB · PIN"
          note="The classic sideways-scroll section: pin the frame, translate the row by its own overflow width. No horizontal scrollbar, no wheel hijacking."
          [code]="gallerySample"
        >
          <div
            ngxScrub
            [pin]="true"
            start="top top"
            end="+=140%"
            [scrub]="0.4"
            (timelineReady)="buildGallery($event)"
            class="overflow-hidden rounded-xl border border-ivory/10 py-10"
          >
            <div class="gallery-row flex gap-6 pl-6">
              @for (rasa of rasas; track rasa.sa) {
                <div
                  class="grid h-40 w-56 shrink-0 place-items-center rounded-xl bg-sindoor-500/10 ring-1 ring-sindoor-500/25"
                >
                  <p class="font-devanagari text-3xl text-kesariya-300" lang="sa">{{ rasa.sa }}</p>
                  <p class="font-body text-[10px] tracking-[0.3em] text-ivory/40">{{ rasa.en }}</p>
                </div>
              }
            </div>
          </div>
        </app-example>

        <app-example
          title="Externally driven frames"
          tag="NGX-FRAME-SEQUENCE"
          note="external stops the component making its own trigger. Lazy preloading still happens; you call setProgress() from anything — a slider here, a parent timeline in production."
          [code]="externalSample"
        >
          <div class="flex flex-col gap-4">
            <ngx-frame-sequence
              #ext
              class="relative block h-64 overflow-hidden rounded-xl border border-ivory/10"
              [frames]="frames"
              [external]="true"
              fit="contain"
            />
            <label class="flex items-center gap-3">
              <span class="font-body text-[10px] tracking-[0.3em] text-ivory/40">PROGRESS</span>
              <input
                type="range"
                min="0"
                max="100"
                [value]="extProgress()"
                (input)="driveFrames($event)"
                class="w-64 accent-sindoor-500"
              />
              <span class="font-body text-xs text-kesariya-300">{{ extProgress() }}%</span>
            </label>
          </div>
        </app-example>

        <app-example
          title="Split modes compared"
          tag="NGXSPLITREVEAL"
          note="words is the safe default. lines suits paragraphs. chars is the showy one — and the one that destroys Devanagari, because conjuncts are single glyphs made of several code points."
          [code]="splitModesSample"
        >
          <button type="button" (click)="replaySplit()" [class]="chip" class="mb-4">
            replay ↻
          </button>
          @if (showSplit()) {
            <div class="flex flex-col gap-6">
              @for (m of splitModes; track m) {
                <div>
                  <p class="mb-1 font-body text-[10px] tracking-[0.3em] text-ivory/35">
                    mode="{{ m }}"
                  </p>
                  <p
                    ngxSplitReveal
                    [mode]="m"
                    [scrubbed]="false"
                    [stagger]="0.04"
                    class="font-display text-2xl text-ivory/85"
                  >
                    The blade remembers every hand that held it
                  </p>
                </div>
              }
              <div>
                <p class="mb-1 font-body text-[10px] tracking-[0.3em] text-kesariya-300">
                  mode="words" on Devanagari — safe
                </p>
                <p
                  ngxSplitReveal
                  mode="words"
                  [scrubbed]="false"
                  class="font-devanagari text-2xl text-sindoor-300"
                  lang="sa"
                >
                  क्षत्रियस्य धर्मः शौर्यम्
                </p>
              </div>
            </div>
          }
        </app-example>

        <app-example
          title="Ticker strip"
          tag="NGXMARQUEE"
          note="Two rows at different speeds in opposite directions reads as depth. Clones are aria-hidden, so a screen reader hears the row once."
          [code]="tickerSample"
        >
          <div class="flex flex-col gap-3 overflow-hidden rounded-xl bg-ink-soft py-5">
            <div ngxMarquee [speed]="45" class="font-body text-xs tracking-[0.3em] text-ivory/50">
              @for (t of tickers; track t) {
                <span class="px-5">{{ t }}</span>
                <span class="text-sindoor-500">◆</span>
              }
            </div>
            <div
              ngxMarquee
              [speed]="90"
              [direction]="-1"
              class="font-display text-2xl text-ivory/25"
            >
              @for (t of tickers; track t) {
                <span class="px-5">{{ t }}</span>
              }
            </div>
          </div>
        </app-example>
      </section>
    </app-docs-shell>
  `,
  styles: ':where(:host){display:block}',
})
export class GsapDocs {
  protected readonly pkg = packageByRoute('gsap');
  protected readonly scroll = inject(ScrollService);
  protected readonly marqueeSample = MARQUEE;
  protected readonly countSample = COUNT_UP;
  protected readonly splitSample = SPLIT;
  protected readonly scrubSample = SCRUB;
  protected readonly framesSample = FRAMES;
  protected readonly scrollSample = SCROLL_SERVICE;

  protected readonly marqueeRows = MARQUEE_ROWS;
  protected readonly countRows = COUNT_ROWS;
  protected readonly splitRows = SPLIT_ROWS;
  protected readonly scrubRows = SCRUB_ROWS;
  protected readonly frameRows = FRAME_ROWS;
  protected readonly scrollRows = SCROLL_ROWS;

  protected readonly chip =
    'rounded-full border border-ivory/15 px-4 py-2 font-body text-xs text-ivory/70 hover:border-ivory/40';

  protected readonly slogans = ['CRAFT OVER HYPE', 'NO SECOND TRY', 'PIXELS ARE A PROMISE'];
  protected readonly devanagari = ['निश्चय', 'रस', 'अद्वितीय', 'खड्ग'];
  protected readonly stats = [
    { value: 70000, suffix: '+', label: 'PROFESSIONALS' },
    { value: 4, suffix: '+', label: 'YEARS' },
    { value: 100, suffix: '%', label: 'SSR SAFE' },
  ];

  // Same asset the portfolio's own sequence uses. Root-absolute so the paths do
  // not resolve against the /gsap route segment.
  protected readonly frames = Array.from(
    { length: 48 },
    (_, i) => `/frames/talwar/f${String(i + 1).padStart(2, '0')}.webp`,
  );

  protected readonly showScrollDemos = signal(true);
  protected readonly lenisOn = signal(false);
  protected readonly progressPercent = () => Math.round(this.scroll.progress() * 100);

  protected readonly parallaxSample = PARALLAX;
  protected readonly pinnedSample = PINNED;
  protected readonly gallerySample = GALLERY;
  protected readonly externalSample = EXTERNAL;
  protected readonly splitModesSample = SPLIT_MODES;
  protected readonly tickerSample = TICKER;

  protected readonly splitModes: ('lines' | 'words' | 'chars')[] = ['words', 'lines', 'chars'];
  protected readonly showSplit = signal(true);
  protected readonly tickers = ['OPEN SOURCE', 'ANGULAR 22', 'SSR SAFE', 'ZERO DEPS'];
  protected readonly rasas = [
    { sa: 'शृङ्गार', en: 'LOVE' },
    { sa: 'हास्य', en: 'MIRTH' },
    { sa: 'रौद्र', en: 'FURY' },
    { sa: 'वीर', en: 'VALOUR' },
    { sa: 'शान्त', en: 'PEACE' },
  ];

  private readonly extSeq = viewChild<FrameSequenceComponent>('ext');
  protected readonly extProgress = signal(0);

  /** Selectors resolve inside the host — the directive scopes the gsap context to it. */
  protected buildScrub(tl: gsap.core.Timeline): void {
    tl.to('.scrub-bar', { width: '100%', ease: 'none', duration: 1 }, 0).to(
      '.scrub-glyph',
      { rotate: 8, scale: 1.25, ease: 'none', duration: 1 },
      0,
    );
  }

  /** Different rates on one timeline — the layers cannot drift apart. */
  protected buildParallax(tl: gsap.core.Timeline): void {
    tl.to('.plx-back', { y: -20, ease: 'none', duration: 1 }, 0)
      .to('.plx-mid', { y: -60, ease: 'none', duration: 1 }, 0)
      .to('.plx-front', { y: -110, ease: 'none', duration: 1 }, 0);
  }

  protected buildPinned(tl: gsap.core.Timeline): void {
    tl.fromTo(
      '.pin-glyph',
      { scale: 0.7, autoAlpha: 0.3 },
      { scale: 1.15, autoAlpha: 1, ease: 'none', duration: 1 },
      0,
    ).fromTo(
      '.pin-caption',
      { letterSpacing: '0.3em' },
      { letterSpacing: '0.9em', ease: 'none', duration: 1 },
      0,
    );
  }

  /**
   * Translate the row by exactly its own overflow, measured at build time —
   * ScrollTrigger re-runs this on refresh, so it survives resizes.
   */
  protected buildGallery(tl: gsap.core.Timeline): void {
    tl.to('.gallery-row', {
      x: () => {
        const row = document.querySelector<HTMLElement>('.gallery-row');
        return row ? -(row.scrollWidth - row.parentElement!.clientWidth + 24) : 0;
      },
      ease: 'none',
      duration: 1,
    });
  }

  protected driveFrames(event: Event): void {
    const pct = Number((event.target as HTMLInputElement).value);
    this.extProgress.set(pct);
    this.extSeq()?.setProgress(pct / 100);
  }

  protected replaySplit(): void {
    this.showSplit.set(false);
    setTimeout(() => this.showSplit.set(true), 60);
  }

  protected enableLenis(): void {
    this.scroll.init();
    this.lenisOn.set(true);
  }

  protected replay(): void {
    this.showScrollDemos.set(false);
    setTimeout(() => this.showScrollDemos.set(true), 60);
  }
}
