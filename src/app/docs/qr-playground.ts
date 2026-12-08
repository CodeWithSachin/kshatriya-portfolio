import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  type WritableSignal,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  StyleQrComponent,
  type QrEcLevel,
  type QrEyeShape,
  type QrModuleShape,
  type QrPaint,
} from '@code_with_sachin/ngx-style-qr';

import { AnalyticsService } from '../core/analytics/analytics.service';

/** Default mark — base64 so it survives being nested in a serialised SVG. */
const LOGO = `data:image/svg+xml;base64,${btoa(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    '<circle cx="32" cy="32" r="31" fill="#c21b2e"/>' +
    '<path d="M32 11 L38 29 L56 32 L38 35 L32 53 L26 35 L8 32 L26 29 Z" fill="#f7f2e7"/></svg>',
)}`;

type PaintMode = 'none' | 'solid' | 'linear' | 'radial';

/** One paint slot's controls — solid colour, or a two-stop gradient. */
interface PaintCtl {
  mode: WritableSignal<PaintMode>;
  a: WritableSignal<string>;
  b: WritableSignal<string>;
  rotate: WritableSignal<number>;
}

function paintCtl(mode: PaintMode, a: string, b: string, rotate = 45): PaintCtl {
  return { mode: signal(mode), a: signal(a), b: signal(b), rotate: signal(rotate) };
}

function toPaint(c: PaintCtl): QrPaint | null {
  const stops = [
    { offset: 0, color: c.a() },
    { offset: 1, color: c.b() },
  ];
  switch (c.mode()) {
    case 'none':
      return null;
    case 'solid':
      return c.a();
    case 'linear':
      return { type: 'linear', rotate: c.rotate(), stops };
    default:
      return { type: 'radial', stops };
  }
}

