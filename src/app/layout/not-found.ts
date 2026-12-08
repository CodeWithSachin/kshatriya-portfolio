import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';

import { AnalyticsService } from '../core/analytics/analytics.service';

/** Themed 404 — rendered by the wildcard route as a full-screen overlay. */
@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="grain fixed inset-0 z-[60] flex flex-col items-center justify-center gap-8 bg-ink px-6 text-center"
    >
      <p class="text-[10px] tracking-[0.4em] text-sindoor-300">
        <span class="font-devanagari text-base" lang="sa">४०४</span> · PAGE NOT FOUND
      </p>
      <h1 class="text-stroke-sindoor font-display text-[22vw] leading-none md:text-[12rem]">404</h1>
      <p class="max-w-md font-body text-ivory/60">
        The path is lost — <span class="font-devanagari text-kesariya-500" lang="sa">पथ नष्टः</span>.
        Even the best scouts circle back.
      </p>
      <a
        href="/"
        class="rounded-full bg-sindoor-500 px-8 py-4 font-body font-semibold text-ivory transition-transform hover:scale-[1.03]"
      >
        Return to the fort ↗
      </a>
    </div>
  `,
})
export class NotFound {
  constructor() {
    const analytics = inject(AnalyticsService);
    const location = inject(DOCUMENT).location;
    afterNextRender(() =>
      analytics.track({ name: 'not_found', params: { page_path: location.pathname } }),
    );
  }
}
