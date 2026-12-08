import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  HoverSpringDirective,
  InViewDirective,
  MotionService,
  PressDirective,
  type InViewPreset,
} from '@code_with_sachin/ngx-motion';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { ApiRow, ApiTable } from './api-table';
import { CodeBlock } from './code-block';
import { DocsShell } from './docs-shell';
import { ExampleCard } from './example-card';
import { packageByRoute } from './packages';
import { SetupSection } from './setup-section';

const IN_VIEW = `import { InViewDirective } from '@code_with_sachin/ngx-motion';

@Component({
  imports: [InViewDirective],
  template: \`
    <section ngxInView>Fades up when scrolled into view</section>

    <img ngxInView preset="slide-left" [delay]="0.15" [distance]="40" />

    <!-- once=false re-hides the element when it leaves the viewport -->
    <p ngxInView preset="fade" [once]="false">Replays every pass</p>
  \`,
})
export class Section {}`;

const HOVER = `<a ngxHoverSpring [scale]="1.05" [lift]="-4">Contact row</a>
<button ngxPress [depth]="0.94">Tap me</button>`;

const SERVICE = `import { MotionService } from '@code_with_sachin/ngx-motion';

export class Hero {
  private readonly motion = inject(MotionService);

  reveal(el: HTMLElement) {
    // No-ops on the server, so this is safe to call anywhere.
    if (this.motion.reduced) return;
    this.motion.animate(el, { opacity: [0, 1], y: [24, 0] }, { duration: 0.6 });
  }

  track(el: HTMLElement) {
    // inView and scroll are proxied the same way.
    return this.motion.inView(el, () => console.log('entered'));
  }
}`;

const STAGGER = `<!-- Delay by index and a grid becomes a cascade.
     No wrapper component, no orchestration — each host animates itself. -->
@for (card of cards; track card.id; let i = $index) {
  <article ngxInView preset="fade-up" [delay]="i * 0.08">
    {{ card.title }}
  </article>
}`;

const REPLAY = `<!-- once=false re-hides the host on exit, so the reveal
     replays every time it passes through the viewport. -->
<p ngxInView preset="fade" [once]="false">Replays on every pass</p>`;

const LIST = `<!-- Hover springs read best on rows a pointer travels down. -->
@for (row of contacts; track row.label) {
  <a ngxHoverSpring [scale]="1.02" [lift]="-3" class="flex justify-between">
    <span>{{ row.label }}</span>
    <span>{{ row.value }}</span>
  </a>
}`;

const COMBINED = `<!-- Directives compose: spring on hover, depress on pointer-down. -->
<button ngxHoverSpring ngxPress [scale]="1.06" [lift]="-3" [depth]="0.92">
  Hire once
</button>`;

const IMPERATIVE = `import { MotionService } from '@code_with_sachin/ngx-motion';

export class Panel {
  private readonly motion = inject(MotionService);

  // Keyframe arrays work exactly as they do in motion.dev.
  pop(el: HTMLElement) {
    this.motion.animate(el,
      { scale: [1, 1.25, 0.95, 1] },
      { duration: 0.5, ease: [0.22, 1, 0.36, 1] });
  }

  shake(el: HTMLElement) {
    this.motion.animate(el, { x: [0, -8, 8, -5, 5, 0] }, { duration: 0.4 });
  }
}`;

const IN_VIEW_ROWS: ApiRow[] = [
  {
    name: 'preset',
    type: "'fade' | 'fade-up' | 'slide-left' | 'slide-right'",
    default: "'fade-up'",
    notes: 'Which entrance to play. slide-right enters from the left.',
  },
  {
    name: 'once',
    type: 'boolean',
    default: 'true',
    notes: 'false re-hides the host when it leaves the viewport, so the reveal replays.',
  },
  { name: 'delay', type: 'number', default: '0', notes: 'Seconds before the animation starts.' },
  {
    name: 'distance',
    type: 'number',
    default: '28',
    notes: 'Travel in pixels for the sliding presets.',
  },
];

const HOVER_ROWS: ApiRow[] = [
  { name: 'scale', type: 'number', default: '1.03', notes: 'Scale at rest on hover.' },
  {
    name: 'lift',
    type: 'number',
    default: '-2',
    notes: 'Vertical offset in pixels; negative lifts.',
  },
];

const PRESS_ROWS: ApiRow[] = [
  {
    name: 'depth',
    type: 'number',
    default: '0.97',
    notes: 'Scale while the pointer is down. Released on up, cancel and leave.',
  },
];

