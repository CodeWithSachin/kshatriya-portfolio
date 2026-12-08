import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollService, ScrubTimelineDirective } from '@code_with_sachin/ngx-gsap';
import { MotionService } from '@code_with_sachin/ngx-motion';
import { AnalyticsService } from '../core/analytics/analytics.service';
import { chapterNumeral } from '../core/chapters';
import { ContentService } from '../core/content.service';
import { ViewportService } from '../core/viewport.service';
import { JourneyMap } from './journey-map';

/** Timeline length, in arbitrary units the tweens are placed against. */
const TOTAL = 12;

/**
 * Where in the chapter's scroll each act is best seen: Mumbai lit with the
 * route setting off, the route finished at Bengaluru, and every arc landed.
 */
const ACT_STOPS = [0.12, 0.44, 0.985];

/**
 * Where each act begins, matching the map: Mumbai from the top, Bengaluru as
 * the route arrives, the world as the view pulls back.
 */
const ACT_STARTS = [0, 0.36, 0.5];

/**
 * भूमि THE JOURNEY — from India, for the world.
 *
 * A sticky stage over a real map. Scrolling runs the route from Mumbai to
 * Bengaluru, settles on Bengaluru as home base, then pulls back to the world
 * as arcs reach the United States: built here, served there. The third act is
 * an audience, never a workplace.
 *
 * It can be driven by hand as well: the three stops along the bottom, and the
 * city pins on the map, jump straight to their part of the story.
 *
 * Under reduced motion there is no pinning: the finished map and all three
 * acts are simply laid out to read.
 */