/** Live playground for `<ngx-style-qr>` — every input of the component wired to a control. */
@Component({
  selector: 'app-qr-playground',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StyleQrComponent],
  template: `
    <div class="rounded-2xl border border-ivory/10 p-4 sm:p-6 md:p-8">
      <div class="flex flex-col gap-10">
        <div class="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-start">
          <!-- Preview -->
          <div #previewColumn class="flex min-w-0 flex-col items-center gap-5 lg:sticky lg:top-24">
            <!--
              The component always renders at the requested export size; the box
              below only scales it down for display. That keeps download() honest —
              it serialises whatever width/height the SVG actually carries.
            -->
            <div
              class="overflow-hidden rounded-2xl ring-1 ring-ivory/10"
              [class.checker]="bgColor() === 'transparent'"
              [style.width.px]="previewPx()"
              [style.height.px]="previewPx()"
            >
              <div
                class="origin-top-left"
                [style.scale]="previewScale()"
                [style.width.px]="size()"
                [style.height.px]="size()"
              >
                <ngx-style-qr
                  [data]="data()"
                  [size]="size()"
                  [ecLevel]="ecLevel()"
                  [margin]="margin()"
                  [moduleShape]="moduleShape()"
                  [eyeShape]="eyeShape()"
                  [color]="color()"
                  [bgColor]="bgColor()"
                  [eyeColor]="eyeColor()"
                  [eyeInnerColor]="eyeInnerColor()"
                  [logo]="logo()"
                  [label]="label()"
                />
              </div>
            </div>

            @if (size() > previewMax()) {
              <p class="text-center font-body text-xs text-ivory/40">
                Preview scaled to {{ previewMax() }}px — downloads use the full {{ size() }}px.
              </p>
            }

            <div class="flex flex-wrap justify-center gap-3">
              <button type="button" [class]="btnPrimary" (click)="download('png')">
                Download PNG
              </button>
              <button type="button" [class]="btnGhost" (click)="download('svg')">SVG</button>
            </div>
            <label class="flex items-center gap-2">
              <span class="text-[10px] tracking-[0.3em] text-ivory/40">FILE</span>
              <input
                type="text"
                [value]="filename()"
                (input)="filename.set(text($event))"
                [class]="field + ' w-40 py-2'"
              />
            </label>
          </div>

          <!-- Controls -->
          <div class="flex flex-col gap-8">
            <section class="flex flex-col gap-4">
              <label class="flex flex-col gap-2">
                <span [class]="legend">PAYLOAD</span>
                <textarea
                  rows="2"
                  [value]="data()"
                  (input)="data.set(text($event))"
                  [class]="field + ' resize-y'"
                ></textarea>
              </label>

              <label class="flex flex-col gap-2">
                <span [class]="legend">ACCESSIBLE LABEL — falls back to the payload</span>
                <input
                  type="text"
                  [value]="label()"
                  (input)="label.set(text($event))"
                  [class]="field"
                />
              </label>

              <div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <label class="flex flex-col gap-2">
                  <span [class]="legend">EXPORT SIZE (PX)</span>
                  <input
                    type="number"
                    min="16"
                    step="8"
                    [value]="size()"
                    (input)="setSize(num($event))"
                    [class]="field"
                  />
                </label>
                <label class="flex flex-col gap-2">
                  <span [class]="legend">QUIET ZONE</span>
                  <input
                    type="number"
                    min="0"
                    max="16"
                    [value]="margin()"
                    (input)="margin.set(clamp(num($event), 0, 16))"
                    [class]="field"
                  />
                </label>
              </div>

              @if (pngTooLarge()) {
                <p class="font-body text-xs text-kesariya-300">
                  ⚠ PNG export rasterises at 2× — {{ size() * 2 }}px exceeds what a browser canvas
                  can allocate, so PNG will fail above {{ pngLimit }}px. SVG still works at any
                  size.
                </p>
              }
            </section>

            @for (group of groups; track group.label) {
              <section class="flex flex-col gap-2">
                <span [class]="legend">{{ group.label }}</span>
                <div class="flex flex-wrap gap-2">
                  @for (option of group.options; track option) {
                    <button
                      type="button"
                      (click)="group.set(option)"
                      [class]="chip(group.is(option))"
                    >
                      {{ option }}
                    </button>
                  }
                </div>
              </section>
            }

            <!-- Paints -->
            @for (row of paints; track row.label) {
              <section class="flex flex-col gap-2">
                <span [class]="legend">{{ row.label }}</span>
                <div class="flex flex-wrap items-center gap-2">
                  @for (mode of row.modes; track mode) {
                    <button
                      type="button"
                      (click)="row.ctl.mode.set(mode)"
                      [class]="chip(row.ctl.mode() === mode)"
                    >
                      {{ mode === 'none' ? row.noneLabel : mode }}
                    </button>
                  }
                  @if (row.ctl.mode() !== 'none') {
                    <input
                      type="color"
                      [value]="row.ctl.a()"
                      (input)="row.ctl.a.set(text($event))"
                      [class]="swatch"
                      [attr.aria-label]="row.label + ' first colour'"
                    />
                  }
                  @if (row.ctl.mode() === 'linear' || row.ctl.mode() === 'radial') {
                    <input
                      type="color"
                      [value]="row.ctl.b()"
                      (input)="row.ctl.b.set(text($event))"
                      [class]="swatch"
                      [attr.aria-label]="row.label + ' second colour'"
                    />
                  }
                  @if (row.ctl.mode() === 'linear') {
                    <label class="flex items-center gap-2">
                      <span [class]="legend">ANGLE</span>
                      <input
                        type="number"
                        min="0"
                        max="360"
                        step="15"
                        [value]="row.ctl.rotate()"
                        (input)="row.ctl.rotate.set(num($event))"
                        [class]="field + ' w-24 py-2'"
                      />
                    </label>
                  }
                </div>
              </section>
            }

            <!-- Logo -->
            <section class="flex flex-col gap-4 rounded-xl border border-ivory/10 p-5">
              <label class="flex items-center gap-3">
                <input
                  type="checkbox"
                  [checked]="logoOn()"
                  (change)="logoOn.set(checked($event))"
                  class="accent-sindoor-500"
                />
                <span class="font-body text-sm text-ivory/80">Centre image</span>
                @if (logoOn() && ecLevel() !== 'H') {
                  <span class="font-body text-xs text-kesariya-300">
                    ⚠ an image destroys modules — switch to level H
                  </span>
                }
              </label>

              @if (logoOn()) {
                <div class="flex flex-wrap items-center gap-4">
                  <img
                    [src]="logoSrc()"
                    alt=""
                    class="size-12 rounded-lg bg-ivory/5 object-contain"
                  />
                  <label [class]="btnGhost + ' cursor-pointer'">
                    Choose image…
                    <input
                      type="file"
                      accept="image/*"
                      class="sr-only"
                      aria-label="Choose centre image"
                      (change)="pickImage($event)"
                    />
                  </label>
                  @if (logoSrc() !== defaultLogo) {
                    <button type="button" [class]="btnGhost" (click)="logoSrc.set(defaultLogo)">
                      Reset
                    </button>
                  }
                </div>
                <p class="font-body text-xs text-ivory/40">
                  Read as a data URI, so PNG export keeps working.
                </p>

                <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <label class="flex flex-col gap-2">
                    <span [class]="legend">SIZE (%)</span>
                    <input
                      type="number"
                      min="5"
                      max="35"
                      [value]="logoSize()"
                      (input)="logoSize.set(clamp(num($event), 5, 35))"
                      [class]="field"
                    />
                  </label>
                  <label class="flex flex-col gap-2">
                    <span [class]="legend">PADDING</span>
                    <input
                      type="number"
                      min="0"
                      max="6"
                      [value]="logoPad()"
                      (input)="logoPad.set(clamp(num($event), 0, 6))"
                      [class]="field"
                    />
                  </label>
                  <label class="flex flex-col gap-2">
                    <span [class]="legend">PLATE RADIUS</span>
                    <input
                      type="number"
                      min="0"
                      max="8"
                      [value]="logoRadius()"
                      (input)="logoRadius.set(clamp(num($event), 0, 8))"
                      [class]="field"
                    />
                  </label>
                  <label class="flex flex-col gap-2">
                    <span [class]="legend">PLATE</span>
                    <div class="flex items-center gap-2">
                      <input
                        type="checkbox"
                        [checked]="logoPlate()"
                        (change)="logoPlate.set(checked($event))"
                        class="accent-sindoor-500"
                      />
                      @if (logoPlate()) {
                        <input
                          type="color"
                          [value]="logoPlateColor()"
                          (input)="logoPlateColor.set(text($event))"
                          [class]="swatch"
                          aria-label="Plate colour"
                        />
                      }
                    </div>
                  </label>
                </div>
              }
            </section>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    :where(:host) {
      display: block;
    }
    /* Reveals a transparent background in the preview. */
    .checker {
      background-image:
        linear-gradient(45deg, #1d1d1d 25%, transparent 25%),
        linear-gradient(-45deg, #1d1d1d 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #1d1d1d 75%),
        linear-gradient(-45deg, transparent 75%, #1d1d1d 75%);
      background-size: 16px 16px;
      background-position:
        0 0,
        0 8px,
        8px -8px,
        -8px 0;
    }
  `,
})
export class QrPlayground {
  private readonly analytics = inject(AnalyticsService);

