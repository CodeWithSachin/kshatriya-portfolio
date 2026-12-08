import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  analyze,
  createGenerator,
  createPrefixedGenerator,
  extractTimestamp,
  fromContent,
  hierarchical,
  validate,
  type UUSIDGenerator,
} from '@code_with_sachin/uusid/browser';

import { ApiRow, ApiTable } from './api-table';
import { AnalyticsService } from '../core/analytics/analytics.service';
import { CodeBlock } from './code-block';
import { DocsShell } from './docs-shell';
import { ExampleCard } from './example-card';
import { packageByRoute } from './packages';

const QUICK = `import { uusid, uusidBatch, validate } from '@code_with_sachin/uusid';

uusid();          // '3fea9660-9402-11f1-b3c1-518494554557'
uusidBatch(3);    // three of them, generated in one pass
validate(id);     // { valid, isValid, version, entropy }`;

const ENTRIES = `// Node — full surface, including WorkerPool and sync crypto.
const { uusid, createWorkerPool } = require('@code_with_sachin/uusid');

// Explicit server entry (same as the default).
import { uusid } from '@code_with_sachin/uusid/server';

// Browser — ESM, backed by Web Crypto. encrypt/decrypt/fromContent are async
// here because crypto.subtle is, and WorkerPool is not exported.
import { uusid } from '@code_with_sachin/uusid/browser';`;

const FORMATS = `import { createGenerator } from '@code_with_sachin/uusid/browser';

const gen = createGenerator({ prefix: 'user', separator: '-' });

gen.generate();            // prefixed, standard layout
gen.base32();              // 'H7VJMYEUAII7DM6CKGCJIVKFK4' — shorter, case-insensitive
gen.urlSafe();             // no separators, safe in a path segment
gen.compact();             // separators stripped
gen.withSeparator('_');    // same ID, different joint (Node entry)`;

const SORTABLE = `// Sorted batches come out in generation order, so they index well
// as primary keys — no extra created_at column just to sort by.
const ids = gen.generateSortedBatch(1000);

extractTimestamp(ids[0]);                 // ms since epoch
isInTimeRange(ids[0], start, end);        // cheap range check, no DB round-trip`;

const HIERARCHY = `import { hierarchical } from '@code_with_sachin/uusid/browser';

const child = hierarchical({ levels: 3 });
// '3feabd7094.0211f1b3c3.518494554557'

gen.parseHierarchy(child);
// { depth, parts, parent, root, leaf }`;

const CONTENT = `// Deterministic: the same content always yields the same ID.
// Useful for dedupe keys and content-addressed caches.
const a = await fromContent('invoice-2026-08-001');
const b = await fromContent('invoice-2026-08-001');
a === b; // true

// Async in the browser (crypto.subtle.digest); sync on the Node entry.`;

const ENCRYPTED = `import { createEncryptedGenerator } from '@code_with_sachin/uusid/browser';

const gen = createEncryptedGenerator({ secretKey: process.env.ID_SECRET! });

const id = await gen.generate();        // AES-GCM encrypted, async in browser
const plain = await gen.decrypt(id);`;

const CORE_ROWS: ApiRow[] = [
  { name: 'uusid()', type: '() => string', notes: 'One ID from the default generator.' },
  { name: 'uusidBatch(count)', type: '(number) => string[]', notes: 'Many in one pass.' },
  {
    name: 'base32() / urlSafe() / compact()',
    type: '() => string',
    notes: 'Alternate encodings of the same ID space.',
  },
  {
    name: 'hierarchical(options?)',
    type: '(HierarchicalOptions) => string',
    notes: 'Dotted parent→child ID. `levels`, `separator`, `parent`.',
  },
  {
    name: 'fromContent(content, options?)',
    type: '(string, ContentOptions) => Promise<string>',
    notes: 'Deterministic, content-derived. Async in the browser entry.',
  },
  {
    name: 'validate(id, options?)',
    type: '(string, ValidationOptions) => ValidationResult',
    notes: 'Returns valid, version and an entropy measure.',
  },
  {
    name: 'extractTimestamp(id)',
    type: '(string) => number',
    notes: 'Milliseconds since epoch, read straight out of the ID.',
  },
  {
    name: 'isInTimeRange(id, start, end)',
    type: '(string, Date|string, Date|string) => boolean',
    notes: 'Range check without parsing a date column.',
  },
  {
    name: 'analyze(ids)',
    type: '(string[]) => AnalysisResult',
    notes: 'Totals, duplicates, time range and format breakdown.',
  },
  {
    name: 'getMetrics() / healthCheck()',
    type: '() => Metrics | Promise<HealthCheck>',
    notes: 'Throughput counters and a self-check.',
  },
];