@Component({
  selector: 'app-journey',
  imports: [ScrubTimelineDirective, JourneyMap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="journey"
      class="relative bg-ink"
      [style.height.vh]="reduced() ? null : vp.mobile() ? 420 : 560"
      ngxScrub
      start="top top"
      end="bottom bottom"
      [scrub]="0.5"
      (timelineReady)="build($event)"
    >
      <div
        [class]="
          reduced() ? 'relative px-6 py-24 md:px-16' : 'sticky top-0 h-screen overflow-hidden'
        "
      >
        @if (!reduced()) {
          <!-- progress hairline -->
          <span class="absolute inset-x-0 top-0 z-30 block h-px bg-ivory/10">
            <span class="bar absolute inset-y-0 left-0 w-0 bg-sindoor-500"></span>
          </span>
        }

        <header
          class="pointer-events-none z-20 flex flex-col gap-1 text-[10px] tracking-[0.35em] text-sindoor-300 sm:flex-row sm:items-baseline sm:justify-between"
          [class]="
            reduced() ? 'mb-10' : 'absolute inset-x-0 top-20 px-6 py-2 md:px-16 xl:top-28 xl:py-5'
          "
        >
          <span>
            <span class="font-devanagari text-sm" lang="sa">{{ numeral }} · भूमि</span> · THE JOURNEY
          </span>
          <span class="text-ivory/40">
            FROM INDIA
            <span class="font-devanagari text-sm text-kesariya-500" lang="hi">भारत से</span>
            · FOR THE WORLD
          </span>
        </header>

        <!-- the map: below xl it keeps the upper part of the stage, the text the lower -->
        <div
          [class]="
            reduced()
              ? 'aspect-[1000/520] w-full'
              : 'absolute inset-x-0 bottom-[54%] top-32 z-0 xl:bottom-0 xl:top-14'
          "
        >
          <app-journey-map (actSelected)="goTo($event, 'map')" />
        </div>

        @if (!reduced()) {
          <!-- the stops: where we are, and a way to jump -->
          <nav
            class="absolute inset-x-0 bottom-[54%] z-20 flex translate-y-full justify-center gap-1.5 px-3 pt-2 sm:gap-2 xl:bottom-6 xl:translate-y-0 xl:pt-0"
            aria-label="Journey stops"
          >
            @for (stop of stops; track stop; let i = $index) {
              <button
                type="button"
                (click)="goTo(i)"
                [attr.aria-current]="active() === i ? 'step' : null"
                class="whitespace-nowrap rounded-full border px-3 py-2 font-body text-[9px] tracking-[0.18em] backdrop-blur-sm transition-colors duration-300 sm:px-4 sm:text-[10px] sm:tracking-[0.25em]"
                [class]="
                  active() === i
                    ? 'border-sindoor-500 bg-sindoor-500 text-ivory'
                    : 'border-ivory/15 bg-ink/50 text-ivory/55 hover:border-ivory/40 hover:text-ivory'
                "
              >
                {{ stop }}
              </button>
            }
          </nav>
        }

        <!-- the three acts -->
        <div [class]="reduced() ? 'mt-12 grid gap-10 md:grid-cols-3' : 'contents'">
          @for (act of acts(); track act.name; let i = $index) {
            <div class="act" [class]="reduced() ? '' : overlay + ' ' + positions[i]">
              <p
                class="mb-2 flex items-baseline gap-3 text-[10px] tracking-[0.3em] text-ivory/50 xl:mb-3"
              >
                <span class="font-devanagari text-xl text-sindoor-300" lang="sa">{{
                  act.dev
                }}</span>
                {{ act.kicker }}
              </p>
              <h3
                class="font-display text-[8vw] leading-[0.95] text-ivory sm:text-5xl 2xl:text-6xl"
              >
                {{ act.name }}
              </h3>
              <p class="mt-2 text-[10px] tracking-[0.3em] text-sindoor-300 xl:mt-3 xl:text-[11px]">
                {{ act.tag }}
              </p>
              <p
                class="mt-3 font-body text-sm leading-snug text-ivory/65 sm:text-base sm:leading-normal xl:mt-4"
              >
                {{ act.body }}
              </p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Journey {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly map = viewChild.required(JourneyMap);
  private readonly content = inject(ContentService);
  private readonly scroll = inject(ScrollService);
  private readonly analytics = inject(AnalyticsService);
  protected readonly vp = inject(ViewportService);

  protected readonly stops = ['MUMBAI', 'BENGALURU', 'THE WORLD'];
  /** The act the scroll position is currently in. */
  protected readonly active = signal(0);

  private readonly motion = inject(MotionService);

  /**
   * Reduced motion swaps the pinned stage for a static layout. The server
   * cannot know the preference, so both sides first render the pinned layout
   * and the browser switches after hydration. Deciding it during render
   * instead leaves the server's classes behind on the client.
   */
  protected readonly reduced = signal(false);

  protected readonly numeral = chapterNumeral('journey');
  protected readonly acts = computed(() => this.content.site().journey);

  /**
   * An act as an overlay card. Up to large tablets the map keeps the top of the
   * stage and the act sits underneath; from xl (1280px) the map takes the whole
   * stage and each act is placed over it. Below that there is not enough room
   * beside the map for a card without covering the cities.
   */
  protected readonly overlay =
    'absolute inset-x-4 bottom-4 z-10 rounded-lg p-2 ' +
    'md:inset-x-16 xl:inset-x-auto xl:bg-ink/40 xl:p-6 xl:backdrop-blur-sm';
  /** Mumbai left, Bengaluru right, the audience bottom-left under the arcs. */
  protected readonly positions = [
    'xl:bottom-auto xl:left-16 xl:top-1/2 xl:w-[34vw] xl:max-w-md xl:-translate-y-1/2',
    'xl:bottom-auto xl:right-16 xl:top-1/2 xl:w-[34vw] xl:max-w-md xl:-translate-y-1/2',
    // Wider and shorter than the others, so it stays below the United States.
    'xl:bottom-20 xl:left-16 xl:w-[40vw] xl:max-w-xl',
  ];

  /** Scrolls the chapter to the point where the given act is fully told. */
  protected goTo(act: number, source: 'map' | 'tab' = 'tab'): void {
    this.analytics.track({ name: 'journey_select', params: { act, source } });
    const section = this.host.nativeElement.querySelector<HTMLElement>('#journey');
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    this.scroll.scrollTo('#journey', Math.round(ACT_STOPS[act] * travel));
  }

  constructor() {
    afterNextRender(() => this.reduced.set(this.motion.reduced));
  }

  protected build(tl: gsap.core.Timeline): void {
    if (this.motion.reduced) return;

    const stage = this.host.nativeElement;
    const acts = stage.querySelectorAll<HTMLElement>('.act');
    const bar = stage.querySelector<HTMLElement>('.bar');

    // The hairline and the active stop follow raw timeline progress.
    tl.eventCallback('onUpdate', () => {
      const progress = tl.progress();
      if (bar) bar.style.width = `${(progress * 100).toFixed(2)}%`;
      this.active.set(ACT_STARTS.filter((start) => progress >= start).length - 1);
    });
    // An empty tween so the timeline spans the full scroll range.
    tl.to({}, { duration: TOTAL, ease: 'none' }, 0);

    this.map().addTo(tl, TOTAL);

    // Each act's text arrives as its part of the map begins and leaves just
    // before the next one starts.
    acts.forEach((el, i) => {
      const at = ACT_STARTS[i] * TOTAL + 0.3;
      tl.fromTo(
        el,
        { autoAlpha: 0, y: 40 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' },
        at,
      );
      if (i < acts.length - 1) {
        tl.to(
          el,
          { autoAlpha: 0, y: -40, duration: 0.8, ease: 'power2.in' },
          ACT_STARTS[i + 1] * TOTAL - 0.7,
        );
      }
    });
  }
}
