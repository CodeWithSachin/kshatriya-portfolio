import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  output,
  viewChild,
} from '@angular/core';
import gsap from 'gsap';

import { ViewportService } from '../core/viewport.service';
import {
  ARCS,
  BENGALURU,
  INDIA_VIEW,
  MUMBAI,
  ROUTE,
  ROUTE_KM,
  US_KM,
  US_NAMES,
  US_POINTS,
  ViewBox,
  WORLD_VIEW,
} from './journey-map.data';

/** Where the close-up's highlight is centred, and how far it reaches. */
const SPOT = {
  x: INDIA_VIEW[0] + INDIA_VIEW[2] / 2,
  y: INDIA_VIEW[1] + INDIA_VIEW[3] / 2,
  r: 64,
};

/**
 * The map behind the journey chapter: real geography, drawn in the site's ink.
 *
 * It tells the story in three movements, driven by the chapter's scroll
 * timeline (`addTo`): Mumbai lights up and a route runs to Bengaluru; Bengaluru
 * settles as home base; the view pulls back to the whole world and arcs reach
 * the United States one after another. Every line is drawn at a constant rate
 * tied to the scroll, so nothing appears faster than the reader scrolls.
 *
 * It can also be explored directly: the two city pins are buttons that jump to
 * their part of the story (`actSelected`), and each US point reveals its name
 * and its real distance from Bengaluru on hover, tap or keyboard focus.
 *
 * Rendered as-is (no timeline, e.g. reduced motion or before scripts run) it
 * shows the final picture: the world, home base and the arcs.
 */
