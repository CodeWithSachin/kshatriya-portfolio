import { ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core';
import gsap from 'gsap';
import { ScrubTimelineDirective } from '@code_with_sachin/ngx-gsap';
import { InViewDirective } from '@code_with_sachin/ngx-motion';
import { chapterIndex, chapterNumeral } from '../core/chapters';

/**
 * ABOUT — "I AM STILL ALIVE." (जीवितोऽस्मि)
 * Giant sindoor outline headline, bio + dotted spec table, and the Mewar
 * Suryavansha sun crest crossfading sketch → filled as the section scrolls
 * (plan §3 CH 02 / §4.5).
 */
@Component({
  selector: 'app-about',
  imports: [ScrubTimelineDirective, InViewDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="about"
      class="grain relative overflow-hidden bg-ink px-6 py-40 md:px-16"
      ngxScrub
      start="top 85%"
      end="bottom 20%"
      [scrub]="0.6"
      (timelineReady)="build($event)"
    >
      <!-- Suryavansha crest, sketch → filled -->
      <div
        class="crest pointer-events-none absolute right-[-12%] top-1/2 z-0 aspect-square w-[70vw] max-w-4xl -translate-y-1/2 opacity-90 md:right-[-6%] md:w-[46vw]"
        aria-hidden="true"
      >
        <img
          class="sun-sketch absolute inset-0 h-full w-full"
          src="img/sun-sketch.svg"
          alt=""
          draggable="false"
        />
        <img
          class="sun-filled absolute inset-0 h-full w-full opacity-0"
          src="img/sun-filled.svg"
          alt=""
          draggable="false"
        />
      </div>

      <!-- watermark -->
      <span
        class="text-stroke pointer-events-none absolute right-6 top-16 z-0 font-display text-[22vw] leading-none opacity-20 md:text-[14vw]"
        aria-hidden="true"
        >{{ index }}</span
      >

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
            <p ngxInView preset="fade-up">
              Senior Software Engineer. Based in
              <span class="text-sindoor-300">Bengaluru — India</span>. Survived an MCA at Manipal,
              mastered 4+ years of <span class="text-kesariya-500">Angular sorcery</span> — versions
              6 through 21. Still debugging my life.
            </p>
            <p ngxInView preset="fade-up" [delay]="0.12">
              I build platforms the way a <span class="text-sindoor-300">talwar gets forged</span> —
              slow, obsessive, a little dramatic. Signals, SSR, monorepos, and the quiet parts of a
              product nobody notices when they're done right — currently a cinematic CPE platform
              serving 70,000+ professionals, built solo on the frontend.
            </p>
          </div>

          <!-- spec table -->
          <dl class="max-w-md self-end font-body text-sm">
            @for (row of specs; track row.label) {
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
    </section>
  `,
})
export class About {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly numeral = chapterNumeral('about');
  protected readonly index = chapterIndex('about');

  protected readonly specs = [
    { label: 'LOCATION', value: 'Bengaluru · India', sa: 'भारत', dot: false },
    { label: 'ROLE', value: 'Senior Software Engineer', sa: '', dot: false },
    { label: 'YEARS', value: '4+ in the craft', sa: '', dot: false },
    { label: 'STATUS', value: 'Available for work · 2026', sa: '', dot: true },
  ];

  protected build(tl: gsap.core.Timeline): void {
    const stage = this.host.nativeElement;
    const sketch = stage.querySelector<HTMLElement>('.sun-sketch');
    const filled = stage.querySelector<HTMLElement>('.sun-filled');
    const crest = stage.querySelector<HTMLElement>('.crest');

    if (filled) tl.fromTo(filled, { autoAlpha: 0 }, { autoAlpha: 1, duration: 6, ease: 'none' }, 0);
    if (sketch)
      tl.fromTo(sketch, { autoAlpha: 0.9 }, { autoAlpha: 0.15, duration: 6, ease: 'none' }, 0);
    if (crest) tl.fromTo(crest, { rotate: -8 }, { rotate: 6, duration: 6, ease: 'none' }, 0);
  }
}
