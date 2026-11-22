import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import gsap from 'gsap';
import { ScrubTimelineDirective } from '@code_with_sachin/ngx-gsap';
import { MaskMorph } from '../shared/mask-morph';
import { chapterNumeral } from '../core/chapters';
import { ViewportService } from '../core/viewport.service';

interface Land {
  dev: string;
  chapter: string;
  name: string;
  era: string;
  tag: string;
  body: string;
  side: 'l' | 'r';
}

/**
 * भूमि THE JOURNEY — three lands, three masks (plan §3 CH 05).
 * Sticky 400vh stage: the mask morphs Ganesha → Nandi → Eagle with a
 * glitch dissolve while land texts swap sides; red hairline tracks progress.
 */
@Component({
  selector: 'app-journey',
  imports: [ScrubTimelineDirective, MaskMorph],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="journey"
      class="relative bg-ink"
      [style.height.vh]="vp.mobile() ? 300 : 400"
      ngxScrub
      start="top top"
      end="bottom bottom"
      [scrub]="0.5"
      (timelineReady)="build($event)"
    >
      <div class="sticky top-0 h-screen overflow-hidden">
        <!-- progress hairline -->
        <span class="absolute inset-x-0 top-0 z-30 block h-px bg-ivory/10">
          <span class="bar absolute inset-y-0 left-0 w-0 bg-sindoor-500"></span>
        </span>

        <header
          class="absolute inset-x-0 top-0 z-20 flex items-baseline justify-between px-6 py-5 text-[10px] tracking-[0.35em] text-sindoor-300 md:px-16"
        >
          <span>
            <span class="font-devanagari text-sm" lang="sa">{{ numeral }} · भूमि</span> · THE JOURNEY
          </span>
          <span class="text-ivory/40">THREE LANDS · THREE MASKS</span>
        </header>

        <!-- morphing mask -->
        <div class="absolute inset-x-0 bottom-0 top-14 z-0 flex justify-center">
          <div class="relative aspect-3/4 h-full max-w-[94vw]">
            <app-mask-morph
              #morph
              class="absolute inset-0"
              [srcs]="['img/mask-ganesha.webp', 'img/mask-nandi.webp', 'img/mask-eagle.webp']"
            />
          </div>
        </div>

        <!-- land texts -->
        @for (land of lands; track land.name; let i = $index) {
          <div
            class="land absolute top-1/2 z-10 w-[82vw] max-w-md -translate-y-1/2 rounded-lg bg-ink/50 p-4 opacity-0 backdrop-blur-sm md:w-[42vw] md:bg-transparent md:p-0 md:backdrop-blur-none"
            [class]="
              land.side === 'l' ? 'left-4 md:left-16 text-left' : 'right-4 md:right-16 text-right'
            "
          >
            <p
              class="mb-3 flex items-baseline gap-3 text-[10px] tracking-[0.3em] text-ivory/50"
              [class.justify-end]="land.side === 'r'"
            >
              <span class="font-devanagari text-xl text-sindoor-300" lang="sa">{{ land.dev }}</span>
              CHAPTER · {{ land.chapter }}
            </p>
            <h3 class="font-display text-[9vw] leading-[0.9] text-ivory md:text-7xl">
              {{ land.name }}
            </h3>
            <p class="mt-3 text-[11px] tracking-[0.3em] text-sindoor-300">
              {{ land.era }} · {{ land.tag }}
            </p>
            <p class="mt-4 font-body text-ivory/65">{{ land.body }}</p>
          </div>
        }
      </div>
    </section>
  `,
})
export class Journey {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly morph = viewChild.required(MaskMorph);
  protected readonly vp = inject(ViewportService);

  protected readonly numeral = chapterNumeral('journey');

  protected readonly lands: Land[] = [
    {
      dev: 'मुंबई',
      chapter: 'ONE',
      name: 'MUMBAI',
      era: 'M.21',
      tag: 'WHERE IT BEGAN',
      body: 'Mumbai taught me hunger. Iconicsoft — web presence, R&D, small screens, long locals. The first commits looked like prayers.',
      side: 'l',
    },
    {
      dev: 'बेंगलुरु',
      chapter: 'TWO',
      name: 'BENGALURU',
      era: 'M.22',
      tag: 'THE FORGE',
      body: 'Bengaluru opened the room. Miles Education — four roles in four years: LMS, ATS, then a ground-up SSR platform. I didn’t just learn the stack — I learned the tempo.',
      side: 'r',
    },
    {
      dev: 'अमेरिका',
      chapter: 'THREE',
      name: 'UNITED STATES',
      era: 'M.23',
      tag: 'THE AUDIENCE',
      body: 'I’ve never worked in the US — I build for it. 70,000+ CPA professionals, NASBA compliance, cinematic masterclasses. Their standards became my baseline.',
      side: 'l',
    },
  ];

  protected build(tl: gsap.core.Timeline): void {
    const stage = this.host.nativeElement;
    const lands = stage.querySelectorAll<HTMLElement>('.land');
    const bar = stage.querySelector<HTMLElement>('.bar');
    const morph = this.morph();
    const TOTAL = 12;

    // drive the shader + hairline off raw timeline progress
    tl.eventCallback('onUpdate', () => {
      morph.setProgress(tl.progress());
      if (bar) bar.style.width = `${(tl.progress() * 100).toFixed(2)}%`;
    });
    // dummy tween so the timeline spans the full scrub range
    tl.to({}, { duration: TOTAL, ease: 'none' }, 0);

    const step = TOTAL / this.lands.length; // 4 per land
    lands.forEach((el, i) => {
      const at = i * step + 0.35;
      tl.fromTo(
        el,
        { autoAlpha: 0, y: 40 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' },
        at,
      );
      if (i < lands.length - 1) {
        tl.to(el, { autoAlpha: 0, y: -40, duration: 0.9, ease: 'power2.in' }, at + step - 1.0);
      }
    });
  }
}
