import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  linkedSignal,
  signal,
  viewChildren,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollService, ScrubTimelineDirective } from '@code_with_sachin/ngx-gsap';
import { InViewDirective, MotionService } from '@code_with_sachin/ngx-motion';
import { AnalyticsService } from '../core/analytics/analytics.service';
import { chapterNumeral } from '../core/chapters';
import { ContentService } from '../core/content.service';
import { ViewportService } from '../core/viewport.service';
import { AccentPipe } from '../shared/accent.pipe';

/** How much scrolling each role gets while the career stage is pinned. */
const VH_PER_ROLE = 75;

/**
 * ABOUT — "I AM STILL ALIVE." (जीवितोऽस्मि)
 *
 * Two movements:
 *
 * 1. The bio and spec table, behind them a monumental outlined क्ष (kṣa, the
 *    first syllable of क्षत्रिय) that fills with sindoor from the ground up as
 *    the block scrolls through. It is type, like everything else on the page.
 *
 * 2. The career, pinned. The stage holds still while the page scrolls through
 *    the roles one at a time: the rail on the left advances, and the panel on
 *    the right turns over to the role under the scroll. Clicking a role, or
 *    using the arrow keys, scrolls to it.
 *
 * The stage has to hold the longest role on the shortest screen, so on a
 * short laptop it aligns to the top instead of centring, and on a short phone
 * it shows the first two highlights of a role.
 *
 * Under reduced motion nothing is pinned: the roles are an ordinary tab list.
 */
