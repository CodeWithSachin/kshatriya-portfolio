import { InjectionToken, isDevMode } from '@angular/core';

import { environment } from '../../../environments/environment';

export interface AnalyticsConfig {
  /** GA4 measurement ID (`G-…`). Empty turns analytics off entirely. */
  measurementId: string;
  /** Route events to GA4 DebugView. */
  debug: boolean;
}

/** Build-time analytics settings. Specs override this token. */
export const ANALYTICS_CONFIG = new InjectionToken<AnalyticsConfig>('ANALYTICS_CONFIG', {
  providedIn: 'root',
  factory: () => ({
    measurementId: environment.ga4MeasurementId,
    debug: environment.ga4Debug || isDevMode(),
  }),
});

/** Local-storage flag that marks this browser's traffic as the owner's own. */
export const INTERNAL_TRAFFIC_KEY = 'kp-analytics-internal';
