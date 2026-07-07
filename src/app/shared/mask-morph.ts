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

/**
 * CH 06 journey masks — glitch-dissolve morph between three textures
 * (plan §4 technique 5). Drive it from a scrubbed timeline via
 * `setProgress(p)` with p in 0..1 (0 = mask A, 0.5 = mask B, 1 = mask C):
 * during each transition the image tears sideways on baked noise and the
 * RGB channels split, with a sindoor flash.
 *
 * Called directly (not via Angular inputs) so 60fps scrub updates never
 * touch change detection.
 */
@Component({
  selector: 'app-mask-morph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full w-full' },
  template: `<div class="h-full w-full"></div>`,
})
export class MaskMorph {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly srcs = input.required<[string, string, string]>();

  private uniforms?: {
    uIdx: { value: number };
    uMix: { value: number };
    uGlitch: { value: number };
  };

  /** p in 0..1 across the whole three-mask journey. */
  setProgress(p: number): void {
    if (!this.uniforms) return;
    const seg = Math.min(1.999, Math.max(0, p * 2));
    const idx = Math.floor(seg);
    const t = seg - idx;
    const smooth = t * t * (3 - 2 * t);
    this.uniforms.uIdx.value = idx;
    this.uniforms.uMix.value = smooth;
    this.uniforms.uGlitch.value = Math.sin(t * Math.PI);
  }

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const container = this.host.nativeElement.firstElementChild as HTMLElement;

      let renderer: Renderer;
      try {
        renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, 2), alpha: true });
      } catch {
        return;
      }
      const gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);
      container.appendChild(gl.canvas);
      gl.canvas.style.cssText = 'display:block;width:100%;height:100%';

      const [a, b, c] = this.srcs();
      const t0 = this.loadTexture(gl, a);
      const t1 = this.loadTexture(gl, b);
      const t2 = this.loadTexture(gl, c);
      const tNoise = this.bakeNoise(gl, 256);

      const uniforms = {
        t0: { value: t0.texture },
        t1: { value: t1.texture },
        t2: { value: t2.texture },
        tNoise: { value: tNoise },
        uIdx: { value: 0 },
        uMix: { value: 0 },
        uGlitch: { value: 0 },
        uCover: { value: [1, 1] },
      };
      this.uniforms = uniforms;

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
          uniform sampler2D t0, t1, t2, tNoise;
          uniform float uIdx, uMix, uGlitch;
          uniform vec2 uCover;
          varying vec2 vUv;

          vec4 pair(vec2 uv) {
            vec4 a = mix(texture2D(t0, uv), texture2D(t1, uv), step(1.0, uIdx));
            vec4 b = mix(texture2D(t1, uv), texture2D(t2, uv), step(1.0, uIdx));
            return mix(a, b, uMix);
          }

          void main() {
            vec2 cuv = (vUv - 0.5) * uCover + 0.5;
            float band = texture2D(tNoise, vec2(0.5, vUv.y * 2.0)).r;
            vec2 tear = vec2((band - 0.5) * 0.12 * uGlitch, 0.0);
            vec2 off = vec2(0.016 * uGlitch, 0.0);

            vec2 uv = cuv + tear;
            vec4 col;
            col.r = pair(uv + off).r;
            col.g = pair(uv).g;
            col.b = pair(uv - off).b;
            col.a = 1.0;
            col.rgb += vec3(0.45, 0.05, 0.08) * uGlitch * 0.35;
            gl_FragColor = col;
          }`,
        uniforms,
      });

      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

      const resize = () => {
        const { width, height } = container.getBoundingClientRect();
        renderer.setSize(width, height);
        const imgAspect = t0.aspect() ?? 0.75;
        const planeAspect = width / Math.max(1, height);
        uniforms.uCover.value =
          planeAspect > imgAspect
            ? [1, imgAspect / planeAspect]
            : [planeAspect / imgAspect, 1];
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });
      t0.onLoad(resize);

      let raf = 0;
      const frame = () => {
        renderer.render({ scene: mesh });
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);

      destroyRef.onDestroy(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        gl.canvas.remove();
      });
    });
  }

  private loadTexture(gl: OGLRenderingContext, url: string) {
    const texture = new Texture(gl, { generateMipmaps: false });
    const img = new Image();
    const callbacks: Array<() => void> = [];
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
    return new Texture(gl, {
      image: canvas,
      wrapS: gl.REPEAT,
      wrapT: gl.REPEAT,
      generateMipmaps: false,
    });
  }
}
