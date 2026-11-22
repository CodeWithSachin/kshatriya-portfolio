import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { FrameSequenceComponent } from '@code_with_sachin/ngx-gsap';
import { ViewportService } from '../core/viewport.service';

interface Reflection {
  dev: string;
  label: string;
  heading: string;
  body: string;
  side: 'l' | 'r';
}

/**
 * CH 06 · DRISHTI (दृष्टि) — "inspirations, four reflections" (plan §4.5).
 * Full-bleed pinned 32-frame eye close-up; camera pushes in while the
 * irises turn kesariya→sindoor. Text reflections swap on `progress()`.
 */
@Component({
  selector: 'app-drishti',
  imports: [FrameSequenceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="drishti" class="relative bg-ink">
      <header
        class="flex items-baseline justify-between border-b border-dotted border-ivory/15 px-6 py-5 text-[10px] tracking-[0.35em] text-sindoor-300 md:px-16"
      >
        <span> ७ · DRISHTI · <span class="font-devanagari text-sm" lang="sa">दृष्टि</span> </span>
        <span class="text-ivory/40">INSPIRATIONS · FOUR REFLECTIONS</span>
      </header>

      <ngx-frame-sequence
        #seq
        class="relative h-screen w-full"
        [frames]="frames"
        [pinLength]="vp.mobile() ? 220 : 320"
        fit="cover"
      >
        @for (r of reflections; track r.dev; let i = $index) {
          <div
            class="absolute top-1/2 z-10 w-[82vw] max-w-md -translate-y-1/2 rounded-lg bg-ink/55 p-4 backdrop-blur-sm transition-all duration-500 md:w-[44vw] md:bg-transparent md:p-0 md:backdrop-blur-none"
            [class]="
              (r.side === 'l'
                ? 'left-4 md:left-16 text-left '
                : 'right-4 md:right-16 text-right ') +
              (active() === i
                ? 'opacity-100 translate-y-[-50%]'
                : 'opacity-0 translate-y-[-44%] pointer-events-none')
            "
          >
            <p
              class="mb-4 flex items-center gap-3 text-[10px] tracking-[0.3em] text-ivory/50"
              [class.justify-end]="r.side === 'r'"
            >
              <span
                class="font-devanagari border-l-4 border-sindoor-500 bg-sindoor-500/15 px-2.5 py-1.5 text-xl text-sindoor-300"
                lang="sa"
                >{{ r.dev }}</span
              >
              {{ r.label }}
            </p>
            <h3 class="font-display text-4xl leading-[0.95] text-ivory md:text-6xl">
              {{ r.heading }}
            </h3>
            <p class="mt-4 font-body text-ivory/60">{{ r.body }}</p>
          </div>
        }

        <span
          class="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-[10px] tracking-[0.4em] text-ivory/40"
          >NEXT · THE TIME</span
        >
      </ngx-frame-sequence>
    </section>
  `,
})
export class Drishti {
  private readonly seq = viewChild(FrameSequenceComponent);
  protected readonly vp = inject(ViewportService);

  protected readonly frames = Array.from(
    { length: 32 },
    (_, i) => `frames/drishti/f${String(i + 1).padStart(2, '0')}.webp`,
  );

  protected readonly active = computed(() => {
    const p = this.seq()?.progress() ?? 0;
    return Math.min(3, Math.floor(p * 4));
  });

  protected readonly reflections: Reflection[] = [
    {
      dev: 'प्रतिबिम्ब',
      label: 'PRATIBIMBA · REFLECT',
      heading: 'EVERYTHING PASSES THROUGH.',
      body: "Every site I've opened, every motion I've paused — the eye doesn't forget.",
      side: 'l',
    },
    {
      dev: 'साक्षी',
      label: 'SAKSHI · THE WITNESS',
      heading: 'WATCH THE MASTERS.',
      body: 'Awwwards · Linear · Vercel · Rauno. Studying how the greats move.',
      side: 'r',
    },
    {
      dev: 'कोश',
      label: 'KOSHA · THE TREASURY',
      heading: 'A LIBRARY BEHIND THE EYES.',
      body: 'Micro-interactions saved. Easings stolen with my eyes. Quiet details, archived.',
      side: 'l',
    },
    {
      dev: 'सृष्टि',
      label: 'SRISHTI · CREATION',
      heading: 'THEN I FORGE MINE.',
      body: "Everything I've seen comes back as my work — reflected, rebuilt, released.",
      side: 'r',
    },
  ];
}
