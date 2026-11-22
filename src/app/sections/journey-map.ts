import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import gsap from 'gsap';

import {
  ARCS,
  BENGALURU,
  INDIA_VIEW,
  MUMBAI,
  ROUTE,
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
 * settles as home base; the view pulls back to the whole world and arcs fan out
 * from Bengaluru to the United States.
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

      @for (point of usPoints; track $index) {
        <g [attr.transform]="at(point)">
          <g class="sized">
            <circle class="us-dot" r="4" />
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
          <g class="pin pin-mumbai">
            <circle class="pin-ring" r="9" />
            <circle class="pin-dot" r="3.5" />
            <text class="mumbai-label label" x="-14" y="4" text-anchor="end">MUMBAI</text>
          </g>
        </g>
      </g>
      <g [attr.transform]="at(bengaluru)">
        <g class="sized">
          <g class="pin pin-bengaluru">
            <circle class="pin-pulse" r="9" />
            <circle class="pin-ring" r="9" />
            <circle class="pin-dot" r="4.5" />
            <text class="label" x="15" y="4">BENGALURU</text>
            <text class="label label-sub" x="15" y="18">HOME BASE</text>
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
      stroke-opacity: 0.85;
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

    // --- 1 · Mumbai, where it began --------------------------------------
    tl.fromTo(
      pick('.pin-mumbai'),
      { autoAlpha: 0, scale: 0.4, svgOrigin: '0 0' },
      { autoAlpha: 1, scale: 1, duration: t(0.05), ease: 'back.out(2)' },
      t(0.02),
    );
    tl.fromTo(
      pick('.mumbai-label'),
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: t(0.04) },
      t(0.04),
    );
    tl.fromTo(
      pick('.route'),
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: t(0.17), ease: 'power1.inOut' },
      t(0.2),
    );

    // --- 2 · Bengaluru, home base ----------------------------------------
    tl.fromTo(
      pick('.pin-bengaluru'),
      { autoAlpha: 0, scale: 0.4, svgOrigin: '0 0' },
      { autoAlpha: 1, scale: 1, duration: t(0.05), ease: 'back.out(2)' },
      t(0.35),
    );
    tl.to(pick('.pin-mumbai'), { autoAlpha: 0.5, duration: t(0.05) }, t(0.4));

    // --- 3 · built in Bengaluru, serving the United States ---------------
    tl.fromTo(
      this.view,
      frame(INDIA_VIEW),
      {
        ...frame(WORLD_VIEW),
        duration: t(0.17),
        ease: 'power2.inOut',
        onUpdate: () => this.applyView(),
      },
      t(0.62),
    );
    tl.fromTo(
      pick('.region'),
      { opacity: 1 },
      { opacity: 0, duration: t(0.12), ease: 'power1.in' },
      t(0.64),
    );
    tl.to(pick('.mumbai-label'), { autoAlpha: 0, duration: t(0.04) }, t(0.62));

    const arcs = all('.arc');
    const dots = all('.us-dot');
    arcs.forEach((arc, index) => {
      const start = t(0.78) + index * t(0.022);
      tl.fromTo(
        arc,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: t(0.1), ease: 'power1.out' },
        start,
      );
      tl.fromTo(
        dots[index],
        { autoAlpha: 0, scale: 0, svgOrigin: '0 0' },
        { autoAlpha: 1, scale: 1, duration: t(0.03), ease: 'back.out(3)' },
        start + t(0.09),
      );
    });
    tl.fromTo(pick('.us-label'), { autoAlpha: 0 }, { autoAlpha: 1, duration: t(0.04) }, t(0.9));

    // The timeline has just put the view on its opening frame; show it.
    this.applyView();
  }
}