@Component({
  selector: 'app-journey-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full w-full' },
  template: `
    <svg
      #svg
      class="h-full w-full"
      [attr.viewBox]="worldView"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="World map. A route runs from Mumbai to Bengaluru, and arcs reach from Bengaluru to the United States."
    >
      <defs>
        <radialGradient
          id="journey-spot-fade"
          gradientUnits="userSpaceOnUse"
          [attr.cx]="spot.x"
          [attr.cy]="spot.y"
          [attr.r]="spot.r"
        >
          <stop offset="0.5" stop-color="#fff" />
          <stop offset="1" stop-color="#fff" stop-opacity="0" />
        </radialGradient>
        <mask
          id="journey-spot"
          maskUnits="userSpaceOnUse"
          [attr.x]="spot.x - spot.r"
          [attr.y]="spot.y - spot.r"
          [attr.width]="spot.r * 2"
          [attr.height]="spot.r * 2"
        >
          <circle
            [attr.cx]="spot.x"
            [attr.cy]="spot.y"
            [attr.r]="spot.r"
            fill="url(#journey-spot-fade)"
          />
        </mask>
        <!-- Arcs warm from sindoor at home to kesariya on arrival. -->
        <linearGradient
          id="journey-arc"
          gradientUnits="userSpaceOnUse"
          [attr.x1]="bengaluru[0]"
          y1="0"
          [attr.x2]="usEdge"
          y2="0"
        >
          <stop offset="0" stop-color="#c21b2e" />
          <stop offset="1" stop-color="#ffb45e" />
        </linearGradient>
        <radialGradient id="journey-glow">
          <stop offset="0" stop-color="#c21b2e" stop-opacity="0.55" />
          <stop offset="1" stop-color="#c21b2e" stop-opacity="0" />
        </radialGradient>
      </defs>

      <image href="img/map-world.svg" x="0" y="0" width="1000" height="520" />
      <!-- The subcontinent in close-up detail, fading out at the edges. -->
      <image
        class="region"
        href="img/map-south-asia.svg"
        x="0"
        y="0"
        width="1000"
        height="520"
        mask="url(#journey-spot)"
      />

      @for (arc of arcs; track arc) {
        <path class="arc line" [attr.d]="arc" pathLength="1" />
      }
      <path class="route line" [attr.d]="route" pathLength="1" />
      <!-- The pen tips: one rides the end of each line while it is being drawn. -->
      <g aria-hidden="true">
        @for (arc of arcs; track arc) {
          <circle class="head arc-head" r="3" />
        }
        <circle class="head route-head" r="3" />
      </g>

      <!-- Work travelling out: one pulse per arc, endlessly. -->
      <g class="packets" aria-hidden="true">
        @for (arc of arcs; track arc; let i = $index) {
          <circle class="packet" r="2">
            <animateMotion
              [attr.path]="arc"
              dur="3.4s"
              [attr.begin]="i * 0.55 + 's'"
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;1"
              keySplines="0.4 0 0.2 1"
            />
          </circle>
        }
      </g>

      <text class="route-km" [attr.transform]="at(routeLabel)">{{ routeKm }} KM</text>

      @for (point of usPoints; track $index; let i = $index) {
        <g [attr.transform]="at(point)">
          <g class="sized">
            <g
              class="hot"
              tabindex="0"
              role="img"
              [attr.aria-label]="usNames[i] + ', ' + km(usKm[i]) + ' kilometres from Bengaluru'"
            >
              <circle class="hit" r="16" />
              <circle class="us-dot" r="4" />
              <g class="tip" aria-hidden="true">
                <text class="label tip-name" y="22" text-anchor="middle">{{ usNames[i] }}</text>
                <text class="label label-sub" y="35" text-anchor="middle">
                  {{ km(usKm[i]) }} KM FROM BENGALURU
                </text>
              </g>
            </g>
          </g>
        </g>
      }
      <g [attr.transform]="at(usLabel)">
        <g class="sized">
          <text class="us-label label" text-anchor="middle">UNITED STATES</text>
        </g>
      </g>

      <g [attr.transform]="at(mumbai)">
        <g class="sized">
          <g
            class="pin pin-mumbai pin-button"
            tabindex="0"
            role="button"
            aria-label="Mumbai: where it began. Go to this part of the journey."
            (click)="actSelected.emit(0)"
            (keydown.enter)="actSelected.emit(0)"
            (keydown.space)="$event.preventDefault(); actSelected.emit(0)"
          >
            <circle class="hit" r="18" />
            <circle class="pin-ring" r="9" />
            <circle class="pin-dot" r="3.5" />
            <text class="mumbai-label label" x="-14" y="4" text-anchor="end">MUMBAI</text>
          </g>
        </g>
      </g>
      <g [attr.transform]="at(bengaluru)">
        <g class="sized">
          <g
            class="pin pin-bengaluru pin-button"
            tabindex="0"
            role="button"
            aria-label="Bengaluru: home base. Go to this part of the journey."
            (click)="actSelected.emit(1)"
            (keydown.enter)="actSelected.emit(1)"
            (keydown.space)="$event.preventDefault(); actSelected.emit(1)"
          >
            <circle class="glow" r="46" fill="url(#journey-glow)" />
            <circle class="hit" r="18" />
            <circle class="pin-pulse" r="9" />
            <circle class="pin-ring" r="9" />
            <circle class="pin-dot" r="4.5" />
            <text
              class="label"
              [attr.x]="home().x"
              [attr.y]="home().y"
              [attr.text-anchor]="home().anchor"
            >
              BENGALURU
            </text>
            <text
              class="label label-sub"
              [attr.x]="home().x"
              [attr.y]="home().y + 14"
              [attr.text-anchor]="home().anchor"
            >
              HOME BASE
            </text>
          </g>
        </g>
      </g>
    </svg>
  `,
  styles: `
    /* --k is how many map units one CSS pixel covers at the current zoom, so
       anything inside .sized and every line keeps its on-screen size while the
       view zooms. */
    .sized {
      transform: scale(var(--k, 0.75));
    }
    .line {
      fill: none;
      stroke: var(--color-kesariya-500);
      stroke-width: calc(var(--k, 0.75) * 1.5);
      stroke-linecap: round;
      stroke-dasharray: 1;
    }
    .arc {
      stroke: url(#journey-arc);
      stroke-opacity: 0.9;
    }
    .head {
      opacity: 0;
      fill: var(--color-ivory);
      r: calc(var(--k, 0.75) * 3.4px);
      filter: drop-shadow(0 0 calc(var(--k, 0.75) * 4px) var(--color-kesariya-300));
      pointer-events: none;
    }
    .packet {
      fill: var(--color-ivory);
      r: calc(var(--k, 0.75) * 2.6px);
    }
    .hit {
      fill: transparent;
    }
    .glow {
      pointer-events: none;
    }
    .pin-button,
    .hot {
      cursor: pointer;
      outline: none;
    }
    .pin-button .pin-ring,
    .hot .us-dot {
      transition:
        r 0.25s var(--ease-silk),
        stroke-width 0.25s var(--ease-silk);
    }
    .pin-button:hover .pin-ring,
    .pin-button:focus-visible .pin-ring {
      r: 13px;
      stroke-width: 2.5;
    }
    .hot:hover .us-dot,
    .hot:focus-visible .us-dot {
      r: 6.5px;
    }
    .hot:focus-visible .hit,
    .pin-button:focus-visible .hit {
      stroke: var(--color-ivory);
      stroke-width: 1;
      stroke-dasharray: 3 3;
    }
    .tip {
      opacity: 0;
      transform: translateY(-4px);
      transition:
        opacity 0.2s,
        transform 0.2s var(--ease-silk);
      pointer-events: none;
    }
    .hot:hover .tip,
    .hot:focus-visible .tip {
      opacity: 1;
      transform: none;
    }
    .tip text,
    .route-km {
      paint-order: stroke;
      stroke: var(--color-ink);
      stroke-width: 4px;
      stroke-linejoin: round;
    }
    .route-km {
      opacity: 0;
      fill: var(--color-kesariya-300);
      font-family: var(--font-body);
      font-size: calc(var(--k, 0.75) * 10px);
      letter-spacing: 0.3em;
      stroke-width: calc(var(--k, 0.75) * 4px);
    }
    .route {
      stroke-width: calc(var(--k, 0.75) * 2.25);
    }
    .region {
      opacity: 0;
    }
    .us-dot {
      fill: var(--color-kesariya-300);
    }
    .pin-dot {
      fill: var(--color-sindoor-500);
    }
    .pin-ring,
    .pin-pulse {
      fill: none;
      stroke: var(--color-sindoor-500);
      stroke-width: 1.5;
    }
    .pin-mumbai {
      opacity: 0.5;
    }
    .mumbai-label {
      opacity: 0;
    }
    .pin-pulse {
      transform-box: fill-box;
      transform-origin: center;
      animation: journey-pulse 2.4s ease-out infinite;
    }
    .label {
      fill: var(--color-ivory);
      font-family: var(--font-body);
      font-size: 11px;
      letter-spacing: 0.3em;
    }
    .label-sub {
      fill: var(--color-sindoor-300);
      font-size: 9px;
    }
    .us-label {
      fill: var(--color-kesariya-300);
    }
    @keyframes journey-pulse {
      from {
        transform: scale(1);
        opacity: 0.9;
      }
      to {
        transform: scale(2.8);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .pin-pulse {
        animation: none;
        opacity: 0;
      }
      .packets {
        display: none;
      }
    }
  `,
})
export class JourneyMap {
  private readonly svgRef = viewChild.required<ElementRef<SVGSVGElement>>('svg');

