import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { ConsentService } from '../core/analytics/consent.service';

/**
 * Analytics-cookie consent, shown on every route until the visitor answers.
 *
 * - Client-only: it appears after hydration, so neither prerendered HTML nor
 *   the hydration pass ever contains it.
 * - Fixed to the viewport, so it never shifts the layout, and stacked under
 *   the preloader (z-50) and the menu (z-45) rather than over them.
 * - Not modal: the page stays usable, and Accept and Decline weigh the same.
 * - Without a measurement ID there is nothing to consent to, so it never shows.
 */
@Component({
  selector: 'app-consent-banner',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <section
        role="region"
        aria-label="Cookie consent"
        class="fixed inset-x-4 bottom-20 z-40 flex flex-col gap-4 rounded-2xl border border-ivory/15 bg-ink-soft/95 p-5 shadow-2xl backdrop-blur md:inset-x-auto md:bottom-8 md:right-8 md:w-[26rem]"
      >
        <p class="text-[10px] tracking-[0.35em] text-sindoor-300">
          <span class="font-devanagari text-sm" lang="sa">अनुमति</span> · ANALYTICS COOKIES
        </p>
        <p class="font-body text-sm leading-relaxed text-ivory/70">
          May I use Google Analytics cookies to see which parts of this site are useful? Nothing is
          used for ads, and declining changes nothing you can see.
          <a routerLink="/privacy" class="text-sindoor-300 underline-offset-4 hover:underline"
            >Privacy</a
          >
        </p>
        <div class="grid grid-cols-2 gap-3">
          <button type="button" [class]="button" (click)="consent.deny()">Decline</button>
          <button type="button" [class]="button" (click)="consent.grant()">Accept</button>
        </div>
      </section>
    }
  `,
})
export class ConsentBanner {
  protected readonly consent = inject(ConsentService);
  private readonly analytics = inject(AnalyticsService);

  private readonly hydrated = signal(false);

  protected readonly visible = computed(
    () =>
      this.analytics.enabled &&
      this.hydrated() &&
      (this.consent.needsAnswer() || this.consent.reopened()),
  );

  protected readonly button =
    'rounded-full border border-ivory/25 px-5 py-2.5 font-body text-xs tracking-[0.2em] text-ivory transition-colors hover:border-sindoor-500 hover:bg-sindoor-500';

  constructor() {
    afterNextRender(() => this.hydrated.set(true));
  }
}