const SERVICE_ROWS: ApiRow[] = [
  {
    name: 'isBrowser',
    type: 'boolean',
    notes: 'False during SSR; every method below is a no-op then.',
  },
  {
    name: 'reduced',
    type: 'boolean',
    notes: 'True on the server, when config forces it, or when the OS asks for reduced motion.',
  },
  {
    name: 'animate',
    type: "typeof import('motion').animate",
    notes: 'SSR-safe proxy. Returns a stub with stop/cancel/finished on the server.',
  },
  {
    name: 'inView',
    type: "typeof import('motion').inView",
    notes: 'SSR-safe proxy. Returns a no-op stop function on the server.',
  },
  {
    name: 'scroll',
    type: "typeof import('motion').scroll",
    notes: 'SSR-safe proxy for scroll-linked animation.',
  },
];

/** Demo + integration docs for @code_with_sachin/ngx-motion. */
@Component({
  selector: 'app-motion-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DocsShell,
    CodeBlock,
    ApiTable,
    SetupSection,
    ExampleCard,
    InViewDirective,
    HoverSpringDirective,
    PressDirective,
  ],
  template: `
    <app-docs-shell [pkg]="pkg">
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">Why</h2>
        <p class="max-w-2xl font-body text-ivory/70">
          motion.dev gives you a tiny WAAPI-backed animation runtime; this package gives it Angular
          manners. Three attribute directives cover the micro-interaction layer — entrance reveals,
          hover springs, press feedback — and one injectable service wraps the raw API so it no-ops
          on the server instead of reaching for
          <code class="text-kesariya-300">document</code>.
        </p>
        <ul class="flex max-w-2xl list-disc flex-col gap-2 pl-5 font-body text-ivory/60">
          <li>SSR-safe by construction — all DOM work runs inside afterNextRender.</li>
          <li>Reduced motion respected everywhere, configurably.</li>
          <li>Listeners and observers torn down through DestroyRef.</li>
        </ul>
      </section>

      <app-setup-section
        [pkg]="pkg"
        provider="provideMotion()"
        providerNote="Omit it entirely and every directive still works, defaulting to reducedMotion: 'user'."
        [symbols]="['InViewDirective', 'HoverSpringDirective', 'PressDirective']"
      />

      <!-- ngxInView -->
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">ngxInView</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Plays an entrance when the host scrolls into view. The demo remounts the row so you can
          watch it again.
        </p>

        <div class="flex flex-wrap items-center gap-3">
          @for (p of presets; track p) {
            <button type="button" (click)="choose(p)" [class]="chip(preset() === p)" ngxPress>
              {{ p }}
            </button>
          }
          <button type="button" (click)="replay()" [class]="chip(false)" ngxPress>replay ↻</button>
        </div>

        <div class="flex min-h-32 items-center rounded-2xl border border-ivory/10 p-8">
          @if (show()) {
            <div
              ngxInView
              [preset]="preset()"
              [distance]="44"
              class="rounded-xl bg-sindoor-500/15 px-6 py-5 font-body text-ivory/85 ring-1 ring-sindoor-500/30"
            >
              <span class="font-devanagari" lang="sa">प्रकटनम्</span> — revealed with
              <code class="text-kesariya-300">preset="{{ preset() }}"</code>
            </div>
          }
        </div>

        <app-code-block [code]="inViewSample" />
        <app-api-table [rows]="inViewRows" caption="INPUTS" />
      </section>

      <!-- Hover + press -->
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">ngxHoverSpring &amp; ngxPress</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Hover the cards; press and hold the button. Both use a critically-damped bezier via WAAPI,
          so there is no layout thrash and no rAF loop of your own.
        </p>

        <div class="grid gap-4 sm:grid-cols-3">
          @for (card of cards; track card.label) {
            <div
              ngxHoverSpring
              [scale]="card.scale"
              [lift]="card.lift"
              class="cursor-default rounded-2xl border border-ivory/10 bg-ink-soft p-6"
            >
              <p class="font-devanagari text-2xl text-kesariya-300" lang="sa">{{ card.dev }}</p>
              <p class="mt-2 font-body text-sm text-ivory/70">{{ card.label }}</p>
              <p class="mt-1 font-body text-xs text-ivory/35">
                scale {{ card.scale }} · lift {{ card.lift }}
              </p>
            </div>
          }
        </div>

        <div class="flex flex-wrap gap-3 pt-1">
          @for (d of depths; track d) {
            <button
              type="button"
              ngxPress
              [depth]="d"
              class="rounded-full bg-sindoor-500 px-6 py-3 font-body text-sm font-semibold text-ivory"
            >
              press · depth {{ d }}
            </button>
          }
        </div>

        <app-code-block lang="html" [code]="hoverSample" />
        <app-api-table [rows]="hoverRows" caption="NGXHOVERSPRING INPUTS" />
        <app-api-table [rows]="pressRows" caption="NGXPRESS INPUTS" />
      </section>

      <!-- Service -->
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">MotionService</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          An SSR-safe facade over motion.dev's
          <code class="text-kesariya-300">animate</code>,
          <code class="text-kesariya-300">inView</code> and
          <code class="text-kesariya-300">scroll</code>. Inject it when a directive is not enough —
          the guards are already handled.
        </p>

        <div class="flex flex-wrap gap-3">
          <span
            class="rounded-full border border-ivory/15 px-4 py-2 font-body text-xs text-ivory/70"
          >
            isBrowser · <span class="text-kesariya-300">{{ motion.isBrowser }}</span>
          </span>
          <span
            class="rounded-full border border-ivory/15 px-4 py-2 font-body text-xs text-ivory/70"
          >
            reduced · <span class="text-kesariya-300">{{ motion.reduced }}</span>
          </span>
        </div>
        <p class="font-body text-xs text-ivory/35">
          Live from this page — flip your OS "reduce motion" setting and reload to see it change.
        </p>

        <app-code-block [code]="serviceSample" />
        <app-api-table [rows]="serviceRows" caption="MEMBERS" />
      </section>

      <!-- Recipes -->
      <section class="flex flex-col gap-6">
        <div class="flex flex-col gap-3">
          <h2 class="font-display text-3xl">Recipes</h2>
          <p class="max-w-2xl font-body text-ivory/60">
            The three directives cover most of a page's micro-interactions. These are the
            combinations worth stealing.
          </p>
        </div>

        <app-example
          title="Staggered grid reveal"
          tag="NGXINVIEW"
          note="Delay by index and a grid becomes a cascade. Each host animates itself when it enters, so there is nothing to orchestrate and nothing to keep in sync."
          [code]="staggerSample"
        >
          <button type="button" (click)="replayGrid()" [class]="chip(false)">replay ↻</button>
          <div class="mt-4 grid gap-3 sm:grid-cols-3">
            @if (showGrid()) {
              @for (card of gridCards; track card; let i = $index) {
                <div
                  ngxInView
                  preset="fade-up"
                  [delay]="i * 0.08"
                  class="rounded-xl border border-ivory/10 bg-ink-soft p-5"
                >
                  <p class="font-devanagari text-xl text-kesariya-300" lang="sa">{{ card }}</p>
                  <p class="mt-1 font-body text-[10px] tracking-[0.25em] text-ivory/35">
                    DELAY {{ i * 80 }}MS
                  </p>
                </div>
              }
            }
          </div>
        </app-example>

        <app-example
          title="Replay on every pass"
          tag="NGXINVIEW"
          note="once=false re-hides the host when it leaves the viewport. Good for a long page where a reader scrolls back up; bad for anything they need to read."
          [code]="replaySample"
        >
          <div class="h-48 overflow-y-auto rounded-xl border border-ivory/10 p-6">
            <div class="h-40"></div>
            <p
              ngxInView
              preset="fade"
              [once]="false"
              class="rounded-lg bg-sindoor-500/15 px-5 py-4 font-body text-sm text-ivory/85"
            >
              Scroll me out of this box and back — the reveal runs again.
            </p>
            <div class="h-40"></div>
          </div>
        </app-example>

        <app-example
          title="Contact rows"
          tag="NGXHOVERSPRING"
          note="A small scale plus a lift of a few pixels is enough. Anything larger reads as a bounce and starts fighting the pointer."
          [code]="listSample"
        >
          <div class="divide-y divide-ivory/10">
            @for (row of contacts; track row.label) {
              <a
                ngxHoverSpring
                [scale]="1.02"
                [lift]="-3"
                class="flex cursor-pointer items-baseline justify-between gap-6 py-4"
              >
                <span class="font-body text-sm text-ivory/80">{{ row.label }}</span>
                <span class="font-body text-sm text-ivory/40">{{ row.value }}</span>
              </a>
            }
          </div>
        </app-example>

        <app-example
          title="Hover and press together"
          tag="NGXHOVERSPRING + NGXPRESS"
          note="Attribute directives compose on one host: the spring owns hover, the press owns pointer-down. They animate the same transform without fighting, because both go through WAAPI."
          [code]="combinedSample"
        >
          <button
            type="button"
            ngxHoverSpring
            ngxPress
            [scale]="1.06"
            [lift]="-3"
            [depth]="0.92"
            class="rounded-full bg-sindoor-500 px-8 py-4 font-body text-sm font-semibold text-ivory"
          >
            Hire once
          </button>
        </app-example>

        <app-example
          title="Imperative animation"
          tag="MOTIONSERVICE"
          note="When a directive is not enough, inject the service. Keyframe arrays behave exactly as in motion.dev, and the SSR guard is already handled for you."
          [code]="imperativeSample"
          lang="ts"
        >
          <div class="flex flex-wrap items-center gap-4">
            <div
              #target
              class="grid size-20 place-items-center rounded-2xl bg-kesariya-500/20 font-devanagari text-2xl text-kesariya-300 ring-1 ring-kesariya-500/30"
            >
              शक्ति
            </div>
            <button type="button" (click)="pop(target)" [class]="chip(false)">pop</button>
            <button type="button" (click)="shake(target)" [class]="chip(false)">shake</button>
            <button type="button" (click)="spin(target)" [class]="chip(false)">spin</button>
          </div>
        </app-example>
      </section>
    </app-docs-shell>
  `,
  styles: ':where(:host){display:block}',
})
export class MotionDocs {
  protected readonly pkg = packageByRoute('motion');
  protected readonly motion = inject(MotionService);
  private readonly analytics = inject(AnalyticsService);
  protected readonly inViewSample = IN_VIEW;
  protected readonly hoverSample = HOVER;
  protected readonly serviceSample = SERVICE;
  protected readonly inViewRows = IN_VIEW_ROWS;
  protected readonly hoverRows = HOVER_ROWS;
  protected readonly pressRows = PRESS_ROWS;
  protected readonly serviceRows = SERVICE_ROWS;