const GEN_ROWS: ApiRow[] = [
  {
    name: 'createGenerator(options?)',
    type: '(UUSIDGeneratorOptions) => UUSIDGenerator',
    notes: 'nodeId, clockSeq, prefix, separator, validAfter, validBefore, secretKey.',
  },
  {
    name: 'createPrefixedGenerator(prefix, options?)',
    type: '(string, options) => PrefixedGenerator',
    notes: 'Every ID carries the prefix — user_, order_, and so on.',
  },
  {
    name: 'createEncryptedGenerator({ secretKey })',
    type: '(options) => EncryptedGenerator',
    notes: 'generate() returns an encrypted ID. Async in the browser.',
  },
  {
    name: 'createWorkerPool(options?)',
    type: '(WorkerPoolOptions) => WorkerPool',
    notes: 'Node only. Spreads high-volume generation across workers.',
  },
  {
    name: 'generateSortedBatch(count)',
    type: '(number) => string[]',
    notes: 'Batch that sorts naturally by creation time.',
  },
  {
    name: 'parseHierarchy(id, options?)',
    type: '(string) => HierarchyInfo',
    notes: 'depth, parts, parent, root, leaf.',
  },
];

type Format = 'generate' | 'base32' | 'urlSafe' | 'compact';

/** Demo + integration docs for @code_with_sachin/uusid. */
@Component({
  selector: 'app-uusid-docs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, CodeBlock, ApiTable, ExampleCard],
  template: `
    <app-docs-shell [pkg]="pkg">
      <section class="flex flex-col gap-4">
        <h2 class="font-display text-3xl">Why</h2>
        <p class="max-w-2xl font-body text-ivory/70">
          A UUID tells you nothing except that it is unique. UUSID keeps the uniqueness and adds the
          things you end up bolting on anyway: the creation time is inside the ID, batches sort
          naturally so they index well as primary keys, and the same generator hands you a short
          base32 form, a URL-safe form, a prefixed form, an encrypted form, or a deterministic one
          derived from content.
        </p>
        <ul class="flex max-w-2xl list-disc flex-col gap-2 pl-5 font-body text-ivory/60">
          <li>Zero dependencies, ISC, TypeScript types included.</li>
          <li>
            Separate Node and browser builds — the browser one is backed by Web Crypto, so it works
            in a service worker or an edge runtime without a polyfill.
          </li>
          <li>Timestamps, validation and analysis without a database round-trip.</li>
        </ul>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Quick start</h2>
        <app-code-block [code]="quickSample" />
      </section>

      <!-- Playground -->
      <section class="scroll-mt-24 flex flex-col gap-4" id="playground">
        <h2 class="font-display text-3xl">Playground</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Running the real package in your browser, from the
          <code class="text-kesariya-300">/browser</code> entry.
        </p>

        <div class="flex flex-col gap-6 rounded-2xl border border-ivory/10 p-6 md:p-8">
          <div class="grid gap-4 sm:grid-cols-3">
            <label class="flex flex-col gap-2">
              <span [class]="legend">PREFIX</span>
              <input
                type="text"
                placeholder="none"
                [value]="prefix()"
                (input)="prefix.set(text($event))"
                [class]="field"
              />
            </label>
            <label class="flex flex-col gap-2">
              <span [class]="legend">SEPARATOR</span>
              <input
                type="text"
                maxlength="1"
                [value]="separator()"
                (input)="separator.set(text($event) || '-')"
                [class]="field"
              />
            </label>
            <label class="flex flex-col gap-2">
              <span [class]="legend">BATCH SIZE</span>
              <input
                type="number"
                min="1"
                max="500"
                [value]="batchSize()"
                (input)="batchSize.set(clamp(num($event), 1, 500))"
                [class]="field"
              />
            </label>
          </div>

          <div class="flex flex-col gap-2">
            <span [class]="legend">FORMAT</span>
            <div class="flex flex-wrap gap-2">
              @for (f of formats; track f) {
                <button type="button" (click)="setFormat(f)" [class]="chip(format() === f)">
                  {{ f }}
                </button>
              }
            </div>
          </div>

          <div class="flex flex-wrap gap-3">
            <button type="button" [class]="btnPrimary" (click)="generateOne()">Generate</button>
            <button type="button" [class]="btnGhost" (click)="generateBatch()">
              Batch of {{ batchSize() }}
            </button>
            <button type="button" [class]="btnGhost" (click)="generateSorted()">
              Sorted batch
            </button>
          </div>

          <output
            class="block break-all rounded-xl bg-black/40 px-5 py-4 font-mono text-sm text-kesariya-300"
          >
            {{ current() || '—' }}
          </output>

          @if (decoded(); as d) {
            <dl class="grid gap-x-6 gap-y-2 font-body text-sm sm:grid-cols-[auto_1fr]">
              <dt class="text-ivory/40">valid</dt>
              <dd [class]="d.valid ? 'text-kesariya-300' : 'text-sindoor-300'">{{ d.valid }}</dd>
              <dt class="text-ivory/40">version</dt>
              <dd class="text-ivory/70">{{ d.version }}</dd>
              <dt class="text-ivory/40">entropy</dt>
              <dd class="text-ivory/70">{{ d.entropy }}</dd>
              <dt class="text-ivory/40">created</dt>
              <dd class="text-ivory/70">{{ d.created }}</dd>
            </dl>
          }

          @if (prefix().trim()) {
            <p class="font-body text-xs text-kesariya-300">
              ⚠ Heads up: in v3.1.0 <code>validate()</code> and <code>analyze()</code> report
              prefixed IDs as <code>Invalid format</code> — the <code>allowPrefix</code> option does
              not currently change that. The IDs themselves are fine; only the validators are strict
              about the prefix.
            </p>
          }

          @if (batch().length) {
            <div class="flex flex-col gap-2">
              <span [class]="legend"> BATCH · {{ batch().length }} IDS · {{ batchStats() }} </span>
              <div
                class="max-h-56 overflow-y-auto rounded-xl bg-black/40 px-5 py-4 font-mono text-xs leading-relaxed text-ivory/70"
              >
                @for (id of batch(); track id) {
                  <div class="break-all">{{ id }}</div>
                }
              </div>
            </div>
          }
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">Entry points</h2>
        <p class="max-w-2xl font-body text-ivory/60">
          Three of them. The browser build swaps Node's crypto for Web Crypto, which makes a few
          methods async — that is the only API difference worth remembering.
        </p>
        <app-code-block [code]="entriesSample" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-display text-3xl">API</h2>
        <app-api-table [rows]="coreRows" caption="TOP-LEVEL FUNCTIONS" />
        <app-api-table [rows]="genRows" caption="GENERATORS" />
      </section>

      <!-- Recipes -->
      <section class="flex flex-col gap-6">
        <div class="flex flex-col gap-3">
          <h2 class="font-display text-3xl">Recipes</h2>
          <p class="max-w-2xl font-body text-ivory/60">
            Each one is live — the output below the code is generated on this page.
          </p>
        </div>

        <app-example
          title="Formats from one generator"
          tag="ENCODINGS"
          note="Same ID space, four presentations. base32 is the one to reach for in a URL a human might type; compact suits opaque keys."
          [code]="formatsSample"
          lang="ts"
        >
          <dl class="grid gap-x-6 gap-y-2 font-mono text-xs sm:grid-cols-[7rem_1fr]">
            @for (row of formatSamples(); track row.label) {
              <dt class="text-ivory/40">{{ row.label }}</dt>
              <dd class="break-all text-kesariya-300">{{ row.value }}</dd>
            }
          </dl>
        </app-example>

        <app-example
          title="Sortable by creation time"
          tag="ORDERING"
          note="A sorted batch comes out in generation order, so it indexes well as a primary key — and the timestamp is readable straight back out of the ID."
          [code]="sortableSample"
          lang="ts"
        >
          <div class="flex flex-col gap-3">
            <p class="font-body text-sm text-ivory/60">
              {{ sortedProof() }}
            </p>
            <div class="rounded-xl bg-black/40 px-5 py-4 font-mono text-xs text-ivory/70">
              @for (row of sortedSample(); track row.id) {
                <div class="break-all">
                  {{ row.id }} <span class="text-ivory/35">· {{ row.at }}</span>
                </div>
              }
            </div>
          </div>
        </app-example>

        <app-example
          title="Hierarchical IDs"
          tag="PARENT → CHILD"
          note="A dotted ID that carries its own ancestry. parseHierarchy reads depth, parts, root and leaf back out — handy for tenant → org → record trees."
          [code]="hierarchySample"
          lang="ts"
        >
          <div class="flex flex-col gap-3">
            <p class="break-all font-mono text-sm text-kesariya-300">{{ hierarchyId() }}</p>
            <p class="font-body text-sm text-ivory/55 [overflow-wrap:anywhere]">
              {{ hierarchyInfo() }}
            </p>
          </div>
        </app-example>

        <app-example
          title="Deterministic from content"
          tag="CONTENT-ADDRESSED"
          note="The same input always produces the same ID. Use it as a dedupe key or a cache address — no lookup table required."
          [code]="contentSample"
          lang="ts"
        >
          <div class="flex flex-col gap-3">
            <label class="flex flex-col gap-2">
              <span [class]="legend">CONTENT</span>
              <input
                type="text"
                [value]="content()"
                (input)="setContent(text($event))"
                [class]="field"
              />
            </label>
            <p class="break-all font-mono text-sm text-kesariya-300">{{ contentId() || '—' }}</p>
            <p class="font-body text-xs text-ivory/40">{{ contentProof() }}</p>
          </div>
        </app-example>

        <app-example
          title="Encrypted IDs"
          tag="AES-GCM"
          note="An encrypted generator hands out ciphertext instead of a raw ID, so an identifier leaking from a URL tells an attacker nothing about ordering or volume."
          [code]="encryptedSample"
          lang="ts"
        />
      </section>
    </app-docs-shell>
  `,
  styles: ':where(:host){display:block}',
})
export class UusidDocs {
  protected readonly pkg = packageByRoute('uusid');

