import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { FrameSequenceComponent } from '@code_with_sachin/ngx-gsap';
import { ViewportService } from '../core/viewport.service';

interface Movement {
  dev: string;
  label: string;
  heading: string;
  body: string;
  side: 'l' | 'r';
}

/**
 * CH 05 · NAVARASA (नवरस) — "how I work, in four movements" (plan §4.5).
 * Pinned 32-frame tiger sequence scrubbed by scroll; the four movements
 * swap around the canvas, alternating sides, driven by the sequence's
 * `progress()` signal. Ivory theme (mirrors the original kitsune chapter).
 */
@Component({
  selector: 'app-navarasa',
  imports: [FrameSequenceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="navarasa" class="relative bg-ivory text-ink">
      <header
        class="flex items-baseline justify-between border-b border-dotted border-ink/20 px-6 py-5 text-[10px] tracking-[0.35em] text-sindoor-700 md:px-16"
      >
        <span> ५ · NAVARASA · <span class="font-devanagari text-sm" lang="sa">नवरस</span> </span>
        <span class="text-ink/50">HOW I WORK · IN FOUR MOVEMENTS</span>
      </header>

      <ngx-frame-sequence
        #seq
        class="relative h-screen w-full"
        [frames]="frames"
        [pinLength]="vp.mobile() ? 220 : 320"
        fit="contain"
      >
        @for (m of movements; track m.dev; let i = $index) {
          <div
            class="absolute top-1/2 z-10 w-[82vw] max-w-md -translate-y-1/2 rounded-lg bg-ivory/80 p-4 transition-all duration-500 md:w-[42vw] md:bg-transparent md:p-0"
            [class]="
              (m.side === 'l'
                ? 'left-4 md:left-16 text-left '
                : 'right-4 md:right-16 text-right ') +
              (active() === i
                ? 'opacity-100 translate-y-[-50%]'
                : 'opacity-0 translate-y-[-44%] pointer-events-none')
            "
          >
            <p
              class="mb-4 flex items-center gap-3 text-[10px] tracking-[0.3em] text-ink/50"
              [class.justify-end]="m.side === 'r'"
            >
              <span
                class="font-devanagari border-l-4 border-sindoor-500 bg-sindoor-500/10 px-2.5 py-1.5 text-xl text-sindoor-700"
                lang="sa"
                >{{ m.dev }}</span
              >
              {{ m.label }}
            </p>
            <h3 class="font-display text-4xl leading-[0.95] md:text-6xl">{{ m.heading }}</h3>
            <p class="mt-4 font-body text-ink/60">{{ m.body }}</p>
          </div>
        }

        <span
          class="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-[10px] tracking-[0.4em] text-ink/40"
          >NEXT · THE ROAD</span
        >
      </ngx-frame-sequence>
    </section>
  `,
})
export class Navarasa {
  private readonly seq = viewChild(FrameSequenceComponent);
  protected readonly vp = inject(ViewportService);

  protected readonly frames = Array.from(
    { length: 32 },
    (_, i) => `frames/navarasa/f${String(i + 1).padStart(2, '0')}.webp`,
  );

  protected readonly active = computed(() => {
    const p = this.seq()?.progress() ?? 0;
    return Math.min(3, Math.floor(p * 4));
  });

  protected readonly movements: Movement[] = [
    {
      dev: 'बुद्धि',
      label: 'BUDDHI · INTELLIGENCE',
      heading: 'READ THE UNWRITTEN.',
      body: 'Intent first, markup second. I listen for the silence — every pattern, every tell.',
      side: 'l',
    },
    {
      dev: 'नवरस',
      label: 'NAVARASA · NINE RASAS',
      heading: 'NINE RASAS, ONE HAND.',
      body: 'Angular · NestJS · FastAPI · GSAP. Signals · SSR · monorepos · shipping. Each rasa earned — on purpose.',
      side: 'r',
    },
    {
      dev: 'ज्योति',
      label: 'JYOTI · THE FLAME',
      heading: 'LIGHT THE CORRIDOR.',
      body: "Debugging isn't guessing. I walk the stack with a diya until the bug has nowhere left.",
      side: 'l',
    },
    {
      dev: 'सेतु',
      label: 'SETU · THE BRIDGE',
      heading: 'CARRY IT ACROSS.',
      body: 'Figma to pull request. Founder vision to production — without dropping a pixel.',
      side: 'r',
    },
  ];
}