  protected readonly presets: InViewPreset[] = ['fade', 'fade-up', 'slide-left', 'slide-right'];
  protected readonly preset = signal<InViewPreset>('fade-up');
  protected readonly show = signal(true);

  protected readonly depths = [0.97, 0.9];
  protected readonly cards = [
    { dev: 'स्पर्श', label: 'Default lift', scale: 1.03, lift: -2 },
    { dev: 'उत्थान', label: 'Taller lift', scale: 1.05, lift: -8 },
    { dev: 'विस्तार', label: 'Scale only', scale: 1.08, lift: 0 },
  ];

  protected choose(p: InViewPreset): void {
    this.analytics.playground('preset', p);
    this.preset.set(p);
    this.replay();
  }

  /** Remount the target so the entrance runs again — `once` is true by default. */
  protected replay(): void {
    this.show.set(false);
    setTimeout(() => this.show.set(true), 60);
  }

  protected readonly staggerSample = STAGGER;
  protected readonly replaySample = REPLAY;
  protected readonly listSample = LIST;
  protected readonly combinedSample = COMBINED;
  protected readonly imperativeSample = IMPERATIVE;

  protected readonly gridCards = ['वीर', 'शान्त', 'रौद्र', 'हास्य', 'अद्भुत', 'करुण'];
  protected readonly showGrid = signal(true);
  protected readonly contacts = [
    { label: 'Email', value: 'hello@sachinsingh.me' },
    { label: 'GitHub', value: '@CodeWithSachin' },
    { label: 'Location', value: 'Bengaluru, भारत' },
  ];

  protected replayGrid(): void {
    this.analytics.playground('replay_grid');
    this.showGrid.set(false);
    setTimeout(() => this.showGrid.set(true), 60);
  }

  protected pop(el: HTMLElement): void {
    this.analytics.playground('imperative', 'pop');
    this.motion.animate(
      el,
      { scale: [1, 1.25, 0.95, 1] },
      { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    );
  }

  protected shake(el: HTMLElement): void {
    this.analytics.playground('imperative', 'shake');
    this.motion.animate(el, { x: [0, -8, 8, -5, 5, 0] }, { duration: 0.4 });
  }

  protected spin(el: HTMLElement): void {
    this.analytics.playground('imperative', 'spin');
    this.motion.animate(el, { rotate: [0, 360] }, { duration: 0.7, ease: [0.22, 1, 0.36, 1] });
  }

  protected chip(active: boolean): string {
    return active
      ? 'rounded-full bg-ivory px-4 py-2 font-body text-xs text-ink'
      : 'rounded-full border border-ivory/15 px-4 py-2 font-body text-xs text-ivory/60 hover:border-ivory/40';
  }
}
