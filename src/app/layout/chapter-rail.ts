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

import { AnalyticsService } from '../core/analytics/analytics.service';
import type { ChapterId } from '../core/chapters';

export interface Chapter {
  id: string;
  dev: string; // Devanagari numeral
  label: string;
}

/**
 * Left chapter rail — Devanagari numerals with scroll-spy highlight.
 * The active chapter is marked by weight and size rather than by sindoor:
 * under the difference blend, red would read as teal over the ivory chapters.
 * IntersectionObserver (zoneless-friendly) marks the active chapter;
 * clicking jumps via Lenis smooth scroll.
 */
@Component({
  selector: 'app-chapter-rail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // mix-blend-difference: the rail floats over dark and light chapters alike,
  // so it inverts against whatever is behind it, like the header wordmark.
  // The blend has to sit on this fixed host to reach the page underneath.
  host: {
    class: 'fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 mix-blend-difference md:block',
  },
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
                class="inline-block origin-left font-devanagari text-sm transition-all duration-300"
                [class]="
                  active() === c.id
                    ? 'scale-125 text-ivory'
                    : 'text-ivory/35 group-hover:text-ivory/70'
                "
                lang="sa"
                >{{ c.dev }}</span
              >
              <span
                class="hidden text-[9px] tracking-[0.3em] transition-all duration-300 xl:inline"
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
  private readonly analytics = inject(AnalyticsService);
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
            if (!entry.isIntersecting) continue;
            const id = entry.target.id;
            this.active.set(id);
            const index = this.chapters().findIndex((c) => c.id === id);
            this.analytics.trackOnce(`chapter:${id}`, {
              name: 'chapter_view',
              params: { chapter_id: id as ChapterId, chapter_index: index },
            });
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
    this.analytics.track({ name: 'chapter_nav', params: { chapter_id: id, source: 'rail' } });
    this.scroll.scrollTo(`#${id}`);
  }
}
