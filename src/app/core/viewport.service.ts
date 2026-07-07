import { DestroyRef, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * SSR-safe viewport signals for the responsive pass (plan Phase 8).
 * `mobile` → narrow layout (shorter pins, scrims, denser stacking);
 * `coarse` → touch pointer (portrait shader switches to idle auto-reveal).
 */
@Injectable({ providedIn: 'root' })
export class ViewportService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly mobile = signal(false);
  readonly coarse = signal(false);

  constructor() {
    if (!this.isBrowser) return;

    const mqMobile = window.matchMedia('(max-width: 767px)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const update = () => {
      this.mobile.set(mqMobile.matches);
      this.coarse.set(mqCoarse.matches);
    };
    update();
    mqMobile.addEventListener('change', update);
    mqCoarse.addEventListener('change', update);

    inject(DestroyRef).onDestroy(() => {
      mqMobile.removeEventListener('change', update);
      mqCoarse.removeEventListener('change', update);
    });
  }
}
