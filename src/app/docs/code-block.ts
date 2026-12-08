import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';

import { AnalyticsService } from '../core/analytics/analytics.service';

/**
 * A copyable code sample.
 *
 * ponytail: no syntax highlighter. A highlighter is ~40 kB of JS and a theme to
 * maintain, for docs whose samples are ten lines of TypeScript. Add one when a
 * sample gets long enough that colour actually aids reading.
 */
@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure
      class="group relative my-4 overflow-hidden rounded-xl border border-ivory/10 bg-black/40"
    >
      <figcaption
        class="flex items-center justify-between border-b border-ivory/10 px-4 py-2 font-body text-[10px] tracking-[0.25em] text-ivory/35"
      >
        <span>{{ lang().toUpperCase() }}{{ title() ? ' · ' + title() : '' }}</span>
        <button
          type="button"
          (click)="copy()"
          class="rounded-full border border-ivory/15 px-3 py-1 text-[10px] tracking-[0.2em] text-ivory/60 transition-colors hover:border-ivory/40 hover:text-ivory"
        >
          {{ copied() ? 'COPIED' : 'COPY' }}
        </button>
      </figcaption>
      <pre
        class="overflow-x-auto px-4 py-4 text-[13px] leading-relaxed text-ivory/85"
      ><code>{{ code() }}</code></pre>
    </figure>
  `,
  styles: `
    :where(:host) {
      display: block;
    }
    pre {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      tab-size: 2;
    }
  `,
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly lang = input('ts');
  readonly title = input('');

  protected readonly copied = signal(false);
  private readonly analytics = inject(AnalyticsService);

  protected async copy(): Promise<void> {
    // navigator.clipboard is absent on insecure origins; failing quietly beats
    // throwing inside a click handler.
    try {
      await navigator.clipboard.writeText(this.code());
      this.copied.set(true);
      this.analytics.track({
        name: 'code_copy',
        params: {
          package: this.analytics.currentPackage(),
          sample: this.title() || this.code().split('\n')[0],
        },
      });
      setTimeout(() => this.copied.set(false), 1600);
    } catch {
      /* no clipboard — the text is selectable anyway */
    }
  }
}