  protected readonly quickSample = QUICK;
  protected readonly entriesSample = ENTRIES;
  protected readonly formatsSample = FORMATS;
  protected readonly sortableSample = SORTABLE;
  protected readonly hierarchySample = HIERARCHY;
  protected readonly contentSample = CONTENT;
  protected readonly encryptedSample = ENCRYPTED;
  protected readonly coreRows = CORE_ROWS;
  protected readonly genRows = GEN_ROWS;

  protected readonly legend = 'text-[10px] tracking-[0.3em] text-ivory/40';
  protected readonly field =
    'rounded-lg border border-ivory/15 bg-ink-soft px-4 py-3 font-body text-sm text-ivory outline-none focus:border-sindoor-500';
  protected readonly btnPrimary =
    'rounded-full bg-sindoor-500 px-6 py-3 font-body text-sm font-semibold text-ivory transition-transform hover:scale-[1.03]';
  protected readonly btnGhost =
    'rounded-full border border-ivory/20 px-6 py-3 font-body text-sm text-ivory/80 transition-transform hover:scale-[1.03]';

  protected readonly formats: Format[] = ['generate', 'base32', 'urlSafe', 'compact'];
  protected readonly format = signal<Format>('generate');
  protected readonly prefix = signal('');
  protected readonly separator = signal('-');
  protected readonly batchSize = signal(8);

