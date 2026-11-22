import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ScrollService } from '@code_with_sachin/ngx-gsap';

export interface Chapter {
  id: string;
  dev: string; // Devanagari numeral
  label: string;
}

/**
 * Left chapter rail — Devanagari numerals with scroll-spy highlight.
 * IntersectionObserver (zoneless-friendly) marks the active chapter;
 * clicking jumps via Lenis smooth scroll.
 */
@Component({
  selector: 'app-chapter-rail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 md:block' },
  template: `
    <nav aria-label="Chapter navigation">
      <ul class="flex flex-col gap-4">
        @for (c of chapters(); track c.id) {
          <li>
            <a
              [href]="'#' + c.id"
              (click)="go($event, c.id)"
              class="group flex items-center gap-3"
              [attr.aria-current]="active() === c.id ? 'true' : null"
            >
              <span
                class="font-devanagari text-sm transition-colors duration-300"
                [class]="
                  active() === c.id ? 'text-sindoor-500' : 'text-ivory/30 group-hover:text-ivory/60'
                "
                lang="sa"
                >{{ c.dev }}</span
              >
              <span
                class="text-[9px] tracking-[0.3em] transition-all duration-300"
                [class]="
                  active() === c.id
                    ? 'translate-x-0 text-ivory/80 opacity-100'
                    : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60'
                "
                >{{ c.label }}</span
              >
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
})
export class ChapterRail {
  private readonly scroll = inject(ScrollService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly chapters = input.required<Chapter[]>();
  protected readonly active = signal<string>('');

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (!this.isBrowser) return;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) this.active.set(entry.target.id);
          }
        },
        { rootMargin: '-45% 0px -45% 0px' },
      );
      for (const c of this.chapters()) {
        const el = document.getElementById(c.id);
        if (el) observer.observe(el);
      }
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected go(event: Event, id: string): void {
    event.preventDefault();
    this.scroll.scrollTo(`#${id}`);
  }
}
