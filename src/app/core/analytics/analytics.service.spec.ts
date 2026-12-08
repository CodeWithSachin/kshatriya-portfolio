import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ANALYTICS_CONFIG } from './analytics.config';
import { AnalyticsService, scrub } from './analytics.service';
import type { Gtag, GtagWindow } from './gtag';

describe('AnalyticsService', () => {
  let gtag: ReturnType<typeof vi.fn<Gtag>>;

  function setup(measurementId = 'G-TEST123', platform = 'browser') {
    TestBed.configureTestingModule({
      providers: [
        { provide: ANALYTICS_CONFIG, useValue: { measurementId, debug: false } },
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    return TestBed.inject(AnalyticsService);
  }

  beforeEach(() => {
    gtag = vi.fn<Gtag>();
    (window as GtagWindow).gtag = gtag;
  });

  afterEach(() => {
    delete (window as GtagWindow).gtag;
  });

  it('sends events to gtag', () => {
    setup().track({ name: 'contact_click', params: { method: 'github' } });
    expect(gtag).toHaveBeenCalledWith('event', 'contact_click', { method: 'github' });
  });

  it('sends nothing without a measurement ID', () => {
    const analytics = setup('');
    analytics.track({ name: 'menu_open' });
    analytics.pageView({ location: 'https://x.test/', path: '/', title: 'Home' });
    expect(analytics.enabled).toBe(false);
    expect(gtag).not.toHaveBeenCalled();
  });

  it('sends nothing on the server', () => {
    const analytics = setup('G-TEST123', 'server');
    analytics.track({ name: 'menu_open' });
    expect(analytics.enabled).toBe(false);
    expect(gtag).not.toHaveBeenCalled();
  });

  it('counts a trackOnce key once per page view', () => {
    const analytics = setup();
    const event = {
      name: 'chapter_view',
      params: { chapter_id: 'about', chapter_index: 3 },
    } as const;

    analytics.trackOnce('chapter:about', event);
    analytics.trackOnce('chapter:about', event);
    expect(gtag).toHaveBeenCalledTimes(1);

    analytics.pageView({ location: 'https://x.test/', path: '/', title: 'Home' });
    analytics.trackOnce('chapter:about', event);
    expect(gtag.mock.calls.filter(([, name]) => name === 'chapter_view')).toHaveLength(2);
  });

  it('sends page views with location, path and title', () => {
    setup().pageView({ location: 'https://x.test/a?utm_source=cv', path: '/a', title: 'A' });
    expect(gtag).toHaveBeenCalledWith('event', 'page_view', {
      page_location: 'https://x.test/a?utm_source=cv',
      page_path: '/a',
      page_title: 'A',
    });
  });

  it('never lets a failing gtag break the caller', () => {
    gtag.mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => setup().track({ name: 'menu_open' })).not.toThrow();
  });

  it('records each playground control/value pair once, with the package', () => {
    const analytics = setup();
    vi.spyOn(analytics, 'currentPackage').mockReturnValue('qr');
    analytics.playground('download', 'png');
    analytics.playground('download', 'png');
    analytics.playground('download', 'svg');
    expect(gtag.mock.calls.map(([, , params]) => params)).toEqual([
      { package: 'qr', control: 'download', value: 'png' },
      { package: 'qr', control: 'download', value: 'svg' },
    ]);
  });
});

describe('scrub', () => {
  it('removes email addresses', () => {
    expect(scrub('mail me at someone@example.com please')).toBe('mail me at [email] please');
  });

  it('drops query strings and fragments from URLs and paths', () => {
    expect(scrub('failed https://x.test/a.js?token=abc#x')).toBe('failed https://x.test/a.js');
    expect(scrub('/projects/a?ref=1')).toBe('/projects/a');
  });

  it('caps strings at 100 characters and leaves other values alone', () => {
    expect((scrub('x'.repeat(300)) as string).length).toBe(100);
    expect(scrub(42)).toBe(42);
    expect(scrub(true)).toBe(true);
  });
});