  protected readonly current = signal('');
  protected readonly batch = signal<string[]>([]);
  protected readonly batchStats = signal('');
  protected readonly formatSamples = signal<{ label: string; value: string }[]>([]);
  protected readonly sortedSample = signal<{ id: string; at: string }[]>([]);
  protected readonly sortedProof = signal('');
  protected readonly hierarchyId = signal('');
  protected readonly hierarchyInfo = signal('');
  protected readonly content = signal('invoice-2026-08-001');
  protected readonly contentId = signal('');
  protected readonly contentProof = signal('');

  /**
   * Everything here is random, so nothing is generated during prerender — the
   * server would emit one ID and the client another. Populate after hydration.
   */
  constructor() {
    afterNextRender(() => {
      this.generateOne();
      this.refreshFormats();
      this.refreshSorted();
      this.refreshHierarchy();
      void this.refreshContent();
    });
  }

  private generator(): UUSIDGenerator {
    const prefix = this.prefix().trim();
    const options = { separator: this.separator() || '-' };
    return prefix ? createPrefixedGenerator(prefix, options) : createGenerator(options);
  }

  protected readonly decoded = computed(() => {
    const id = this.current();
    if (!id) return null;
    const result = validate(id);
    let created = '—';
    try {
      const ms = extractTimestamp(id);
      created = Number.isFinite(ms) ? new Date(ms).toISOString() : '—';
    } catch {
      /* prefixed or encoded forms may not carry a readable timestamp */
    }
    return {
      valid: result.valid,
      version: result.version ?? '—',
      entropy: result.entropy?.toFixed(3) ?? '—',
      created,
    };
  });

