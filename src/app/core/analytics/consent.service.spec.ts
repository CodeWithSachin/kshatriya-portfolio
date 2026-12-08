import { TestBed } from '@angular/core/testing';

import { CONSENT_KEY, ConsentService } from './consent.service';
import type { Gtag, GtagWindow } from './gtag';

describe('ConsentService', () => {
  let gtag: ReturnType<typeof vi.fn<Gtag>>;

  const create = () => TestBed.inject(ConsentService);

  beforeEach(() => {
    localStorage.clear();
    gtag = vi.fn<Gtag>();
    (window as GtagWindow).gtag = gtag;
  });

  afterEach(() => {
    delete (window as GtagWindow).gtag;
    delete (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('starts undecided and denied', () => {
    const consent = create();
    expect(consent.choice()).toBeNull();
    expect(consent.needsAnswer()).toBe(true);
    expect(consent.initial()).toBe('denied');
  });

  it('remembers an accepted choice and tells gtag', () => {
    create().grant();
    expect(gtag).toHaveBeenCalledWith('consent', 'update', { analytics_storage: 'granted' });
    expect(JSON.parse(localStorage.getItem(CONSENT_KEY)!)).toMatchObject({
      v: 1,
      value: 'granted',
    });

    TestBed.resetTestingModule();
    const again = create();
    expect(again.choice()).toBe('granted');
    expect(again.initial()).toBe('granted');
    expect(again.needsAnswer()).toBe(false);
  });

  it('ignores a stored choice from another version', () => {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: 0, value: 'granted' }));
    expect(create().choice()).toBeNull();
  });

  it('removes analytics cookies when consent is declined', () => {
    document.cookie = '_ga=GA1.1.123; path=/';
    document.cookie = '_ga_ABC=GS1.1.456; path=/';
    document.cookie = 'kept=1; path=/';

    create().deny();

    expect(document.cookie).not.toContain('_ga');
    expect(document.cookie).toContain('kept=1');
    expect(gtag).toHaveBeenCalledWith('consent', 'update', { analytics_storage: 'denied' });
    document.cookie = 'kept=; Max-Age=0; path=/';
  });

  it('still works when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const consent = create();
    expect(consent.choice()).toBeNull();
    consent.grant();
    expect(consent.choice()).toBe('granted');
  });

  it('treats Global Privacy Control as a decline and never asks', () => {
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: true, configurable: true });
    const consent = create();
    expect(consent.needsAnswer()).toBe(false);
    expect(consent.initial()).toBe('denied');
  });

  it('can be reopened after a choice, and closes again on the next one', () => {
    const consent = create();
    consent.deny();
    consent.reopen();
    expect(consent.reopened()).toBe(true);
    consent.grant();
    expect(consent.reopened()).toBe(false);
  });
});