  protected readonly worldView = WORLD_VIEW.join(' ');
  protected readonly spot = SPOT;
  protected readonly route = ROUTE;
  protected readonly arcs = ARCS;
  protected readonly usPoints = US_POINTS;
  /**
   * Where home base's label sits. Beside the pin it runs off a phone screen in
   * the world view (Bengaluru is three quarters of the way across), so on
   * narrow screens it goes underneath instead.
   */
  private readonly viewport = inject(ViewportService);
  protected readonly home = computed(() =>
    this.viewport.mobile() ? { x: 0, y: 26, anchor: 'middle' } : { x: 15, y: 4, anchor: 'start' },
  );
  protected readonly usNames = US_NAMES;
  protected readonly usKm = US_KM;
  protected readonly routeKm = ROUTE_KM;
  /** Left-most US point: where the arc gradient ends. */
  protected readonly usEdge = Math.min(...US_POINTS.map(([x]) => x));
  /** Just east of the route's midpoint. */
  protected readonly routeLabel = [
    (MUMBAI[0] + BENGALURU[0]) / 2 + 3,
    (MUMBAI[1] + BENGALURU[1]) / 2 - 1,
  ] as const;

  /** A city pin was activated: 0 for Mumbai, 1 for Bengaluru. */
  readonly actSelected = output<number>();
  protected readonly mumbai = MUMBAI;
  protected readonly bengaluru = BENGALURU;
  /** Above the cluster of US points. */
  protected readonly usLabel = [
    US_POINTS.reduce((sum, [x]) => sum + x, 0) / US_POINTS.length,
    Math.min(...US_POINTS.map(([, y]) => y)) - 22,
  ] as const;

