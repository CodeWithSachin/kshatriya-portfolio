import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ApiRow, ApiTable } from './api-table';
import { CodeBlock } from './code-block';
import { DocsShell } from './docs-shell';
import { packageByRoute } from './packages';
import { SetupSection } from './setup-section';
import { QrPlayground } from './qr-playground';

const IMPORT = `import { Component } from '@angular/core';
import { StyleQrComponent } from '@code_with_sachin/ngx-style-qr';

@Component({
  selector: 'app-share',
  imports: [StyleQrComponent],
  template: \`<ngx-style-qr data="https://sachinsingh.me" />\`,
})
export class Share {}`;

const STYLED = `<ngx-style-qr
  data="https://sachinsingh.me"
  ecLevel="H"
  moduleShape="smooth"
  eyeShape="rounded"
  [size]="320"
  [color]="{
    type: 'linear',
    rotate: 45,
    stops: [{ offset: 0, color: '#c21b2e' }, { offset: 1, color: '#f4771f' }]
  }"
  bgColor="#0a0a0a"
  eyeColor="#c9a24b"
  label="Scan for my portfolio"
/>`;

const LOGO = `// A data URI, not a URL — a cross-origin image taints the export
// canvas and makes download(..., 'png') reject with a SecurityError.
protected readonly logo = {
  src: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0i…',
  size: 0.22,      // fraction of the symbol, clamped to 0.05–0.35
  padding: 1,      // extra modules cleared around it
  bgColor: '#fff', // optional plate behind the image
  bgRadius: 2,
};`;

const DOWNLOAD = `@Component({
  template: \`
    <ngx-style-qr #code data="https://sachinsingh.me" [size]="512" />
    <button (click)="code.download('portfolio', 'png')">PNG</button>
    <button (click)="code.download('portfolio', 'svg')">SVG</button>
  \`,
})
export class Share {}

// Or from TypeScript:
readonly code = viewChild.required(StyleQrComponent);
save() { void this.code().download('portfolio', 'png'); }`;

const HEADLESS = `import { encodeQr, buildSvgModel } from '@code_with_sachin/ngx-style-qr';

const qr = encodeQr('https://sachinsingh.me', 'H');
qr.version;         // 3
qr.size;            // 29  (modules per side)
qr.modules[0][0];   // true — top-left finder pattern

// …then paint it however you like: canvas, terminal, PDF, print pipeline.
for (const row of qr.modules) {
  console.log(row.map((dark) => (dark ? '██' : '  ')).join(''));
}`;

const INPUT_ROWS: ApiRow[] = [
  {
    name: 'data',
    type: 'string',
    notes: 'Required. Numeric, alphanumeric and UTF-8 byte modes are picked automatically.',
  },
  {
    name: 'size',
    type: 'number',
    default: '256',
    notes:
      'Rendered width/height in CSS pixels. The SVG scales losslessly, so this is presentation only.',
  },
  {
    name: 'ecLevel',
    type: "'L' | 'M' | 'Q' | 'H'",
    default: "'M'",
    notes: 'Error correction: ~7% / 15% / 25% / 30% recoverable. Use H whenever a logo is set.',
  },
  {
    name: 'margin',
    type: 'number',
    default: '4',
    notes: 'Quiet zone in modules. The spec requires 4; lower hurts scan rates.',
  },
  {
    name: 'moduleShape',
    type: "'square' | 'dots' | 'rounded' | 'smooth'",
    default: "'square'",
    notes: 'smooth is neighbour-aware — runs of modules merge into continuous blobs.',
  },
  {
    name: 'eyeShape',
    type: "'square' | 'rounded' | 'circle' | 'leaf'",
    default: "'square'",
    notes: 'Applied to all three finder patterns.',
  },
  {
    name: 'color',
    type: 'string | QrGradient',
    default: "'#000000'",
    notes: 'Body modules. Any CSS colour, or a linear/radial gradient.',
  },
  {
    name: 'bgColor',
    type: "string | QrGradient | 'transparent'",
    default: "'transparent'",
    notes: 'Full-canvas background, quiet zone included.',
  },
  {
    name: 'eyeColor',
    type: 'string | QrGradient | null',
    default: 'null',
    notes: 'Finder rings. Falls back to color.',
  },
  {
    name: 'eyeInnerColor',
    type: 'string | QrGradient | null',
    default: 'null',
    notes: 'Finder centres. Falls back to eyeColor, then color.',
  },
  {
    name: 'logo',
    type: 'QrLogo | null',
    default: 'null',
    notes: 'Centre image with automatic module erasure. Use a data URI.',
  },
  {
    name: 'label',
    type: 'string',
    default: "''",
    notes: 'Accessible name emitted as <title>. Falls back to data.',
  },
];

