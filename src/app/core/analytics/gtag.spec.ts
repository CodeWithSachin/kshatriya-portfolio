import { bootstrapGtag, type GtagWindow } from './gtag';

describe('bootstrapGtag', () => {
  let win: GtagWindow;

  beforeEach(() => {
    win = window as GtagWindow;
    delete win.gtag;
    delete win.dataLayer;
  });

  afterEach(() => {
    delete win.gtag;
    delete win.dataLayer;
    document.head.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
    vi.useRealTimers();
  });

  const queued = () =>
    (win.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>));

  it('queues Consent Mode defaults before the config', () => {
    bootstrapGtag(win, {
      measurementId: 'G-TEST123',
      debug: false,
      analyticsStorage: 'denied',
      internal: false,
    });

    const [consent, js, config] = queued();
    expect(consent).toEqual([
      'consent',
      'default',
      expect.objectContaining({
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      }),
    ]);
    expect(js[0]).toBe('js');
    expect(config).toEqual([
      'config',
      'G-TEST123',
      {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      },
    ]);
  });

  it('pushes arguments objects, which is what gtag.js reads', () => {
    bootstrapGtag(win, {
      measurementId: 'G-TEST123',
      debug: false,
      analyticsStorage: 'denied',
      internal: false,
    });
    expect(Object.prototype.toString.call(win.dataLayer![0])).toBe('[object Arguments]');
  });

  it('marks debug and internal traffic in the config', () => {
    bootstrapGtag(win, {
      measurementId: 'G-TEST123',
      debug: true,
      analyticsStorage: 'granted',
      internal: true,
    });
    expect(queued()[0][2]).toMatchObject({ analytics_storage: 'granted' });
    expect(queued()[2][2]).toMatchObject({ debug_mode: true, traffic_type: 'internal' });
  });

  it('loads gtag.js only once the page is idle, and only once', () => {
    vi.useFakeTimers();
    const options = {
      measurementId: 'G-TEST123',
      debug: false,
      analyticsStorage: 'denied' as const,
      internal: false,
    };
    bootstrapGtag(win, options);
    bootstrapGtag(win, options);

    const scripts = () => document.head.querySelectorAll('script[src*="googletagmanager"]');
    expect(scripts()).toHaveLength(0);

    vi.runAllTimers();
    expect(scripts()).toHaveLength(1);
    expect(scripts()[0].getAttribute('src')).toBe(
      'https://www.googletagmanager.com/gtag/js?id=G-TEST123',
    );
  });
});
