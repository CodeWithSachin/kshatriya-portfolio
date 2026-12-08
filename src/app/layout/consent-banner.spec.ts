import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ANALYTICS_CONFIG } from '../core/analytics/analytics.config';
import { CONSENT_KEY, ConsentService } from '../core/analytics/consent.service';
import { ConsentBanner } from './consent-banner';

describe('ConsentBanner', () => {
  async function render(measurementId = 'G-TEST123') {
    TestBed.configureTestingModule({
      imports: [ConsentBanner],
      providers: [
        provideRouter([]),
        { provide: ANALYTICS_CONFIG, useValue: { measurementId, debug: true } },
      ],
    });
    const fixture = TestBed.createComponent(ConsentBanner);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const banner = () => host.querySelector('[aria-label="Cookie consent"]');
    const button = (label: string) =>
      [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === label)!;
    return { fixture, banner, button };
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('asks a first-time visitor', async () => {
    const { banner } = await render();
    expect(banner()).not.toBeNull();
  });

  it('never shows without a measurement ID', async () => {
    const { banner } = await render('');
    expect(banner()).toBeNull();
  });

  it('does not ask again once answered', async () => {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: 1, value: 'denied', at: '' }));
    const { banner } = await render();
    expect(banner()).toBeNull();
  });

  it('records Accept and Decline, then hides', async () => {
    const { fixture, banner, button } = await render();
    button('Accept').click();
    await fixture.whenStable();
    expect(TestBed.inject(ConsentService).choice()).toBe('granted');
    expect(banner()).toBeNull();

    TestBed.inject(ConsentService).reopen();
    await fixture.whenStable();
    button('Decline').click();
    await fixture.whenStable();
    expect(TestBed.inject(ConsentService).choice()).toBe('denied');
    expect(banner()).toBeNull();
  });
});
