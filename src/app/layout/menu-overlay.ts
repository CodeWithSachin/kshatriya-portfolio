import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterRenderEffect,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MotionService } from '@code_with_sachin/ngx-motion';
import { ScrollService } from '@code_with_sachin/ngx-gsap';

import { AnalyticsService } from '../core/analytics/analytics.service';

export interface MenuLink {
  id: string;
  label: string;
  dev: string; // Devanagari numeral
  index: string; // 00–04
}

const EASE = [0.22, 1, 0.36, 1] as const;
/** Exit timings, in seconds. The links leave bottom-up, then the sheet fades. */
const LINK_OUT = 0.28;
const LINK_OUT_STAGGER = 0.045;
const SHEET_OUT = 0.3;

/**
 * अनुक्रम INDEX — full-screen overlay menu (viewport-fixed).
 *
 * Opening and closing are the same sequence played in opposite directions:
 * the links rise in one after another, and on the way out they leave in
 * reverse order before the sheet itself fades. The overlay therefore stays
 * mounted (`rendered`) a moment longer than it is `open`.
 *
 * Motion is WAAPI via motion.dev — deliberately NOT gsap: the shell's gates
 * must never depend on a shared ticker (see preloader).
 * Semantics: modal dialog; Escape closes; links smooth-scroll via Lenis.
 */
@Component({
  selector: 'app-menu-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (rendered()) {
      <div
        class="grain fixed inset-0 z-[45] flex flex-col justify-between overflow-y-auto bg-ink/[0.98] p-6 md:p-10"
        role="dialog"
        aria-modal="true"
        aria-label="Site index"
        tabindex="-1"
        [attr.inert]="open() ? null : ''"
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
  private readonly analytics = inject(AnalyticsService);
  private readonly motion = inject(MotionService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly open = input.required<boolean>();
  readonly links = input.required<MenuLink[]>();
  readonly closed = output<void>();

  /** Whether the overlay is in the DOM: true while open and while it is leaving. */
  protected readonly rendered = signal(false);

  private cancels: (() => void)[] = [];
  private unmountTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Mount as soon as it opens; on close, play the exit and unmount after it.
    effect(() => {
      const open = this.open();
      untracked(() => (open ? this.mount() : this.leave()));
    });

    // Runs after render once mounted and open: focus the dialog and stagger the
    // links in. WAAPI commits final styles, so links stay visible.
    afterRenderEffect(() => {
      if (!this.isBrowser || !this.open() || !this.rendered()) return;
      const dialog = this.dialog();
      dialog?.focus();
      this.stop();

      const links = this.linkElements();
      if (this.motion.reduced) {
        links.forEach((l) => (l.style.opacity = '1'));
        return;
      }
      if (dialog) this.play(dialog, { opacity: [0, 1] }, { duration: 0.25 });
      links.forEach((l, i) =>
        this.play(
          l,
          { opacity: [0, 1], y: [36, 0] },
          { duration: 0.55, delay: 0.05 + i * 0.07, ease: EASE },
        ),
      );
    });

    inject(DestroyRef).onDestroy(() => {
      this.stop();
      clearTimeout(this.unmountTimer);
    });
  }

  private mount(): void {
    clearTimeout(this.unmountTimer);
    this.rendered.set(true);
  }

  /** The opening sequence in reverse: last link first, then the sheet. */
  private leave(): void {
    if (!this.rendered()) return;
    const dialog = this.dialog();
    const links = this.linkElements();
    if (!this.isBrowser || this.motion.reduced || !dialog) {
      this.rendered.set(false);
      return;
    }

    this.stop();
    const last = links.length - 1;
    links.forEach((l, i) =>
      this.play(
        l,
        { opacity: [1, 0], y: [0, -28] },
        { duration: LINK_OUT, delay: (last - i) * LINK_OUT_STAGGER, ease: EASE },
      ),
    );
    const linksDone = LINK_OUT + last * LINK_OUT_STAGGER;
    this.play(dialog, { opacity: [1, 0] }, { duration: SHEET_OUT, delay: linksDone * 0.6 });

    clearTimeout(this.unmountTimer);
    this.unmountTimer = setTimeout(
      () => this.rendered.set(false),
      (linksDone * 0.6 + SHEET_OUT) * 1000,
    );
  }

  private play(...args: Parameters<MotionService['animate']>): void {
    const controls = this.motion.animate(...args);
    this.cancels.push(() => controls.stop());
  }

  private stop(): void {
    this.cancels.forEach((cancel) => cancel());
    this.cancels = [];
  }

  private dialog(): HTMLElement | null {
    return this.host.nativeElement.querySelector<HTMLElement>('[role="dialog"]');
  }

  private linkElements(): HTMLElement[] {
    return [...this.host.nativeElement.querySelectorAll<HTMLElement>('.menu-link')];
  }

  protected go(event: Event, id: string): void {
    event.preventDefault();
    this.analytics.track({ name: 'chapter_nav', params: { chapter_id: id, source: 'menu' } });
    this.closed.emit();
    // Start the scroll right away: the page moves into place behind the
    // overlay while it plays its exit.
    setTimeout(() => this.scroll.scrollTo(`#${id}`), 60);
  }
}
