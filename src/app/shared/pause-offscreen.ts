import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
} from '@angular/core';
import gsap from 'gsap';

/**
 * Pauses the GSAP tweens running on an element's children while it is off
 * screen, and resumes them when it comes back.
 *
 * Written for `ngxMarquee`, whose infinite tween targets the tracks it creates
 * inside the host and otherwise ticks forever. The tweens are looked up at the
 * moment visibility changes, so it does not matter which directive ran first.
 */
@Directive({ selector: '[appPauseOffscreen]' })
export class PauseOffscreen {
  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          for (const tween of gsap.getTweensOf(Array.from(host.children))) {
            tween.paused(!entry.isIntersecting);
          }
        },
        // Resume slightly early so the motion is already running on arrival.
        { rootMargin: '20% 0px' },
      );
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