  private readonly analytics = inject(AnalyticsService);

  protected generateOne(): void {
    this.analytics.playground('generate', this.format());
    const gen = this.generator();
    this.current.set(gen[this.format()]());
  }

  protected setFormat(f: Format): void {
    this.format.set(f);
    this.generateOne();
  }

  protected generateBatch(): void {
    this.analytics.playground('generate_batch', this.batchSize());
    const ids = this.generator().generateBatch(this.batchSize());
    this.batch.set(ids);
    this.summarise(ids);
  }

  protected generateSorted(): void {
    this.analytics.playground('generate_sorted', this.batchSize());
    const ids = this.generator().generateSortedBatch(this.batchSize());
    this.batch.set(ids);
    this.summarise(ids);
  }

  private summarise(ids: string[]): void {
    const a = analyze(ids);
    this.batchStats.set(
      `${a.uniqueIds} unique · ${a.duplicates} duplicates · ${a.valid} pass validate()`,
    );
  }

  private refreshFormats(): void {
    const gen = createGenerator({ separator: '-' });
    this.formatSamples.set([
      { label: 'generate', value: gen.generate() },
      { label: 'base32', value: gen.base32() },
      { label: 'urlSafe', value: gen.urlSafe() },
      { label: 'compact', value: gen.compact() },
      { label: 'prefixed', value: createPrefixedGenerator('user').generate() },
    ]);
  }

  private refreshSorted(): void {
    const ids = createGenerator().generateSortedBatch(4);
    this.sortedSample.set(
      ids.map((id) => {
        let at = '—';
        try {
          at = new Date(extractTimestamp(id)).toISOString().slice(11, 23);
        } catch {
          /* ignore */
        }
        return { id, at };
      }),
    );
    const sorted = [...ids].sort();
    this.sortedProof.set(
      sorted.every((id, i) => id === ids[i])
        ? 'Lexicographic sort matches generation order — no created_at column needed to order these.'
        : 'Generated order differs from lexicographic order for this sample.',
    );
  }

  private refreshHierarchy(): void {
    const id = hierarchical({ levels: 3 });
    this.hierarchyId.set(id);
    const info = createGenerator().parseHierarchy(id);
    this.hierarchyInfo.set(
      `depth ${info.depth} · ${info.parts.length} parts · root ${info.root} · leaf ${info.leaf}`,
    );
  }

  protected setContent(value: string): void {
    this.content.set(value);
    void this.refreshContent();
  }

  /** Async in the browser build — crypto.subtle.digest returns a promise. */
  private async refreshContent(): Promise<void> {
    const value = this.content();
    const [a, b] = await Promise.all([fromContent(value), fromContent(value)]);
    this.contentId.set(a);
    this.contentProof.set(
      a === b
        ? 'Called twice with the same content — identical both times.'
        : 'Unexpected: two calls disagreed.',
    );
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
}
