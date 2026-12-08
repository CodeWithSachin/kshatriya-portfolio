import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

import { ANALYTICS_CONFIG } from './analytics.config';
import type { AnalyticsEvent } from './events';
import type { GtagWindow } from './gtag';

const MAX_STRING = 100;
const EMAIL = /[^\s@/]+@[^\s@/]+\.[a-z]{2,}/gi;
const URL_QUERY = /(https?:\/\/[^\s?#]+|^\/[^\s?#]*)[?#]\S*/gi;

/** Strings leave the browser short, with no email addresses or URL query strings. */
export function scrub(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.replace(EMAIL, '[email]').replace(URL_QUERY, '$1').slice(0, MAX_STRING);
}

export interface PageViewInfo {
  /** Full URL, query included so GA4 can read `utm_*` on the landing page. */
  location: string;
  path: string;
  title: string;
}

/**
 * The one door to GA4. Components send events through here and never touch
 * `gtag` themselves.
 *
 * Everything is a no-op on the server, when no measurement ID is configured,
 * and in automated browsers — so prerendering, specs and CI never send a hit.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly document = inject(DOCUMENT);
  private readonly config = inject(ANALYTICS_CONFIG);
  private readonly window = this.document.defaultView as GtagWindow | null;

  /** Whether this page sends anything at all. */
  readonly enabled =
    isPlatformBrowser(inject(PLATFORM_ID)) &&
    Boolean(this.config.measurementId) &&
    (this.config.debug || this.window?.navigator.webdriver !== true);

  /** Keys already sent through `trackOnce` since the last page view. */
  private readonly sent = new Set<string>();

  track(event: AnalyticsEvent): void {
    if (!this.enabled) return;
    const params: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(event.params ?? {})) {
      params[key] = scrub(value);
    }
    this.gtag('event', event.name, params);
  }

  /** Sends `event` only the first time `key` is seen on the current page. */
  trackOnce(key: string, event: AnalyticsEvent): void {
    if (!this.enabled || this.sent.has(key)) return;
    this.sent.add(key);
    this.track(event);
  }

  pageView(page: PageViewInfo): void {
    if (!this.enabled) return;
    this.sent.clear();
    this.gtag('event', 'page_view', {
      page_location: page.location,
      page_path: page.path,
      page_title: page.title,
    });
  }

  /**
   * A docs playground control was used. Each control/value pair counts once
   * per page view, so dragging through a slider does not flood GA4.
   */
  playground(control: string, value: string | number | boolean = ''): void {
    const pkg = this.currentPackage();
    this.trackOnce(`playground:${pkg}:${control}:${value}`, {
      name: 'playground_interact',
      params: { package: pkg, control, value: String(value) },
    });
  }

  /** The package whose docs are showing, e.g. "qr" on /packages/qr. */
  currentPackage(): string {
    return /^\/packages\/([^/?#]+)/.exec(this.document.location?.pathname ?? '')?.[1] ?? '';
  }

  private gtag(...args: unknown[]): void {
    try {
      this.window?.gtag?.(...args);
    } catch {
      // Measurement must never break the page.
    }
  }
}