const API_ROWS: ApiRow[] = [
  {
    name: 'download(filename?, format?)',
    type: "(string, 'svg' | 'png') => Promise<void>",
    default: "('qr-code', 'png')",
    notes: 'Saves the rendered code. No-op during SSR. PNG rasterises at 2× size.',
  },
  {
    name: 'encodeQr(data, ecLevel?)',
    type: '(string, QrEcLevel) => QrCode',
    default: "('M')",
    notes: 'Standalone encoder. Throws if the payload exceeds version 40 at that level.',
  },
  {
    name: 'buildSvgModel(qr, options)',
    type: '(QrCode, StyleQrOptions) => QrSvgModel',
    notes: 'Pure renderer — path data, gradient defs and logo box. No DOM.',
  },
];

/** Demo + integration docs for @code_with_sachin/ngx-style-qr. */
@Component({
  selector: 'app-qr-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, QrPlayground, CodeBlock, ApiTable, SetupSection],
  template: `
    <app-docs-shell [pkg]="pkg">
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">Why</h2>
        <p class="max-w-2xl font-body text-ivory/70">
          Most QR libraries draw to a canvas in the browser, which means an empty box during
          server-side rendering and a pop when hydration catches up. This one encodes and draws in
          pure functions, so the symbol is already in the server-rendered HTML. The QR encoder —
          Reed–Solomon, masking, all 40 versions — is written into the package, so there is nothing
          to install alongside it.
        </p>
        <ul class="flex max-w-2xl list-disc flex-col gap-2 pl-5 font-body text-ivory/60">
          <li>Zero runtime dependencies; Angular is the only peer.</li>
          <li>SVG output — crisp at any size, themeable, printable.</li>
          <li>
            Every shape combination is rasterised and read back by a real decoder in CI, at three
            resolutions, so styling never quietly breaks scannability.
          </li>
        </ul>
      </section>

      <app-setup-section [pkg]="pkg" [symbols]="['StyleQrComponent']" />

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Quick start</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Standalone component — import it where you use it. No module, no provider.
        </p>
        <app-code-block [code]="importSample" title="share.component.ts" />
      </section>

      <section class="scroll-mt-24 flex flex-col gap-4" id="playground">
        <h2 class="font-display text-3xl">Playground</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Every input below maps one-to-one to a template binding. Scan the result with your phone
          as you change things — that is the only test that counts.
        </p>
        <app-qr-playground />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Inputs</h2>
        <app-api-table [rows]="inputRows" caption="&lt;NGX-STYLE-QR&gt;" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Styling</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Colours accept a CSS colour string or a gradient object. Gradient ids are derived from the
          gradient's own content rather than a counter, so the server and client renders agree and
          <code class="text-kesariya-300">url(#…)</code> survives hydration.
        </p>
        <app-code-block lang="html" [code]="styledSample" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Centre logo</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          The modules under the logo are erased, not covered — that comes straight out of the
          error-correction budget, so pair a logo with
          <code class="text-kesariya-300">ecLevel="H"</code>. The component warns in dev mode if you
          don't.
        </p>
        <app-code-block [code]="logoSample" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Download</h2>
        <app-code-block [code]="downloadSample" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Without the component</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          The encoder and renderer are exported on their own, for painting a matrix into a canvas, a
          terminal, or a print pipeline.
        </p>
        <app-code-block [code]="headlessSample" />
        <app-api-table [rows]="apiRows" caption="METHODS &amp; FUNCTIONS" />
      </section>

      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">Notes</h2>
        <div class="grid gap-4 md:grid-cols-2">
          @for (note of notes; track note.title) {
            <div class="rounded-xl border border-ivory/10 p-5">
              <h3 class="mb-2 font-body text-sm font-semibold text-ivory">{{ note.title }}</h3>
              <p class="font-body text-sm text-ivory/60">{{ note.body }}</p>
            </div>
          }
        </div>
      </section>
    </app-docs-shell>
  `,
  styles: ':where(:host){display:block}',
})
export class QrDocs {
  protected readonly pkg = packageByRoute('qr');
  protected readonly importSample = IMPORT;
  protected readonly styledSample = STYLED;
  protected readonly logoSample = LOGO;
  protected readonly downloadSample = DOWNLOAD;
  protected readonly headlessSample = HEADLESS;
  protected readonly inputRows = INPUT_ROWS;
  protected readonly apiRows = API_ROWS;

  protected readonly notes = [
    {
      title: 'Capacity',
      body: 'encodeQr throws — with the byte count and the limit — if the payload cannot fit version 40: roughly 2953 bytes at level L, 1273 at level H. Kanji mode is not implemented.',
    },
    {
      title: 'Accessibility',
      body: 'The SVG always carries role="img" and a <title>. Set label when the payload is a URL a screen-reader user would not want read out character by character.',
    },
    {
      title: 'PNG export',
      body: 'Rasterised through an offscreen canvas at 2× size. A cross-origin logo taints that canvas, so keep logo.src a data URI. A transparent bgColor stays transparent in the PNG.',
    },
    {
      title: 'Dots geometry',
      body: 'The dots shape draws circles slightly larger than one module. Tangent circles cover only π/4 of a cell, which drops the local dark ratio far enough that adaptive binarisers start misreading whole blocks.',
    },
  ];
}
