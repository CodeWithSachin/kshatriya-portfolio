import { DOCUMENT } from '@angular/common';
import { EnvironmentProviders, inject, provideAppInitializer } from '@angular/core';

import { ANALYTICS_CONFIG, INTERNAL_TRAFFIC_KEY } from './analytics.config';
import { AnalyticsService } from './analytics.service';
import { ConsentService } from './consent.service';
import { bootstrapGtag } from './gtag';
import { trackPageViews } from './page-views';
import { trackWebVitals } from './web-vitals';

/**
 * GA4 for the browser: Consent Mode defaults, the deferred gtag.js load, page
 * views and Core Web Vitals. Does nothing on the server or without a
 * measurement ID (see `AnalyticsService.enabled`).
 */
export function provideAnalytics(): EnvironmentProviders {
  return provideAppInitializer(() => {
    const analytics = inject(AnalyticsService);
    const win = inject(DOCUMENT).defaultView;
    if (!analytics.enabled || !win) return;

    const config = inject(ANALYTICS_CONFIG);
    bootstrapGtag(win, {
      measurementId: config.measurementId,
      debug: config.debug,
      analyticsStorage: inject(ConsentService).initial(),
      internal: isInternal(win),
    });
    trackPageViews();
    trackWebVitals(win, analytics);
  });
}

function isInternal(win: Window): boolean {
  try {
    return win.localStorage.getItem(INTERNAL_TRAFFIC_KEY) !== null;
  } catch {
    return false;
  }
}
