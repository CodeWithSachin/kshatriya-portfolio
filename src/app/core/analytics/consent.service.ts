import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

import type { ConsentValue, GtagWindow } from './gtag';

export const CONSENT_KEY = 'kp-consent';
const CONSENT_VERSION = 1;

interface StoredConsent {
  v: number;
  value: ConsentValue;
  at: string;
}

/**
 * The visitor's analytics-cookie choice (Consent Mode v2).
 *
 * `choice` is null until the visitor answers. Until then GA4 runs with
 * `analytics_storage: denied`: no cookies, only cookieless pings. A browser
 * sending Global Privacy Control has already said no, so it is never asked.
 *
 * Storage can be missing or throw (blocked site data, private windows); the
 * choice then lasts for the page only, and the banner asks again next visit.
 */
@Injectable({ providedIn: 'root' })
export class ConsentService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** True when the browser sends the Global Privacy Control signal. */
  readonly globalPrivacyControl =
    this.isBrowser &&
    (this.document.defaultView?.navigator as Navigator & { globalPrivacyControl?: boolean })
      ?.globalPrivacyControl === true;

  readonly choice = signal<ConsentValue | null>(this.isBrowser ? this.read() : null);

  /** Set by "Cookie settings" to show the banner again after a choice. */
  readonly reopened = signal(false);

  /** What GA4 should start with. */
  initial(): ConsentValue {
    return this.globalPrivacyControl ? 'denied' : (this.choice() ?? 'denied');
  }

  /** Whether the banner should be offered without being reopened. */
  needsAnswer(): boolean {
    return !this.globalPrivacyControl && this.choice() === null;
  }

  grant(): void {
    this.set('granted');
  }

  deny(): void {
    this.set('denied');
    this.clearAnalyticsCookies();
  }

  reopen(): void {
    this.reopened.set(true);
  }

  private set(value: ConsentValue): void {
    this.choice.set(value);
    this.reopened.set(false);
    this.write(value);
    (this.document.defaultView as GtagWindow | null)?.gtag?.('consent', 'update', {
      analytics_storage: value,
    });
  }

  private read(): ConsentValue | null {
    try {
      const raw = this.document.defaultView?.localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      const stored = JSON.parse(raw) as Partial<StoredConsent>;
      if (stored.v !== CONSENT_VERSION) return null;
      return stored.value === 'granted' || stored.value === 'denied' ? stored.value : null;
    } catch {
      return null;
    }
  }

  private write(value: ConsentValue): void {
    const stored: StoredConsent = { v: CONSENT_VERSION, value, at: new Date().toISOString() };
    try {
      this.document.defaultView?.localStorage.setItem(CONSENT_KEY, JSON.stringify(stored));
    } catch {
      // The choice holds for this page only.
    }
  }

  /**
   * Withdrawn consent removes what GA4 already stored. Its cookies sit on the
   * widest domain the host allows (".example.com"), so every suffix is tried.
   */
  private clearAnalyticsCookies(): void {
    if (!this.isBrowser) return;
    const names = this.document.cookie
      .split(';')
      .map((pair) => pair.split('=')[0].trim())
      .filter((name) => name === '_ga' || name.startsWith('_ga_'));
    if (!names.length) return;

    const parts = this.document.location.hostname.split('.');
    const domains = parts.map((_, i) => parts.slice(i).join('.')).filter((d) => d.includes('.'));
    for (const name of names) {
      this.document.cookie = `${name}=; Max-Age=0; path=/`;
      for (const domain of domains) {
        this.document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
      }
    }
  }
}
