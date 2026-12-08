import type { Metric } from 'web-vitals';

import type { AnalyticsService } from './analytics.service';
import { whenIdleAfterLoad } from './gtag';

/**
 * Real-user Core Web Vitals (LCP, INP, CLS) plus FCP and TTFB, one
 * `web_vitals` event per metric. The library is imported lazily, after load,
 * so it never competes with the first paint it is measuring.
 *
 * CLS is reported ×1000 so GA4's integer metrics keep its precision.
 */
export function trackWebVitals(win: Window, analytics: AnalyticsService): void {
  whenIdleAfterLoad(win, () => {
    void import('web-vitals').then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
      const send = (metric: Metric) =>
        analytics.track({
          name: 'web_vitals',
          params: {
            metric_name: metric.name,
            value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
            rating: metric.rating,
            metric_id: metric.id,
          },
        });
      onCLS(send);
      onFCP(send);
      onINP(send);
      onLCP(send);
      onTTFB(send);
    });
  });
}
