import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { ConsentService } from '../core/analytics/consent.service';

/** Site footer, shared by the home page and the inner pages. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block bg-ink px-6 pb-10 md:px-16' },
  template: `
    <footer
      class="flex flex-wrap items-center justify-between gap-3 border-t border-ivory/10 pt-8 text-[10px] tracking-[0.35em] text-ivory/40"
    >
      <span>
        ◎ SACHIN SINGH <span class="font-devanagari text-sindoor-300" lang="sa">अनन्त</span> ©
        {{ year }}
      </span>
      <span class="flex flex-wrap items-center gap-x-5 gap-y-2">
        <a routerLink="/privacy" class="transition-colors hover:text-ivory">PRIVACY</a>
        @if (analytics.enabled) {
          <button
            type="button"
            class="tracking-[0.35em] transition-colors hover:text-ivory"
            (click)="consent.reopen()"
          >
            COOKIE SETTINGS
          </button>
        }
        <span>V.S. {{ year + 57 }} · PORTFOLIO</span>
      </span>
    </footer>
  `,
})
export class Footer {
  /** Vikram Samvat runs 57 years ahead of the Gregorian calendar for most of the year. */
  protected readonly year = new Date().getFullYear();

  protected readonly analytics = inject(AnalyticsService);
  protected readonly consent = inject(ConsentService);
}