  /** The frame currently shown; the timeline tweens these four numbers. */
  private readonly view = {
    x: WORLD_VIEW[0],
    y: WORLD_VIEW[1],
    w: WORLD_VIEW[2],
    h: WORLD_VIEW[3],
  };

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.applyView());
      observer.observe(this.svgRef().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** 13370 → '13,370' */
  protected km(value: number): string {
    return value.toLocaleString('en-US');
  }

  protected at([x, y]: readonly [number, number]): string {
    return `translate(${x} ${y})`;
  }

  /** Writes the current frame to the SVG and recomputes the size compensation. */
  private applyView(): void {
    const svg = this.svgRef().nativeElement;
    const { x, y, w, h } = this.view;
    svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);

    const box = svg.getBoundingClientRect();
    if (box.width && box.height) {
      // "meet" scaling: the tighter of the two axes decides the scale.
      svg.style.setProperty('--k', String(Math.max(w / box.width, h / box.height)));
    }
  }

  /**
   * Adds the three movements to the chapter's scroll timeline.
   * `total` is the timeline's length; the movements are placed as fractions of
   * it, so the chapter can change its pacing without touching the map.
   */
  addTo(tl: gsap.core.Timeline, total: number): void {
    const svg = this.svgRef().nativeElement;
    const pick = <T extends Element>(selector: string) => svg.querySelector<T>(selector);
    const all = <T extends Element>(selector: string) => [...svg.querySelectorAll<T>(selector)];
    const t = (fraction: number) => fraction * total;
    const frame = ([x, y, w, h]: ViewBox) => ({ x, y, w, h });

    /**
     * Draws `line` from start to end across [from, to] of the timeline, at a
     * constant rate, with `head` riding the tip. No easing on purpose: the pen
     * moves exactly as far as the scroll does, so it can be scrubbed by hand.
     */
    const draw = (line: SVGPathElement, head: SVGCircleElement, from: number, to: number) => {
      const length = line.getTotalLength();
      // The dash is written by hand from the tween's progress. Tweening
      // stroke-dashoffset itself did not interpolate here: the offset sat at 1
      // and snapped to 0 on completion, which made every line pop in whole.
      const paint = (progress: number) => {
        line.style.strokeDashoffset = String(1 - progress);
        const tip = line.getPointAtLength(length * progress);
        head.setAttribute('cx', String(tip.x));
        head.setAttribute('cy', String(tip.y));
        // The tip is only shown while the line is actually being drawn.
        head.style.opacity = progress > 0 && progress < 1 ? '1' : '0';
      };
      tl.to(
        {},
        {
          duration: t(to - from),
          ease: 'none',
          onUpdate(this: gsap.core.Tween) {
            paint(this.progress());
          },
        },
        t(from),
      );
      paint(0);
    };
    const pop = (target: Element | null, at: number, overshoot = 2) =>
      tl.fromTo(
        target,
        { autoAlpha: 0, scale: 0.4, svgOrigin: '0 0' },
        { autoAlpha: 1, scale: 1, duration: t(0.03), ease: `back.out(${overshoot})` },
        t(at),
      );
    const fade = (target: Element | null, at: number, to = 1) =>
      tl.fromTo(target, { autoAlpha: 1 - to }, { autoAlpha: to, duration: t(0.03) }, t(at));

    // --- 1 · Mumbai, where it began (0 → 0.33) ----------------------------
    pop(pick('.pin-mumbai'), 0.02);
    fade(pick('.mumbai-label'), 0.03);
    // The road south takes most of the first two acts to travel.
    draw(pick<SVGPathElement>('.route')!, pick<SVGCircleElement>('.route-head')!, 0.07, 0.36);

    // --- 2 · Bengaluru, home base (0.33 → 0.5) ---------------------------
    pop(pick('.pin-bengaluru'), 0.36);
    fade(pick('.route-km'), 0.37);
    tl.fromTo(pick('.glow'), { autoAlpha: 0 }, { autoAlpha: 1, duration: t(0.06) }, t(0.38));
    tl.to(pick('.pin-mumbai'), { autoAlpha: 0.5, duration: t(0.04) }, t(0.4));

    // --- 3 · from India, for the world (0.5 → 1) -------------------------
    tl.to(pick('.route-km'), { autoAlpha: 0, duration: t(0.03) }, t(0.49));
    tl.fromTo(
      this.view,
      frame(INDIA_VIEW),
      {
        ...frame(WORLD_VIEW),
        duration: t(0.14),
        ease: 'power2.inOut',
        onUpdate: () => this.applyView(),
      },
      t(0.5),
    );
    tl.fromTo(
      pick('.region'),
      { opacity: 1 },
      { opacity: 0, duration: t(0.1), ease: 'power1.in' },
      t(0.52),
    );
    // At world scale Mumbai and its route sit under the home-base pin: clear them.
    tl.to([pick('.pin-mumbai'), pick('.route')], { autoAlpha: 0, duration: t(0.05) }, t(0.54));

    // One arc at a time: each lands, lights its city, then the next sets off.
    const arcs = all<SVGPathElement>('.arc');
    const heads = all<SVGCircleElement>('.arc-head');
    const dots = all('.us-dot');
    const firstArc = 0.65;
    const perArc = (0.95 - firstArc) / arcs.length;
    arcs.forEach((arc, index) => {
      const from = firstArc + index * perArc;
      draw(arc, heads[index], from, from + perArc);
      pop(dots[index], from + perArc - 0.01, 3);
    });
    fade(pick('.us-label'), firstArc + perArc);
    fade(pick('.packets'), 0.96);

    // The timeline has just put the view on its opening frame; show it.
    this.applyView();
  }
}
