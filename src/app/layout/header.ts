import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // z-[46]: must float ABOVE the menu overlay (z-45) so the hamburger→✕
  // stays clickable to close it, while staying below the preloader (z-50).
  host: { class: 'fixed inset-x-0 top-0 z-[46] block' },
  template: `
    <div class="flex items-start justify-between p-6 md:px-10 md:py-8">
      <!--
        The header floats over every chapter, light ones included, so the logo
        carries its own ground: an ink plate with the sun mark in brand colours.
        Without it the ivory wordmark vanished on the ivory chapters.
      -->
      <a
        href="#hero"
        aria-label="Sachin Singh — back to the top"
        class="flex items-center gap-3 rounded-2xl border border-ivory/15 bg-ink/80 py-2 pl-2 pr-4 shadow-lg shadow-ink/30 backdrop-blur-md transition-colors hover:border-sindoor-500"
      >
        <img src="favicon.svg" alt="" width="40" height="40" class="size-10 rounded-xl" />
        <span class="font-display text-lg leading-none tracking-wide">
          <span class="block text-ivory">SACHIN</span>
          <span class="block text-sindoor-300">SINGH</span>
          <span class="mt-1.5 hidden text-[9px] tracking-[0.3em] text-ivory/60 sm:block">
            PORTFOLIO · <span class="font-devanagari" lang="sa">क्षत्रिय</span> · V.S. 2083
          </span>
        </span>
      </a>

      <button
        type="button"
        class="group flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-ivory/15 bg-ink/60 backdrop-blur transition-colors hover:border-sindoor-500"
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
    </div>
  `,
})
export class Header {
  readonly menuOpen = input(false);
  readonly menuToggle = output<void>();
}
