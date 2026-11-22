import { DestroyRef, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const PREF_KEY = 'kp-audio';

// Storage can be missing or throw (blocked site data, private windows, test
// runners), and a preference is never worth breaking the page over.
function readPref(): string | null {
  try {
    return globalThis.localStorage?.getItem(PREF_KEY) ?? null;
  } catch {
    return null;
  }
}

function writePref(value: string): void {
  try {
    globalThis.localStorage?.setItem(PREF_KEY, value);
  } catch {
    // Preference simply does not persist.
  }
}

/**
 * Looping theme audio (ravanahatta/sarangi + nagada — plan §6.5).
 * Drop the track at public/audio/theme.mp3; if absent, the toggle hides
 * itself (`available` stays false). Playback only ever starts from a
 * user gesture (enter tap / toggle).
 */
@Injectable({ providedIn: 'root' })
export class AudioService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private el?: HTMLAudioElement;
  private readonly src = 'audio/theme.mp3';

  /** User preference (persisted). */
  readonly enabled = signal(true);
  /** Track exists and is playable. */
  readonly available = signal(false);
  readonly playing = signal(false);

  constructor() {
    if (this.isBrowser) {
      this.enabled.set(readPref() !== 'off');
    }
    inject(DestroyRef).onDestroy(() => this.el?.pause());
  }

  private init(): void {
    if (!this.isBrowser || this.el) return;
    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.35;
    audio.preload = 'auto';
    audio.addEventListener('canplaythrough', () => this.available.set(true), { once: true });
    audio.addEventListener('error', () => this.available.set(false), { once: true });
    audio.src = this.src;
    this.el = audio;
  }

  /** Call from the enter tap (user gesture). */
  async start(): Promise<void> {
    this.init();
    if (this.enabled() && this.el) {
      try {
        await this.el.play();
        this.playing.set(true);
      } catch {
        this.playing.set(false);
      }
    }
  }

  async toggle(): Promise<void> {
    if (!this.isBrowser) return;
    this.enabled.update((v) => !v);
    writePref(this.enabled() ? 'on' : 'off');

    if (this.enabled()) {
      this.init();
      try {
        await this.el?.play();
        this.playing.set(true);
      } catch {
        this.playing.set(false);
      }
    } else {
      this.el?.pause();
      this.playing.set(false);
    }
  }
}