@Component({
  selector: 'app-about',
  imports: [ScrubTimelineDirective, InViewDirective, AccentPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- overflow-clip, not hidden: hidden would make this a scroll container
         and the pinned career stage below could no longer stick. -->
    <section id="about" class="grain relative overflow-clip bg-ink">
      <div
        class="relative px-6 pb-12 pt-40 md:px-16"
        ngxScrub
        start="top 80%"
        end="bottom 35%"
        [scrub]="0.6"
        (timelineReady)="buildGlyph($event)"
      >
        <!-- क्ष, outlined, filling from the ground up. The outer box takes the
             scroll drift, the inner one the pointer lean, so they never fight. -->
        <div
          class="glyph pointer-events-none absolute right-3 top-48 z-0 select-none md:right-[5%] md:top-36"
          aria-hidden="true"
        >
          <div class="glyph-lean relative font-devanagari" lang="sa">
            <span class="glyph-outline block">क्ष</span>
            <span class="glyph-fill absolute inset-0 block">क्ष</span>
          </div>
        </div>

        <div class="relative z-10">
          <p
            class="mb-10 flex items-baseline justify-between text-[10px] tracking-[0.35em] text-sindoor-300"
          >
            <span
              ><span class="font-devanagari" lang="sa">{{ numeral }}</span> · ABOUT</span
            >
            <span class="text-ivory/40">
              V.S. 2083 ·
              <span class="font-devanagari text-sm text-kesariya-500" lang="sa">जीवितोऽस्मि</span>
            </span>
          </p>

          <h2 class="text-stroke-sindoor font-display text-[13vw] leading-[0.85] md:text-[9vw]">
            I AM STILL<br />ALIVE.
          </h2>

          <div class="mt-16 grid gap-14 md:grid-cols-2 md:gap-20">
            <!-- bio -->
            <div class="max-w-xl space-y-6 font-body text-lg text-ivory/75">
              @for (paragraph of about().bio; track $index) {
                <p ngxInView preset="fade-up" [delay]="0.12 * $index">
                  @for (part of paragraph | accent; track $index) {
                    @if (part.accent < 0) {
                      {{ part.text }}
                    } @else {
                      <span [class]="part.accent % 2 ? 'text-kesariya-500' : 'text-sindoor-300'">{{
                        part.text
                      }}</span>
                    }
                  }
                </p>
              }
            </div>

            <!-- spec table -->
            <dl class="max-w-md self-end font-body text-sm">
              @for (row of about().specs; track row.label) {
                <div
                  class="flex items-baseline gap-3 border-b border-dotted border-ivory/15 py-4"
                  ngxInView
                  preset="fade-up"
                  [delay]="0.05 * $index"
                >
                  <dt class="w-24 shrink-0 text-[10px] tracking-[0.3em] text-ivory/40">
                    {{ row.label }}
                  </dt>
                  <dd class="flex-1 text-right text-ivory/85">
                    @if (row.dot) {
                      <span class="mr-2 inline-block size-1.5 rounded-full bg-sindoor-500"></span>
                    }
                    {{ row.value }}
                    @if (row.sa) {
                      <span class="font-devanagari ml-2 text-kesariya-500" lang="sa">{{
                        row.sa
                      }}</span>
                    }
                  </dd>
                </div>
              }
            </dl>
          </div>
        </div>
      </div>

      <!-- career: the stage pins, the scroll walks through the roles -->
      @if (selected(); as role) {
        <div
          id="career"
          class="career relative"
          [style.height]="
            pinned() ? 'calc(100vh + ' + experiences().length * vhPerRole + 'vh)' : null
          "
          ngxScrub
          start="top top"
          end="bottom bottom"
          [scrub]="true"
          (timelineReady)="buildCareer($event)"
        >
          <div
            class="px-6 md:px-16"
            [class]="
              pinned()
                ? 'sticky top-0 flex h-svh flex-col justify-start overflow-hidden pb-6 pt-24 md:pb-10 [@media(min-height:860px)]:md:justify-center'
                : 'py-24'
            "
          >
            <p
              class="mb-4 flex items-baseline justify-between text-[10px] tracking-[0.35em] text-ivory/40 md:mb-10"
            >
              <span>
                <span class="font-devanagari text-sm text-sindoor-300" lang="sa">यात्रा</span> · THE
                ROAD SO FAR
              </span>
              <span class="tabular-nums text-ivory/60">
                <span class="text-sindoor-300">{{ pad(position() + 1) }}</span>
                / {{ pad(experiences().length) }}
              </span>
            </p>

            <div class="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
              <div
                role="tablist"
                aria-label="Career"
                [attr.aria-orientation]="vp.mobile() ? 'horizontal' : 'vertical'"
                class="rail relative flex gap-2 md:flex-col md:gap-0 md:pl-px"
              >
                <!-- how far through the roles the scroll has come -->
                <span class="rail-track absolute inset-y-0 left-0 hidden w-px bg-ivory/10 md:block">
                  <span class="rail-fill absolute inset-0 origin-top bg-sindoor-500"></span>
                </span>

                @for (item of experiences(); track item.id; let i = $index) {
                  <button
                    #tab
                    type="button"
                    role="tab"
                    [id]="'about-tab-' + item.id"
                    [attr.aria-selected]="item.id === role.id"
                    aria-controls="about-panel"
                    [tabindex]="item.id === role.id ? 0 : -1"
                    (click)="goTo(i)"
                    (keydown)="onKeydown($event)"
                    class="tab group relative rounded-full border px-3 py-2 text-left transition-all duration-500 sm:px-4 md:rounded-none md:border-0 md:py-3 md:pl-8 md:pr-2"
                    [class]="
                      item.id === role.id
                        ? 'is-active border-sindoor-500 bg-sindoor-500/10 md:bg-transparent'
                        : 'border-ivory/15'
                    "
                  >
                    <!-- phones: just the number; the panel carries the rest -->
                    <span class="font-display text-lg leading-none md:hidden">{{
                      pad(i + 1)
                    }}</span>

                    <span class="hidden md:block">
                      <span
                        class="block text-[10px] tracking-[0.3em] transition-colors duration-500"
                        [class]="item.id === role.id ? 'text-sindoor-300' : 'text-ivory/30'"
                      >
                        {{ pad(i + 1) }} · {{ item.period }} · {{ item.city }}
                      </span>
                      <span
                        class="tab-title mt-1 block font-display leading-tight transition-all duration-500"
                        [class]="
                          item.id === role.id
                            ? 'text-3xl text-ivory'
                            : 'text-2xl text-ivory/35 group-hover:text-ivory/70'
                        "
                      >
                        {{ item.company }}
                      </span>
                      <span
                        class="mt-1 block font-body text-sm transition-colors duration-500"
                        [class]="item.id === role.id ? 'text-ivory/60' : 'text-ivory/25'"
                      >
                        {{ item.role }}
                      </span>
                    </span>
                  </button>
                }
              </div>

              <div
                id="about-panel"
                role="tabpanel"
                tabindex="0"
                [attr.aria-labelledby]="'about-tab-' + role.id"
                class="relative overflow-hidden rounded-2xl border border-ivory/12 bg-ink-soft/80 p-5 backdrop-blur-sm md:min-h-[26rem] md:p-10"
              >
                <!-- Keyed on the role, so the whole panel re-enters on every change. -->
                @for (current of [role]; track current.id) {
                  <div class="panel-in" [style.--from]="direction() * 28 + 'px'">
                    <span
                      class="text-stroke pointer-events-none absolute -top-2 right-0 font-display text-8xl leading-none opacity-15 md:text-[11rem]"
                      aria-hidden="true"
                      >{{ pad(position() + 1) }}</span
                    >

                    <p class="rise text-[10px] tracking-[0.3em] text-kesariya-500" [style.--i]="0">
                      {{ current.company }} · {{ current.city }} · {{ current.period }}
                    </p>
                    <h3
                      class="rise mt-2 pr-14 font-display text-xl leading-tight md:mt-3 md:text-4xl"
                      [style.--i]="1"
                    >
                      {{ current.role }}
                    </h3>
                    <p
                      class="rise mt-3 font-body text-[13px] leading-snug text-ivory/70 md:mt-5 md:text-base md:leading-normal"
                      [style.--i]="2"
                    >
                      {{ current.summary }}
                    </p>

                    @if (current.highlights.length) {
                      <ul
                        class="mt-4 space-y-2 font-body text-[13px] leading-snug text-ivory/75 md:mt-6 md:space-y-3 md:text-sm md:leading-normal"
                      >
                        @for (line of current.highlights; track line; let i = $index) {
                          <li
                            class="rise flex gap-3"
                            [class]="i >= 2 ? '[@media(max-height:760px)]:max-md:hidden' : ''"
                            [style.--i]="i + 3"
                          >
                            <span
                              class="mt-2 size-1.5 shrink-0 rounded-full bg-sindoor-500"
                              aria-hidden="true"
                            ></span>
                            {{ line }}
                          </li>
                        }
                      </ul>
                    }

                    @if (current.tools.length) {
                      <div
                        class="rise mt-6 hidden flex-wrap gap-2 sm:flex md:mt-8"
                        [style.--i]="current.highlights.length + 3"
                      >
                        @for (tool of current.tools; track tool) {
                          <span
                            class="rounded-full border border-ivory/15 px-3 py-1 font-body text-[10px] tracking-[0.2em] text-ivory/55"
                          >
                            {{ tool }}
                          </span>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            </div>

            @if (pinned()) {
              <p
                class="mt-10 hidden text-center text-[10px] tracking-[0.35em] text-ivory/30 md:block"
              >
                KEEP SCROLLING · <span class="font-devanagari" lang="sa">अग्रे</span>
              </p>
            }
          </div>
        </div>
      }
    </section>
  `,
  styles: `
    /* The monumental क्ष. */
    /* On phones it sits beside the two-line headline, not behind it. */
    .glyph {
      font-size: 38vw;
      line-height: 1;
    }
    @media (min-width: 48rem) {
      .glyph {
        font-size: 34vw;
      }
    }
    .glyph-outline {
      color: transparent;
      -webkit-text-stroke: 1px color-mix(in srgb, var(--color-sindoor-500) 55%, transparent);
    }
    .glyph-fill {
      color: var(--color-sindoor-900);
      /* --fill runs 0% → 100% with the scroll: the colour rises from the base. */
      clip-path: inset(calc(100% - var(--fill, 0%)) 0 0 0);
    }

    /* The rail fills as the scroll walks the roles. */
    .rail-fill {
      transform: scaleY(var(--progress, 0));
    }
    .tab.is-active .tab-title {
      letter-spacing: 0.01em;
    }

    /* Each line of the panel rises in turn, from the direction of travel. */
    .rise {
      animation: rise 0.55s var(--ease-silk) both;
      animation-delay: calc(var(--i, 0) * 55ms);
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(var(--from, 28px));
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .rise {
        animation: none;
      }
    }
  `,
})
export class About {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly content = inject(ContentService);
  private readonly motion = inject(MotionService);
  private readonly scroll = inject(ScrollService);
  private readonly analytics = inject(AnalyticsService);
  protected readonly vp = inject(ViewportService);
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  protected readonly numeral = chapterNumeral('about');
  protected readonly vhPerRole = VH_PER_ROLE;

  protected readonly about = computed(() => this.content.site().about);
  protected readonly experiences = this.content.experiences;

  /**
   * Whether the career stage pins and follows the scroll. Server and browser
   * both start pinned and the browser unpins after hydration under reduced
   * motion; deciding during render would leave the server's classes behind.
   */
  protected readonly pinned = signal(true);

  /**
   * The chosen role. Starts on the most recent one, and falls back to it again
   * if the list changes and the chosen role is no longer in it.
   */
  protected readonly selectedId = linkedSignal<string[], string | undefined>({
    source: () => this.experiences().map((item) => item.id),
    computation: (ids, previous) =>
      previous?.value && ids.includes(previous.value) ? previous.value : ids[0],
  });
  protected readonly selected = computed(() =>
    this.experiences().find((item) => item.id === this.selectedId()),
  );
  protected readonly position = computed(() =>
    this.experiences().findIndex((item) => item.id === this.selectedId()),
  );
  /** 1 when the last change moved forward through the roles, -1 when back. */
  protected readonly direction = signal(1);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (this.motion.reduced) {
        this.pinned.set(false);
        return;
      }
      if (this.vp.coarse()) return;

      // The glyph leans a few pixels toward the pointer. Mouse only.
      const section = this.host.nativeElement.querySelector<HTMLElement>('#about');
      const lean = this.host.nativeElement.querySelector<HTMLElement>('.glyph-lean');
      if (!section || !lean) return;

      const moveX = gsap.quickTo(lean, 'x', { duration: 0.9, ease: 'power3.out' });
      const moveY = gsap.quickTo(lean, 'y', { duration: 0.9, ease: 'power3.out' });
      const onMove = (event: PointerEvent) => {
        moveX((event.clientX / window.innerWidth - 0.5) * 40);
        moveY((event.clientY / window.innerHeight - 0.5) * 40);
      };
      section.addEventListener('pointermove', onMove, { passive: true });
      destroyRef.onDestroy(() => {
        section.removeEventListener('pointermove', onMove);
        gsap.killTweensOf(lean);
      });
    });
  }

  /** 3 → '03' */
  protected pad(value: number): string {
    return String(value).padStart(2, '0');
  }

  private select(index: number): void {
    const item = this.experiences()[index];
    if (!item || item.id === this.selectedId()) return;
    this.direction.set(index > this.position() ? 1 : -1);
    this.selectedId.set(item.id);
  }

  /**
   * Goes to a role. While pinned that means scrolling to its stretch of the
   * stage, and the selection follows the scroll; unpinned, it selects directly.
   */
  protected goTo(index: number): void {
    this.analytics.track({ name: 'about_select', params: { index } });
    if (!this.pinned()) {
      this.select(index);
      return;
    }
    const stage = this.host.nativeElement.querySelector<HTMLElement>('#career');
    if (!stage) return;
    const travel = stage.offsetHeight - window.innerHeight;
    const middleOfRole = (index + 0.5) / this.experiences().length;
    this.scroll.scrollTo('#career', Math.round(middleOfRole * travel));
  }

  /** Arrow keys, Home and End move through the roles, as a tab list should. */
  protected onKeydown(event: KeyboardEvent): void {
    const count = this.experiences().length;
    const current = this.position();
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    const back = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    const next = forward
      ? (current + 1) % count
      : back
        ? (current + count - 1) % count
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? count - 1
            : -1;
    if (next < 0) return;

    event.preventDefault();
    this.goTo(next);
    this.tabs()[next]?.nativeElement.focus({ preventScroll: true });
  }

  /** The glyph fills and drifts as the opening block scrolls through. */
  protected buildGlyph(tl: gsap.core.Timeline): void {
    const stage = this.host.nativeElement;
    const fill = stage.querySelector<HTMLElement>('.glyph-fill');
    const glyph = stage.querySelector<HTMLElement>('.glyph');

    if (fill)
      tl.fromTo(fill, { '--fill': '0%' }, { '--fill': '100%', duration: 6, ease: 'none' }, 0);
    if (glyph) tl.fromTo(glyph, { y: 60 }, { y: -60, duration: 6, ease: 'none' }, 0);
  }

  /** The pinned stage: scroll progress picks the role and fills the rail. */
  protected buildCareer(tl: gsap.core.Timeline): void {
    if (this.motion.reduced) return;
    const rail = this.host.nativeElement.querySelector<HTMLElement>('.rail');

    tl.to({}, { duration: 1, ease: 'none' }, 0);
    tl.eventCallback('onUpdate', () => {
      const progress = tl.progress();
      const count = this.experiences().length;
      this.select(Math.min(count - 1, Math.floor(progress * count)));
      rail?.style.setProperty('--progress', progress.toFixed(4));
    });
  }
}
