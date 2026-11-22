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
import { MotionService } from '@code_with_sachin/ngx-motion';
import { ScrollService } from '@code_with_sachin/ngx-gsap';

export interface MenuLink {
  id: string;
  label: string;
  dev: string; // Devanagari numeral
  index: string; // 00–04
}

/**
 * अनुक्रम INDEX — full-screen overlay menu (viewport-fixed).
 * Entrance: staggered rise via WAAPI (motion.dev) — deliberately NOT gsap:
 * the shell's gates must never depend on a shared ticker (see preloader).
 * Semantics: modal dialog; Escape closes; links smooth-scroll via Lenis.
 */
@Component({
  selector: 'app-menu-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (open()) {
      <div
        class="grain fixed inset-0 z-[45] flex flex-col justify-between overflow-y-auto bg-ink/[0.98] p-6 md:p-10"
        role="dialog"
        aria-modal="true"
        aria-label="Site index"
        tabindex="-1"
        (keydown.escape)="closed.emit()"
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
                <span class="font-devanagari w-8 text-xl text-sindoor-500" lang="sa">{{
                  link.dev
                }}</span>
                <a
                  class="font-display text-5xl italic leading-none text-ivory transition-colors hover:text-sindoor-300 md:text-8xl"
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
  private readonly motion = inject(MotionService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly open = input.required<boolean>();
  readonly links = input.required<MenuLink[]>();
  readonly closed = output<void>();

  constructor() {
    const destroyRef = inject(DestroyRef);
    let cancels: (() => void)[] = [];

    // Runs after render whenever `open()` flips true: focus the dialog and
    // stagger the links in. WAAPI commits final styles, so links stay visible.
    afterRenderEffect(() => {
      if (!this.isBrowser || !this.open()) return;
      const dialog = this.host.nativeElement.querySelector<HTMLElement>('[role="dialog"]');
      dialog?.focus();

      const links = this.host.nativeElement.querySelectorAll<HTMLElement>('.menu-link');
      cancels.forEach((c) => c());
      cancels = [];

      if (this.motion.reduced) {
        links.forEach((l) => (l.style.opacity = '1'));
        return;
      }
      links.forEach((l, i) => {
        const controls = this.motion.animate(
          l,
          { opacity: [0, 1], y: [36, 0] },
          { duration: 0.55, delay: 0.05 + i * 0.07, ease: [0.22, 1, 0.36, 1] },
        );
        cancels.push(() => controls.stop());
      });
    });

    destroyRef.onDestroy(() => cancels.forEach((c) => c()));
  }

  protected go(event: Event, id: string): void {
    event.preventDefault();
    this.closed.emit();
    // Wait a tick for the overlay to unmount, then smooth-scroll.
    setTimeout(() => this.scroll.scrollTo(`#${id}`), 60);
  }
}
