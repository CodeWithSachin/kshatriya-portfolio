import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import gsap from 'gsap';
import {
  FrameSequenceComponent,
  MarqueeDirective,
  ScrubTimelineDirective,
} from '@code_with_sachin/ngx-gsap';
import { PetalsCanvas } from '../layout/petals-canvas';
import { ViewportService } from '../core/viewport.service';
import { PauseOffscreen } from '../shared/pause-offscreen';

interface QuoteLine {
  sa: string;
  pre: string;
  hot: string;
  post: string;
}

/**
 * CH 01.5 · THE SLASH — pinned cinematic (plan §3 / §4.5).
 * Sticky 500vh stage; one scrubbed timeline drives:
 *  - Bhagavad Gita 2.3, one pada at a time (Sanskrit + English, hot word in red)
 *  - the talwar descending/rotating through the frame
 *  - ghost-word layers (FEAR × TREMBLE × DREAD × FLINCH) sliding at
 *    different speeds
 * Continuous layers (not scrubbed): GO ANYWAY band, bottom whisper strip, ash.
 */
@Component({
  selector: 'app-slash',
  imports: [
    ScrubTimelineDirective,
    MarqueeDirective,
    PauseOffscreen,
    PetalsCanvas,
    FrameSequenceComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="slash"
      class="relative bg-ink"
      [style.height.vh]="vp.mobile() ? 360 : 500"
      ngxScrub
      start="top top"
      end="bottom bottom"
      [scrub]="0.6"
      (timelineReady)="build($event)"
    >
      <div class="sticky top-0 h-screen overflow-hidden">
        <app-petals-canvas
          variant="ash"
          [density]="vp.mobile() ? 36 : 70"
          class="absolute inset-0 z-0"
        />

        <!-- ghost word layers -->
        <div
          class="ghost-a pointer-events-none absolute left-0 top-[12%] z-0 w-max whitespace-nowrap font-display text-[11vw] leading-none text-ivory/5"
        >
          FLINCH <span class="text-ivory/10">×</span> FEAR
          <span class="text-ivory/10">×</span> TREMBLE <span class="text-ivory/10">×</span> DREAD
          <span class="text-ivory/10">×</span> FLINCH <span class="text-ivory/10">×</span> FEAR
        </div>
        <div
          class="ghost-b pointer-events-none absolute left-0 top-[64%] z-0 w-max whitespace-nowrap font-display text-[11vw] leading-none text-ivory/5"
        >
          DREAD <span class="text-ivory/10">×</span> FLINCH
          <span class="text-ivory/10">×</span> FEAR <span class="text-ivory/10">×</span> TREMBLE
          <span class="text-ivory/10">×</span> DREAD <span class="text-ivory/10">×</span> FLINCH
        </div>

        <!-- GO ANYWAY band (continuous marquee) -->
        <div
          class="pointer-events-none absolute left-[-10%] top-[42%] z-10 w-[120%] -rotate-3 opacity-60"
        >
          <div
            ngxMarquee
            appPauseOffscreen
            [speed]="60"
            class="font-display text-[6vw] leading-none text-sindoor-700"
          >
            <span class="mx-8">GO ANYWAY</span>
            <span class="font-devanagari mx-8" lang="sa">क्षात्रधर्म</span>
            <span class="mx-8">GO ANYWAY</span>
            <span class="font-devanagari mx-8" lang="sa">क्षात्रधर्म</span>
          </div>
        </div>

        <!-- talwar — 48-frame video sequence driven by this chapter's timeline.
             Wrapper div owns positioning (host styles can't fight consumer classes).
             Frames carry TRUE alpha (luma-keyed via scripts/key-frames.mjs), so
             ghost words / GO ANYWAY show through — no blend mode needed. -->
        <div class="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
          <ngx-frame-sequence
            #talwarSeq
            class="relative block h-full w-full"
            [frames]="talwarFrames"
            [external]="true"
            fit="contain"
          />
        </div>

        <!-- quote stage -->
        <figure class="absolute inset-0 z-30">
          <blockquote lang="en">
            @for (line of lines; track line.sa) {
              <div class="q-line absolute inset-x-6 top-1/2 -translate-y-1/2 text-center opacity-0">
                <span class="font-devanagari block text-xl text-kesariya-500 md:text-3xl" lang="sa">
                  {{ line.sa }}
                </span>
                <span class="mt-4 block font-display text-4xl leading-tight text-ivory md:text-7xl">
                  {{ line.pre }}<span class="text-sindoor-300">{{ line.hot }}</span
                  >{{ line.post }}
                </span>
              </div>
            }
          </blockquote>
          <figcaption
            class="q-attr absolute inset-x-6 top-[68%] text-center text-[10px] tracking-[0.4em] text-ivory/50 opacity-0"
          >
            — <span class="font-devanagari text-sm text-kesariya-500" lang="sa">भगवद्गीता २.३</span>
            · BHAGAVAD GITA 2.3
          </figcaption>
        </figure>

        <!-- bottom whisper strip -->
        <div class="pointer-events-none absolute inset-x-0 bottom-6 z-10 opacity-50">
          <div
            ngxMarquee
            appPauseOffscreen
            [speed]="40"
            [direction]="-1"
            class="font-display text-2xl italic text-ivory/20"
          >
            <span class="mx-6">the hand will shake</span
            ><span class="mx-6 text-sindoor-700">·</span>
            <span class="mx-6">the heart will not</span><span class="mx-6 text-sindoor-700">·</span>
            <span class="mx-6">the hand will shake</span
            ><span class="mx-6 text-sindoor-700">·</span>
            <span class="mx-6">the heart will not</span><span class="mx-6 text-sindoor-700">·</span>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Slash {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly talwarSeq = viewChild.required(FrameSequenceComponent);
  protected readonly vp = inject(ViewportService);

  protected readonly talwarFrames = Array.from(
    { length: 48 },
    (_, i) => `frames/talwar/f${String(i + 1).padStart(2, '0')}.webp`,
  );

  protected readonly lines: QuoteLine[] = [
    {
      sa: 'क्लैब्यं मा स्म गमः पार्थ',
      pre: 'Yield not to ',
      hot: 'weakness',
      post: ', O Pārtha —',
    },
    { sa: 'नैतत्त्वय्युपपद्यते', pre: 'it does ', hot: 'not befit', post: ' you.' },
    {
      sa: 'क्षुद्रं हृदयदौर्बल्यं त्यक्त्वा',
      pre: 'Cast off this petty ',
      hot: 'faint-heartedness',
      post: ' —',
    },
    { sa: 'उत्तिष्ठ परन्तप', pre: '', hot: 'Arise', post: ', scorcher of foes.' },
  ];

  /** Populate the scrubbed timeline emitted by ngxScrub. */
  protected build(tl: gsap.core.Timeline): void {
    const stage = this.host.nativeElement;
    const q = stage.querySelectorAll<HTMLElement>('.q-line');
    const attr = stage.querySelector<HTMLElement>('.q-attr');
    const ghostA = stage.querySelector<HTMLElement>('.ghost-a');
    const ghostB = stage.querySelector<HTMLElement>('.ghost-b');
    const TOTAL = 12;

    // talwar video scrubs with the chapter (same pattern as the journey morph)
    const seq = this.talwarSeq();
    tl.eventCallback('onUpdate', () => seq.setProgress(tl.progress()));
    if (ghostA)
      tl.fromTo(ghostA, { xPercent: 2 }, { xPercent: -34, ease: 'none', duration: TOTAL }, 0);
    if (ghostB)
      tl.fromTo(ghostB, { xPercent: -30 }, { xPercent: 2, ease: 'none', duration: TOTAL }, 0);

    const step = TOTAL / this.lines.length; // 3 per line
    q.forEach((line, i) => {
      const at = i * step + 0.4;
      tl.fromTo(
        line,
        { autoAlpha: 0, y: 48 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' },
        at,
      );
      if (i < q.length - 1) {
        tl.to(line, { autoAlpha: 0, y: -48, duration: 0.9, ease: 'power2.in' }, at + step - 1.1);
      }
    });
    if (attr) {
      tl.fromTo(attr, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, TOTAL - 1.4);
    }
  }
}
