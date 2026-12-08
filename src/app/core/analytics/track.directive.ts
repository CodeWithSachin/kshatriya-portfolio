import { Directive, inject, input } from '@angular/core';

import { AnalyticsService } from './analytics.service';
import type { AnalyticsEvent } from './events';

/**
 * Sends an analytics event when the host is clicked, so a template can
 * instrument a link without its component injecting anything:
 *
 *   <a href="…" [appTrack]="{ name: 'contact_click', params: { method: 'github' } }">
 */
@Directive({
  selector: '[appTrack]',
  host: { '(click)': 'send()' },
})
export class TrackDirective {
  private readonly analytics = inject(AnalyticsService);

  readonly appTrack = input.required<AnalyticsEvent>();

  protected send(): void {
    this.analytics.track(this.appTrack());
  }
}
