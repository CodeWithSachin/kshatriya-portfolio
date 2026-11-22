import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { ScrubTimelineDirective } from '@code_with_sachin/ngx-gsap';
import { MotionService } from '@code_with_sachin/ngx-motion';
import { chapterNumeral } from '../core/chapters';
import { ContentService } from '../core/content.service';
import { ViewportService } from '../core/viewport.service';
import { JourneyMap } from './journey-map';

/** Timeline length. Each of the three acts owns a third of it. */
const TOTAL = 12;

/**
 * भूमि THE JOURNEY — two cities, one audience.
 *
 * A sticky stage over a real map. Scrolling runs the route from Mumbai to
 * Bengaluru, settles on Bengaluru as home base, then pulls back to the world
 * as arcs reach the United States: built here, served there. The third act is
 * an audience, never a workplace.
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
      [style.height.vh]="reduced ? null : vp.mobile() ? 300 : 400"
      ngxScrub
      start="top top"
      end="bottom bottom"
      [scrub]="0.5"
      (timelineReady)="build($event)"
    >
      <div
        [class]="reduced ? 'relative px-6 py-24 md:px-16' : 'sticky top-0 h-screen overflow-hidden'"
      >
        @if (!reduced) {
          <!-- progress hairline -->
          <span class="absolute inset-x-0 top-0 z-30 block h-px bg-ivory/10">
            <span class="bar absolute inset-y-0 left-0 w-0 bg-sindoor-500"></span>
          </span>
        }

        <header
          class="z-20 flex items-baseline justify-between text-[10px] tracking-[0.35em] text-sindoor-300"
          [class]="reduced ? 'mb-10' : 'absolute inset-x-0 top-0 px-6 py-5 md:px-16'"
        >
          <span>
            <span class="font-devanagari text-sm" lang="sa">{{ numeral }} · भूमि</span> · THE JOURNEY
          </span>
          <span class="text-ivory/40">TWO CITIES · ONE AUDIENCE</span>
        </header>

        <!-- the map: on phones it keeps the upper part of the stage, the text the lower -->
        <div
          [class]="
            reduced
              ? 'aspect-[1000/520] w-full'
              : 'absolute inset-x-0 bottom-[44%] top-14 z-0 md:bottom-0'
          "
        >
          <app-journey-map />
        </div>

        <!-- the three acts -->
        <div [class]="reduced ? 'mt-12 grid gap-10 md:grid-cols-3' : 'contents'">
          @for (act of acts(); track act.name; let i = $index) {
            <div class="act" [class]="reduced ? '' : overlay + ' ' + positions[i]">
              <p class="mb-3 flex items-baseline gap-3 text-[10px] tracking-[0.3em] text-ivory/50">
                <span class="font-devanagari text-xl text-sindoor-300" lang="sa">{{
                  act.dev
                }}</span>
                {{ act.kicker }}
              </p>
              <h3 class="font-display text-[9vw] leading-[0.9] text-ivory md:text-6xl">
                {{ act.name }}
              </h3>
              <p class="mt-3 text-[11px] tracking-[0.3em] text-sindoor-300">{{ act.tag }}</p>
              <p class="mt-4 font-body text-ivory/65">{{ act.body }}</p>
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
  protected readonly vp = inject(ViewportService);

  /** Read once: the layout itself differs, so it must not flip mid-session. */
  protected readonly reduced = inject(MotionService).reduced;

  protected readonly numeral = chapterNumeral('journey');
  protected readonly acts = computed(() => this.content.site().journey);

  /** An act as an overlay card: bottom of the stage on phones, placed per act from md up. */
  protected readonly overlay =
    'absolute inset-x-4 bottom-6 z-10 rounded-lg bg-ink/70 p-5 backdrop-blur-sm ' +
    'md:inset-x-auto md:w-[36vw] md:max-w-md md:bg-ink/40 md:p-6';
  /** Mumbai left, Bengaluru right, the audience bottom-left under the arcs. */
  protected readonly positions = [
    'md:bottom-auto md:left-16 md:top-1/2 md:-translate-y-1/2',
    'md:bottom-auto md:right-16 md:top-1/2 md:-translate-y-1/2',
    'md:bottom-16 md:left-16',
  ];

  protected build(tl: gsap.core.Timeline): void {
    if (this.reduced) return;

    const stage = this.host.nativeElement;
    const acts = stage.querySelectorAll<HTMLElement>('.act');
    const bar = stage.querySelector<HTMLElement>('.bar');

    // The hairline follows raw timeline progress.
    tl.eventCallback('onUpdate', () => {
      if (bar) bar.style.width = `${(tl.progress() * 100).toFixed(2)}%`;
    });
    // An empty tween so the timeline spans the full scroll range.
    tl.to({}, { duration: TOTAL, ease: 'none' }, 0);

    this.map().addTo(tl, TOTAL);

    const step = TOTAL / acts.length;
    acts.forEach((el, i) => {
      const at = i * step + 0.35;
      tl.fromTo(
        el,
        { autoAlpha: 0, y: 40 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' },
        at,
      );
      if (i < acts.length - 1) {
        tl.to(el, { autoAlpha: 0, y: -40, duration: 0.9, ease: 'power2.in' }, at + step - 1.0);
      }
    });
  }
}
