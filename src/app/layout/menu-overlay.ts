import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterRenderEffect,
  inject,
  input,
  output,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { ScrollService } from 'ngx-gsap';

export interface MenuLink {
  id: string;
  label: string;
  dev: string; // Devanagari numeral
  index: string; // 00–04
}

/**
 * अनुक्रम INDEX — full-screen overlay menu.
 * Semantics: modal dialog; Escape closes; links smooth-scroll via Lenis.
 * Entrance: staggered rise of the big links (GSAP, reduced-motion safe).
 */
@Component({
  selector: 'app-menu-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (open()) {
      <div
        class="grain fixed inset-0 z-[45] flex flex-col justify-between bg-ink/[0.98] p-6 md:p-10"
        role="dialog"
        aria-modal="true"
        aria-label="Site index"
        (keydown.escape)="close.emit()"
      >
        <div class="flex items-start justify-between text-[10px] tracking-[0.35em] text-ivory/50">
          <span>
            <span class="font-devanagari text-base text-sindoor-300" lang="sa">अनुक्रम</span>
            INDEX · V.S. 2083
          </span>
          <span>PORTFOLIO — SACHIN SINGH</span>
        </div>

        <nav class="my-auto" aria-label="Chapters">
          <ul class="space-y-2 md:space-y-4">
            @for (link of links(); track link.id) {
              <li class="menu-link flex items-baseline gap-6 opacity-0">
                <span class="font-devanagari w-8 text-xl text-sindoor-500" lang="sa">{{ link.dev }}</span>
                <a
                  class="font-display text-6xl italic leading-none text-ivory transition-colors hover:text-sindoor-300 md:text-8xl"
                  [href]="'#' + link.id"
                  (click)="go($event, link.id)"
                >
                  {{ link.label }}
                </a>
                <span class="ml-auto hidden text-[10px] tracking-[0.3em] text-ivory/30 md:block">
                  {{ link.index }}
                </span>
              </li>
            }
          </ul>
        </nav>

        <div class="flex items-center justify-between text-[10px] tracking-[0.35em] text-ivory/50">
          <span><span class="text-sindoor-300">●</span> AVAILABLE FOR WORK · 2026</span>
          <span class="font-devanagari text-sindoor-300" lang="sa">॥ उत्तिष्ठत जाग्रत ॥</span>
        </div>
      </div>
    }
  `,
})
export class MenuOverlay {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly scroll = inject(ScrollService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly open = input.required<boolean>();
  readonly links = input.required<MenuLink[]>();
  readonly close = output<void>();

  constructor() {
    const destroyRef = inject(DestroyRef);
    let ctx: gsap.Context | undefined;

    // Re-runs whenever `open()` flips; animates links in after they render.
    afterRenderEffect(() => {
      if (!this.isBrowser || !this.open()) return;
      ctx?.revert();
      ctx = gsap.context(() => {
        gsap.to('.menu-link', {
          opacity: 1,
          y: 0,
          startAt: { y: 36 },
          duration: 0.7,
          stagger: 0.07,
          ease: 'power3.out',
          delay: 0.05,
        });
      }, this.host.nativeElement);
    });

    destroyRef.onDestroy(() => ctx?.revert());
  }

  protected go(event: Event, id: string): void {
    event.preventDefault();
    this.close.emit();
    // Wait a tick for the overlay to unmount, then smooth-scroll.
    setTimeout(() => this.scroll.scrollTo(`#${id}`), 60);
  }
}
