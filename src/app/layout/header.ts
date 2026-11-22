import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Fixed header: the wordmark on the left, the index button on the right.
 *
 * The header floats over every chapter, dark and light alike, so the wordmark
 * blends with whatever is behind it (`mix-blend-mode: difference`): ivory over
 * the ink chapters, near-black over the ivory ones.
 *
 * Two things follow from how blending works:
 * - The blended element has to be the fixed element itself. Inside a fixed
 *   wrapper it would only blend with that wrapper, which is empty. So the host
 *   lays out nothing (`contents`) and each piece is fixed on its own.
 * - "SINGH" must stay sindoor, and difference would turn red into teal over
 *   ivory. So the wordmark is drawn twice in the same spot: a blended copy that
 *   shows everything except SINGH, and a plain copy that shows only SINGH.
 *
 * The wordmark steps aside while the index is open: the overlay has its own
 * title line in that corner.
 *
 * z-[46]: above the menu overlay (z-45) so the ✕ stays clickable, below the
 * preloader (z-50).
 */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <a
      href="#hero"
      aria-label="Sachin Singh — back to the top"
      class="logo fixed left-6 top-6 z-[46] text-ivory mix-blend-difference md:left-10 md:top-8"
      [class]="menuOpen() ? hiddenLogo : shownLogo"
    >
      <span class="block">SACHIN</span>
      <span class="invisible block">SINGH</span>
      <span class="mt-1.5 block text-[9px] tracking-[0.3em] opacity-60">
        PORTFOLIO · <span class="font-devanagari" lang="sa">क्षत्रिय</span> · V.S. 2083
      </span>
    </a>
    <!-- The brand-coloured half, unblended, laid exactly over the gap above. -->
    <span
      class="logo pointer-events-none fixed left-6 top-6 z-[46] md:left-10 md:top-8"
      [class]="menuOpen() ? hiddenLogo : shownLogo"
      aria-hidden="true"
    >
      <span class="invisible block">SACHIN</span>
      <span class="block text-sindoor-500">SINGH</span>
    </span>

    <button
      type="button"
      class="group fixed right-6 top-6 z-[46] flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-ivory/15 bg-ink/60 backdrop-blur transition-colors hover:border-sindoor-500 md:right-10 md:top-8"
      [attr.aria-expanded]="menuOpen()"
      aria-label="Open index"
      (click)="menuToggle.emit()"
    >
      <span
        class="h-px w-4 bg-ivory transition-transform duration-300"
        [class.translate-y-[3.5px]]="menuOpen()"
        [class.rotate-45]="menuOpen()"
      ></span>
      <span
        class="h-px w-4 bg-ivory transition-transform duration-300"
        [class.-translate-y-[3.5px]]="menuOpen()"
        [class.-rotate-45]="menuOpen()"
      ></span>
    </button>
  `,
  styles: `
    .logo {
      font-family: var(--font-display);
      font-size: 1.125rem;
      line-height: 1;
      letter-spacing: 0.025em;
    }
  `,
})
export class Header {
  readonly menuOpen = input(false);

  /**
   * The wordmark fades out as the index opens and waits for the index's exit
   * animation before fading back, so the two never sit on top of each other.
   */
  protected readonly hiddenLogo = 'opacity-0 pointer-events-none transition-opacity duration-200';
  protected readonly shownLogo = 'opacity-100 transition-opacity duration-300 delay-500';
  readonly menuToggle = output<void>();
}
