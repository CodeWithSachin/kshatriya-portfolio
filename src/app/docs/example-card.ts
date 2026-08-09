import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { CodeBlock } from './code-block';

/** One self-contained recipe: a live demo, a note, and the markup behind it. */
@Component({
  selector: 'app-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock],
  template: `
    <article class="overflow-hidden rounded-2xl border border-ivory/10">
      <header
        class="flex flex-wrap items-baseline justify-between gap-3 border-b border-ivory/10 px-6 py-4"
      >
        <h3 class="font-body text-sm font-semibold text-ivory">{{ title() }}</h3>
        @if (tag()) {
          <span class="font-body text-[10px] tracking-[0.25em] text-kesariya-300">{{ tag() }}</span>
        }
      </header>

      @if (note()) {
        <p class="px-6 pt-5 font-body text-sm text-ivory/55">{{ note() }}</p>
      }

      <div class="p-6"><ng-content /></div>

      @if (code()) {
        <div class="px-6 pb-6 pt-0">
          <app-code-block [code]="code()" [lang]="lang()" />
        </div>
      }
    </article>
  `,
  styles: ':where(:host){display:block}',
})
export class ExampleCard {
  readonly title = input.required<string>();
  readonly note = input('');
  readonly tag = input('');
  readonly code = input('');
  readonly lang = input('html');
}
