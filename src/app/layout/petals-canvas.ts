import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MotionService } from '@code_with_sachin/ngx-motion';

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  sway: number;
  phase: number;
  tone: number; // 0..1 → kesariya→sindoor
}

/**
 * Procedural canvas particles.
 * - `variant="marigold"`: petal rain (पुष्पवृष्टि) for preloader/hero
 * - `variant="ash"`: slow white ash/snow for the slash cinematic
 * Skips animation entirely under prefers-reduced-motion.
 */
@Component({
  selector: 'app-petals-canvas',
  template: `<canvas
    #cv
    class="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  ></canvas>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PetalsCanvas {
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('cv');
  private readonly motion = inject(MotionService);

  readonly density = input(28);
  readonly variant = input<'marigold' | 'ash'>('marigold');

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (this.motion.reduced) return;

      const canvas = this.canvasRef().nativeElement;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = 0;
      let h = 0;
      const resize = () => {
        const r = canvas.getBoundingClientRect();
        w = Math.max(1, Math.round(r.width * dpr));
        h = Math.max(1, Math.round(r.height * dpr));
        canvas.width = w;
        canvas.height = h;
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });

      const rnd = (a: number, b: number) => a + Math.random() * (b - a);
      const ash = this.variant() === 'ash';
      const spawn = (top = false): Petal => ({
        x: rnd(0, w),
        y: top ? rnd(-60 * dpr, -10 * dpr) : rnd(0, h),
        vx: rnd(-0.15, 0.15) * dpr,
        vy: (ash ? rnd(0.15, 0.5) : rnd(0.35, 0.95)) * dpr,
        rot: rnd(0, Math.PI * 2),
        vr: rnd(-0.02, 0.02),
        size: (ash ? rnd(1, 3.2) : rnd(5, 14)) * dpr,
        sway: rnd(0.4, 1.4) * dpr,
        phase: rnd(0, Math.PI * 2),
        tone: Math.random(),
      });

      const petals: Petal[] = Array.from({ length: this.density() }, () => spawn(false));

      let raf = 0;
      let t = 0;
      const draw = () => {
        t += 0.008;
        ctx.clearRect(0, 0, w, h);
        for (const p of petals) {
          p.x += p.vx + Math.sin(t * 2 + p.phase) * p.sway * 0.15;
          p.y += p.vy;
          p.rot += p.vr;
          if (p.y - p.size > h) Object.assign(p, spawn(true));

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          if (ash) {
            ctx.fillStyle = `rgba(225,225,232,${0.25 + 0.4 * p.tone})`;
          } else {
            const g = ctx.createLinearGradient(-p.size, 0, p.size, 0);
            // kesariya #f4771f → sindoor #c21b2e
            const r = Math.round(244 - 50 * p.tone);
            const gr = Math.round(119 - 92 * p.tone);
            const b = Math.round(31 + 15 * p.tone);
            g.addColorStop(0, `rgba(${r},${gr},${b},0.9)`);
            g.addColorStop(1, `rgba(90,7,17,0.85)`);
            ctx.fillStyle = g;
          }
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * (ash ? 0.9 : 0.55), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);

      destroyRef.onDestroy(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
      });
    });
  }
}
