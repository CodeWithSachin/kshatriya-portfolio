import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { HoverSpringDirective, InViewDirective } from '@code_with_sachin/ngx-motion';
import { TOOL_CATEGORIES, ToolCategory } from '../content/models';
import { chapterNumeral } from '../core/chapters';
import { ContentService } from '../core/content.service';

type Filter = 'All' | ToolCategory;

/**
 * शस्त्र SHASTRA — the armoury. The tools I work with, filterable by kind, each
 * showing the projects it was actually used on.
 */
@Component({
  selector: 'app-tools',
  imports: [InViewDirective, HoverSpringDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="tools" class="grain relative bg-ink px-6 py-32 md:px-16">
      <p class="mb-4 text-[10px] tracking-[0.35em] text-sindoor-300">
        <span class="font-devanagari" lang="sa">{{ numeral }} · शस्त्र</span> · THE ARMOURY — WHAT I
        REACH FOR
      </p>
      <h2 class="max-w-3xl font-display text-5xl md:text-7xl">Every blade has a job</h2>
      <p class="mt-6 max-w-xl font-body text-ivory/55">
        Not a logo wall. These are the tools in daily use, and where each one has earned its place.
      </p>

      <div class="mt-12 flex flex-wrap gap-2" role="group" aria-label="Filter tools by kind">
        @for (option of filters; track option) {
          <button
            type="button"
            [attr.aria-pressed]="filter() === option"
            (click)="filter.set(option)"
            class="rounded-full border px-5 py-2 font-body text-xs tracking-[0.15em] transition-colors"
            [class]="
              filter() === option
                ? 'border-sindoor-500 bg-sindoor-500 text-ivory'
                : 'border-ivory/15 text-ivory/60 hover:border-ivory/40 hover:text-ivory'
            "
          >
            {{ option.toUpperCase() }}
            <span class="ml-1 opacity-60">{{ counts()[option] }}</span>
          </button>
        }
      </div>

      <ul class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        @for (tool of visible(); track tool.name; let i = $index) {
          <li
            ngxInView
            preset="fade-up"
            [delay]="i * 0.04"
            ngxHoverSpring
            [scale]="1.02"
            [lift]="-4"
            class="tile flex flex-col gap-3 rounded-2xl border border-ivory/12 bg-ink-soft p-6 transition-colors hover:border-sindoor-500/50"
          >
            <div class="flex items-baseline justify-between gap-3">
              <h3 class="font-display text-2xl leading-tight">{{ tool.name }}</h3>
              <span class="shrink-0 font-body text-[9px] tracking-[0.3em] text-ivory/30">
                {{ tool.category.toUpperCase() }}
              </span>
            </div>
            <p class="font-body text-sm text-ivory/55">{{ tool.note }}</p>
            @if (tool.usedIn.length) {
              <p class="mt-auto pt-2 font-body text-[11px] text-kesariya-300/80">
                <span class="tracking-[0.25em] text-ivory/30">USED ON</span>
                {{ tool.usedIn.join(' · ') }}
              </p>
            }
          </li>
        }
      </ul>
    </section>
  `,
})
export class Tools {
  private readonly content = inject(ContentService);

  protected readonly numeral = chapterNumeral('tools');
  protected readonly filters: Filter[] = ['All', ...TOOL_CATEGORIES];
  protected readonly filter = signal<Filter>('All');

  /** Each tool with the titles of the projects whose stack names it. */
  private readonly tools = computed(() => {
    const projects = this.content.projects();
    return this.content.tools().map((tool) => ({
      ...tool,
      usedIn: projects
        .filter((project) => project.stack.includes(tool.name))
        .map((project) => project.title),
    }));
  });

  protected readonly visible = computed(() => {
    const filter = this.filter();
    return filter === 'All' ? this.tools() : this.tools().filter((t) => t.category === filter);
  });

  protected readonly counts = computed(() => {
    const tools = this.tools();
    const counts = { All: tools.length } as Record<Filter, number>;
    for (const category of TOOL_CATEGORIES) {
      counts[category] = tools.filter((tool) => tool.category === category).length;
    }
    return counts;
  });
}
