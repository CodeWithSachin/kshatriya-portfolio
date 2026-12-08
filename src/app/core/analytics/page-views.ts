import { DOCUMENT } from '@angular/common';
import { ApplicationRef, DestroyRef, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

import { AnalyticsService } from './analytics.service';

/** Longest wait for the page to settle before its title is read anyway. */
const SETTLE_TIMEOUT_MS = 3000;

/**
 * Sends one `page_view` per real navigation. Call from an injection context.
 *
 * The title is read once the app is stable, so per-page titles set by
 * `SeoService` or route `title`s are in place. A navigation that changes only
 * the #fragment (the docs "Playground ↓" link) is not a new page.
 */
export function trackPageViews(): void {
  const router = inject(Router);
  const appRef = inject(ApplicationRef);
  const analytics = inject(AnalyticsService);
  const document = inject(DOCUMENT);

  let last: string | null = null;

  const subscription = router.events.subscribe((event) => {
    if (!(event instanceof NavigationEnd)) return;
    const url = event.urlAfterRedirects.split('#')[0];
    if (url === last) return;
    last = url;

    const settled = Promise.race([
      appRef.whenStable(),
      new Promise((resolve) => setTimeout(resolve, SETTLE_TIMEOUT_MS)),
    ]);
    void settled.then(() => {
      // A later navigation won the race; it reports itself.
      if (url !== last) return;
      analytics.pageView({
        location: document.location.origin + url,
        path: url.split('?')[0],
        title: document.title,
      });
    });
  });

  inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
}
