import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Preloads the critical asset manifest (fonts + hero-critical images)
 * and exposes progress as a signal for the preloader counter.
 *
 * Keep the manifest SMALL (plan §8): only what the hero needs before
 * "TAP TO ENTER". Frame sequences lazy-load per chapter later.
 */
@Injectable({ providedIn: 'root' })
export class PreloadService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private started = false;

  /** Hero-critical image URLs (portraits + depth map; placeholders for now). */
  readonly manifest: string[] = [
    'img/portrait-warrior.svg',
    'img/portrait-modern.svg',
    'img/portrait-depth.svg',
  ];

  /** 0–100 */
  readonly progress = signal(0);
  readonly done = computed(() => this.progress() >= 100);

  async load(): Promise<void> {
    if (!this.isBrowser || this.started) return;
    this.started = true;

    const steps = this.manifest.length + 1; // +1 for fonts
    let completed = 0;
    const bump = () => this.progress.set(Math.min(99, Math.round((++completed / steps) * 100)));

    await Promise.all([
      document.fonts.ready.then(bump),
      ...this.manifest.map(
        (url) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = img.onerror = () => {
              bump();
              resolve();
            };
            img.src = url;
          }),
      ),
    ]);

    this.progress.set(100);
  }
}
