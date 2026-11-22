import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Renderer, Program, Mesh, Triangle, Texture, OGLRenderingContext } from 'ogl';
import { MotionService } from '@code_with_sachin/ngx-motion';
import { runWhileVisible } from '../core/visible-loop';

/**
 * CH 00 hero portrait — the signature effect (plan §3/§4 technique 4).
 *
 * OGL fullscreen plane with:
 *  - two portraits (warrior ↔ bandhgala) cover-fitted
 *  - depth-map mouse parallax (subtle 3D tilt)
 *  - cursor-driven noise-dissolve reveal (organic ink edge)
 *
 * Reduced motion / WebGL unavailable → the host's CSS background image
 * (set a static warrior fallback on the wrapping element) stays visible.
 */
@Component({
  selector: 'app-portrait-shader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full w-full' },
  template: `<div class="h-full w-full"></div>`,
})
export class PortraitShader {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);

  readonly srcA = input.required<string>(); // warrior
  readonly srcB = input.required<string>(); // bandhgala
  readonly srcDepth = input.required<string>();
  /** Element whose pointer drives the effect (defaults to host). */
  readonly pointerTarget = input<HTMLElement | null>(null);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const container = this.host.nativeElement.firstElementChild as HTMLElement;
      const reduced = this.motion.reduced;

      let renderer: Renderer;
      try {
        renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, 2), alpha: true });
      } catch {
        return; // WebGL unavailable → CSS fallback stays
      }
      const gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);
      container.appendChild(gl.canvas);
      gl.canvas.style.cssText = 'display:block;width:100%;height:100%';

      const geometry = new Triangle(gl);
      const texA = this.loadTexture(gl, this.srcA());
      const texB = this.loadTexture(gl, this.srcB());
      const texDepth = this.loadTexture(gl, this.srcDepth());
      const texNoise = this.bakeNoise(gl, 256);

      const uniforms = {
        tA: { value: texA.texture },
        tB: { value: texB.texture },
        tDepth: { value: texDepth.texture },
        tNoise: { value: texNoise },
        uMouse: { value: [0.5, 0.5] },
        uHover: { value: 0 },
        uCover: { value: [1, 1] },
        uAspect: { value: 1 },
      };

      const program = new Program(gl, {
        vertex: /* glsl */ `
          attribute vec2 position;
          attribute vec2 uv;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position, 0.0, 1.0);
          }`,
        fragment: /* glsl */ `
          precision highp float;
          uniform sampler2D tA, tB, tDepth, tNoise;
          uniform vec2 uMouse;      // 0..1, canvas space
          uniform float uHover;     // 0..1 reveal strength
          uniform vec2 uCover;      // cover-fit scale
          uniform float uAspect;    // canvas w/h
          varying vec2 vUv;

          void main() {
            vec2 cuv = (vUv - 0.5) * uCover + 0.5;

            float depth = texture2D(tDepth, cuv).r;
            vec2 parallax = (uMouse - 0.5) * vec2(1.0, -1.0) * 0.035 * (depth - 0.4);
            vec2 puv = cuv + parallax;

            float n = texture2D(tNoise, vUv * 3.0).r;
            vec2 p = vec2(vUv.x * uAspect, vUv.y);
            vec2 m = vec2(uMouse.x * uAspect, uMouse.y);
            float dist = distance(p, m);

            float radius = uHover * 0.34;
            float edge = dist + (n - 0.5) * 0.30;
            float mask = 1.0 - smoothstep(radius - 0.10, radius + 0.16, edge);

            vec4 a = texture2D(tA, puv);
            vec4 b = texture2D(tB, puv);
            gl_FragColor = mix(a, b, clamp(mask, 0.0, 1.0));
          }`,
        uniforms,
      });

      const mesh = new Mesh(gl, { geometry, program });

      // --- sizing -------------------------------------------------------
      const resize = () => {
        const { width, height } = container.getBoundingClientRect();
        renderer.setSize(width, height);
        uniforms.uAspect.value = width / Math.max(1, height);
        const imgAspect = texA.aspect() ?? 0.8;
        const planeAspect = width / Math.max(1, height);
        uniforms.uCover.value =
          planeAspect > imgAspect ? [1, imgAspect / planeAspect] : [planeAspect / imgAspect, 1];
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });
      texA.onLoad(resize);

      // --- pointer ------------------------------------------------------
      // Touch devices get an "idle reveal": the reveal orbit drifts on its
      // own (a slow lissajous) since hover doesn't exist (plan Phase 8).
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const target = this.pointerTarget() ?? this.host.nativeElement;
      const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, hover: 0, thover: coarse ? 0.85 : 0 };

      const onMove = (e: PointerEvent) => {
        const r = container.getBoundingClientRect();
        mouse.tx = (e.clientX - r.left) / Math.max(1, r.width);
        mouse.ty = 1 - (e.clientY - r.top) / Math.max(1, r.height);
      };
      const onEnter = () => (mouse.thover = 1);
      const onLeave = () => (mouse.thover = 0);
      if (!coarse) {
        target.addEventListener('pointermove', onMove, { passive: true });
        target.addEventListener('pointerenter', onEnter);
        target.addEventListener('pointerleave', onLeave);
      }

      // --- loop ---------------------------------------------------------
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
      const frame = () => {
        if (coarse) {
          const t = performance.now() * 0.001;
          mouse.tx = 0.5 + 0.27 * Math.sin(t * 0.45);
          mouse.ty = 0.52 + 0.2 * Math.sin(t * 0.31 + 1.7);
        }
        mouse.x = lerp(mouse.x, mouse.tx, 0.08);
        mouse.y = lerp(mouse.y, mouse.ty, 0.08);
        mouse.hover = lerp(mouse.hover, mouse.thover, 0.06);
        uniforms.uMouse.value = [mouse.x, mouse.y];
        uniforms.uHover.value = reduced ? 0 : mouse.hover;
        renderer.render({ scene: mesh });
      };
      let stopLoop: (() => void) | undefined;
      if (reduced) {
        // single static draw once textures land
        texA.onLoad(() => renderer.render({ scene: mesh }));
      } else {
        stopLoop = runWhileVisible(container, frame);
      }

      destroyRef.onDestroy(() => {
        stopLoop?.();
        window.removeEventListener('resize', resize);
        target.removeEventListener('pointermove', onMove);
        target.removeEventListener('pointerenter', onEnter);
        target.removeEventListener('pointerleave', onLeave);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        gl.canvas.remove();
      });
    });
  }

  /** Image → OGL texture with load callback + aspect helper. */
  private loadTexture(gl: OGLRenderingContext, url: string) {
    const texture = new Texture(gl, { generateMipmaps: false });
    const img = new Image();
    const callbacks: (() => void)[] = [];
    img.onload = () => {
      texture.image = img;
      callbacks.forEach((cb) => cb());
    };
    img.src = url;
    return {
      texture,
      aspect: () => (img.naturalWidth ? img.naturalWidth / img.naturalHeight : null),
      onLoad: (cb: () => void) => (img.complete && img.naturalWidth ? cb() : callbacks.push(cb)),
    };
  }

  /** Bakes a tiling grayscale noise texture (the reveal's ink edge). */
  private bakeNoise(gl: OGLRenderingContext, size: number): Texture {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const data = ctx.createImageData(size, size);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = Math.floor(Math.random() * 256);
      data.data[i] = data.data[i + 1] = data.data[i + 2] = v;
      data.data[i + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
    // soften: draw scaled copy over itself a couple of times
    ctx.globalAlpha = 0.5;
    ctx.drawImage(canvas, 0, 0, size / 2, size / 2, 0, 0, size, size);
    ctx.globalAlpha = 1;
    return new Texture(gl, {
      image: canvas,
      wrapS: gl.REPEAT,
      wrapT: gl.REPEAT,
      generateMipmaps: false,
    });
  }
}
