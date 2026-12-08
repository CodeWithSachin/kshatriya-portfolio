export type ConsentValue = 'granted' | 'denied';

export type Gtag = (...args: unknown[]) => void;

export interface GtagWindow extends Window {
  dataLayer?: unknown[];
  gtag?: Gtag;
}

export const GTAG_ORIGIN = 'https://www.googletagmanager.com';

export interface GtagOptions {
  measurementId: string;
  debug: boolean;
  /** The visitor's stored choice, or 'denied' when there is none. */
  analyticsStorage: ConsentValue;
  /** Marks the owner's own traffic so a GA4 data filter can drop it. */
  internal: boolean;
}

/**
 * Sets up `dataLayer` and the `gtag()` queue, then loads gtag.js once the page
 * has finished loading and the main thread is idle.
 *
 * Consent Mode v2 defaults are queued before anything else, so the tag never
 * sets a cookie until the visitor has accepted. Events sent before the script
 * arrives wait in `dataLayer` and are replayed by it.
 */
export function bootstrapGtag(win: GtagWindow, options: GtagOptions): void {
  if (win.gtag) return;

  const dataLayer = (win.dataLayer ??= []);
  // gtag.js reads `arguments` objects from the queue, not arrays — the
  // canonical snippet relies on it, so the shim has to as well.
  win.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };

  win.gtag('consent', 'default', {
    analytics_storage: options.analyticsStorage,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500,
  });
  win.gtag('js', new Date());
  win.gtag('config', options.measurementId, {
    // Page views are sent by the router listener, once per real navigation.
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...(options.debug ? { debug_mode: true } : {}),
    ...(options.internal ? { traffic_type: 'internal' } : {}),
  });

  whenIdleAfterLoad(win, () => {
    const script = win.document.createElement('script');
    script.async = true;
    script.src = `${GTAG_ORIGIN}/gtag/js?id=${encodeURIComponent(options.measurementId)}`;
    win.document.head.appendChild(script);
  });
}

/** Runs `task` after the `load` event, when the browser next has idle time. */
export function whenIdleAfterLoad(win: Window, task: () => void): void {
  const idle = () =>
    'requestIdleCallback' in win
      ? win.requestIdleCallback(() => task(), { timeout: 4000 })
      : setTimeout(task, 1500);

  if (win.document.readyState === 'complete') idle();
  else win.addEventListener('load', idle, { once: true });
}