  protected download(format: 'png' | 'svg'): void {
    this.analytics.playground('download', format);
    void this.qr().download(this.filename(), format);
  }
  protected readonly defaultLogo = LOGO;

  // Tailwind class bundles, hoisted so the template stays readable.
  protected readonly legend = 'text-[10px] tracking-[0.3em] text-ivory/40';
  protected readonly field =
    'rounded-lg border border-ivory/15 bg-ink-soft px-4 py-3 font-body text-sm text-ivory outline-none focus:border-sindoor-500';
  protected readonly swatch =
    'size-9 cursor-pointer rounded-lg border border-ivory/15 bg-transparent p-1';
  protected readonly btnPrimary =
    'rounded-full bg-sindoor-500 px-6 py-3 font-body text-sm font-semibold text-ivory transition-transform hover:scale-[1.03]';
  protected readonly btnGhost =
    'rounded-full border border-ivory/20 px-6 py-3 font-body text-sm text-ivory/80 transition-transform hover:scale-[1.03]';

  protected readonly data = signal('https://sachinsingh.me');
  protected readonly label = signal('');
  protected readonly filename = signal('qr-code');
  /** Export size. Whatever is typed here is what the SVG and PNG are written at. */
  protected readonly size = signal(320);
  protected readonly margin = signal(4);
  protected readonly ecLevel = signal<QrEcLevel>('H');
  protected readonly moduleShape = signal<QrModuleShape>('smooth');
  protected readonly eyeShape = signal<QrEyeShape>('rounded');

  private readonly fg = paintCtl('solid', '#0a0a0a', '#f4771f');
  private readonly bg = paintCtl('solid', '#f7f2e7', '#0a0a0a');
  private readonly eye = paintCtl('none', '#c21b2e', '#f4771f');
  private readonly eyeInner = paintCtl('none', '#c9a24b', '#c21b2e');

  protected readonly color = computed(() => toPaint(this.fg) ?? '#000000');
  protected readonly bgColor = computed(() => toPaint(this.bg) ?? 'transparent');
  protected readonly eyeColor = computed(() => toPaint(this.eye));
  protected readonly eyeInnerColor = computed(() => toPaint(this.eyeInner));

  protected readonly logoOn = signal(true);
  protected readonly logoSrc = signal(LOGO);
  protected readonly logoSize = signal(22);
  protected readonly logoPad = signal(1);
  protected readonly logoPlate = signal(true);
  protected readonly logoPlateColor = signal('#f7f2e7');
  protected readonly logoRadius = signal(2);

