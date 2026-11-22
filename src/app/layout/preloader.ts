import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  output,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PreloadService } from '../core/preload.service';
import { ViewportService } from '../core/viewport.service';
import { PetalsCanvas } from './petals-canvas';

/**
 * CH 00 · ENTERING — full-screen gate. Rolling three-digit counter tracks
 * PreloadService.progress; at 100% it AUTO-ENTERS after a short beat
 * (a tap skips the wait). Audio can't autoplay without a gesture, so the
 * theme starts from the bottom-left toggle instead.
 */
@Component({
  selector: 'app-preloader',
  imports: [PetalsCanvas],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fixed inset-0 z-50 block' },
  styles: `
    .digit-col {
      display: inline-block;
      height: 1em;
      overflow: hidden;
      line-height: 1;
    }
    .digit-stack {
      display: block;
      transition: transform 0.5s var(--ease-blade, cubic-bezier(0.83, 0, 0.17, 1));
    }
    .digit-stack span {
      display: block;
      height: 1em;
    }
    @keyframes pulse-soft {
      50% {
        opacity: 0.45;
      }
    }
    .pulse-soft {
      animation: pulse-soft 2.2s ease-in-out infinite;
    }
  `,
  template: `
    <button
      type="button"
      class="grain relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden bg-ink p-6 text-left md:p-10"
      [disabled]="!preload.done()"
      (click)="enter()"
      aria-label="Enter site"
    >
      <app-petals-canvas class="absolute inset-0" [density]="vp.mobile() ? 14 : 28" />

      <!-- top row -->
      <div
        class="relative flex items-start justify-between text-[10px] tracking-[0.35em] text-ivory/50"
      >
        <span>
          <span class="font-devanagari text-base text-sindoor-300" lang="sa">०</span>
          CHAPTER 00 / ENTERING
        </span>
        <span class="text-right">
          <span class="text-sindoor-300">●</span> BUILD · V.S. 2083<br />
          SACHIN SINGH · 2026
        </span>
      </div>

      <!-- bottom row -->
      <div class="relative flex items-end justify-between gap-6">
        <div class="flex items-end gap-4">
          <span
            class="font-display text-[16vw] leading-[0.8] text-ivory md:text-[10rem]"
            aria-hidden="true"
          >
            @for (d of digits(); track $index) {
              <span class="digit-col">
                <span class="digit-stack" [style.transform]="'translateY(-' + d + 'em)'">
                  <span>0</span><span>1</span><span>2</span><span>3</span><span>4</span>
                  <span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>
                </span>
              </span>
            }
          </span>
          <span class="mb-3 text-2xl text-sindoor-500">%</span>
          <span
            class="mb-4 hidden text-[10px] leading-relaxed tracking-[0.3em] text-ivory/40 md:block"
          >
            ASSEMBLING<br />TOKENS · PORTRAIT
          </span>
        </div>

        <div class="flex w-56 flex-col items-end gap-3 md:w-80">
          <span class="text-[11px] tracking-[0.3em] text-ivory/60">
            <span class="font-devanagari text-sindoor-300" lang="sa">पुष्पवृष्टि</span>
            PUSHPAVRISHTI · PETALS RAIN
          </span>
          <span class="relative block h-px w-full bg-ivory/15">
            <span
              class="absolute inset-y-0 left-0 bg-sindoor-500 transition-all duration-500"
              [style.width.%]="preload.progress()"
            ></span>
          </span>
          <span
            class="text-[10px] tracking-[0.3em]"
            [class]="preload.done() ? 'pulse-soft text-ivory' : 'text-ivory/30'"
          >
            @if (preload.done()) {
              ENTERING · <span class="font-devanagari" lang="sa">प्रवेश</span>
            } @else {
              LOADING · प्रतीक्षा
            }
          </span>
        </div>
      </div>
    </button>
  `,
})
export class Preloader {
  protected readonly preload = inject(PreloadService);
  protected readonly vp = inject(ViewportService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly exiting = signal(false);

  readonly entered = output<void>();

  constructor() {
    // Auto-enter once loading completes — brief beat so "100" registers.
    effect(() => {
      if (this.isBrowser && this.preload.done()) {
        setTimeout(() => this.enter(), 700);
      }
    });
  }

  /** Three digit values (hundreds/tens/ones) for the rolling columns. */
  protected readonly digits = computed(() => {
    const p = Math.max(0, Math.min(100, this.preload.progress()));
    return [Math.floor(p / 100) % 10, Math.floor(p / 10) % 10, p % 10];
  });

  protected enter(): void {
    if (!this.preload.done() || this.exiting()) return;
    this.exiting.set(true);
    // Web Animations API, NOT gsap — and never GATE entry on the animation:
    // Chrome suspends the animation timeline in hidden/background tabs, so a
    // timeout fallback guarantees entry completes no matter what.
    const host = this.host.nativeElement;
    let emitted = false;
    const done = () => {
      if (emitted) return;
      emitted = true;
      this.entered.emit();
    };
    try {
      const anim = host.animate([{ opacity: 1 }, { opacity: 0, visibility: 'hidden' }], {
        duration: 650,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        fill: 'forwards',
      });
      anim.finished.then(done).catch(done);
    } catch {
      done();
    }
    setTimeout(done, 1100);
  }
}