  protected readonly logo = computed(() =>
    this.logoOn()
      ? {
          src: this.logoSrc(),
          size: this.logoSize() / 100,
          padding: this.logoPad(),
          bgColor: this.logoPlate() ? this.logoPlateColor() : undefined,
          bgRadius: this.logoRadius(),
        }
      : null,
  );

  protected readonly qr = viewChild.required(StyleQrComponent);

  /** Uniformly typed so one template block drives all three segmented pickers. */
  protected readonly groups: {
    label: string;
    options: string[];
    set: (v: string) => void;
    is: (v: string) => boolean;
  }[] = [
    {
      label: 'MODULE SHAPE',
      options: ['square', 'dots', 'rounded', 'smooth'],
      set: (v) => this.moduleShape.set(v as QrModuleShape),
      is: (v) => this.moduleShape() === v,
    },
    {
      label: 'EYE SHAPE',
      options: ['square', 'rounded', 'circle', 'leaf'],
      set: (v) => this.eyeShape.set(v as QrEyeShape),
      is: (v) => this.eyeShape() === v,
    },
    {
      label: 'ERROR CORRECTION',
      options: ['L', 'M', 'Q', 'H'],
      set: (v) => this.ecLevel.set(v as QrEcLevel),
      is: (v) => this.ecLevel() === v,
    },
  ];

  /** The modules must be painted; the other three slots may opt out. */
  protected readonly paints: {
    label: string;
    ctl: PaintCtl;
    modes: PaintMode[];
    noneLabel: string;
  }[] = [
    {
      label: 'MODULE PAINT',
      ctl: this.fg,
      modes: ['solid', 'linear', 'radial'],
      noneLabel: '',
    },
    {
      label: 'BACKGROUND',
      ctl: this.bg,
      modes: ['none', 'solid', 'linear', 'radial'],
      noneLabel: 'transparent',
    },
    {
      label: 'EYE RING',
      ctl: this.eye,
      modes: ['none', 'solid', 'linear', 'radial'],
      noneLabel: 'inherit',
    },
    {
      label: 'EYE CENTRE',
      ctl: this.eyeInner,
      modes: ['none', 'solid', 'linear', 'radial'],
      noneLabel: 'inherit',
    },
  ];

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Keep the preview inside its column, whatever the screen width.
    afterNextRender(() => {
      const column = this.previewColumn().nativeElement;
      // The column's parent sets the width; the column itself would report the
      // preview's own size and never shrink.
      const frame = column.parentElement ?? column;
      const observer = new ResizeObserver(() => {
        const lg = getComputedStyle(frame).gridTemplateColumns.split(' ').length > 1;
        this.available.set(lg ? Infinity : frame.clientWidth);
      });
      observer.observe(frame);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private readonly previewColumn = viewChild.required<ElementRef<HTMLElement>>('previewColumn');
  /** Width the preview has to work with; a phone gives it far less than 360px. */
  private readonly available = signal(Infinity);

  /** How wide the preview box may get, however large the export is. */
  protected readonly previewMax = computed(() => Math.floor(Math.min(360, this.available())));
  protected readonly previewPx = computed(() => Math.min(this.previewMax(), this.size()));
  protected readonly previewScale = computed(() => this.previewPx() / this.size());

  // Chrome caps a canvas at ~268 megapixels; download('png') rasterises at 2×, so
  // anything past this produces a blank image rather than a file.
  protected readonly pngLimit = 8192;
  protected readonly pngTooLarge = computed(() => this.size() > this.pngLimit);

  /**
   * Any size is accepted — no upper bound. A blank or non-numeric field would
   * otherwise divide previewScale by zero, so the floor is one module-ish pixel.
   */
  protected setSize(value: number): void {
    this.size.set(Number.isFinite(value) && value >= 16 ? Math.round(value) : 16);
  }

  protected chip(active: boolean): string {
    return active
      ? 'rounded-full bg-ivory px-4 py-2 font-body text-xs text-ink'
      : 'rounded-full border border-ivory/15 px-4 py-2 font-body text-xs text-ivory/60 hover:border-ivory/40';
  }

  protected clamp(v: number, lo: number, hi: number): number {
    return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;
  }

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected num(event: Event): number {
    return Number((event.target as HTMLInputElement).value);
  }

  protected checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }

  /** Read the picked file as a data URI — the form the library needs for PNG export. */
  protected pickImage(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => this.logoSrc.set(String(reader.result));
    reader.readAsDataURL(file);
  }
}
