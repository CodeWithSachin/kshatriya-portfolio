import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { HoverSpringDirective, InViewDirective } from '@code_with_sachin/ngx-motion';
import { TOOL_CATEGORIES, ToolCategory } from '../content/models';
import { chapterNumeral } from '../core/chapters';
import { ContentService } from '../core/content.service';
import { TOOL_ICON_COLORS } from './tool-icons.data';

/** 'Tailwind CSS' → 'tailwind-css', the id of its symbol in the icon sprite. */
export function toolSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

type Filter = 'All' | ToolCategory;

/**
 * शस्त्र SHASTRA — the armoury. The tools I work with, filterable by kind, each
 * showing the projects it was actually used on.
 *
 * Every card carries its tool's mark in the bottom-right corner, drawn from a
 * single sprite. At rest the marks share one muted tone so sixteen logos read
 * as one set; hovering or focusing a card lights its mark in the brand's own
 * colour. Touch screens have no hover, so there the marks are always in colour.
 * A tool with no icon yet (one added later in the admin panel) shows its
 * initials instead.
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
            class="tile group relative flex min-h-44 flex-col gap-3 overflow-hidden rounded-2xl border border-ivory/12 bg-ink-soft p-6 transition-colors hover:border-sindoor-500/50"
          >
            <div class="flex items-baseline justify-between gap-3">
              <h3 class="font-display text-2xl leading-tight">{{ tool.name }}</h3>
              <span class="shrink-0 font-body text-[9px] tracking-[0.3em] text-ivory/30">
                {{ tool.category.toUpperCase() }}
              </span>
            </div>
            <p class="font-body text-sm text-ivory/55">{{ tool.note }}</p>
            @if (tool.usedIn.length) {
              <p class="mt-auto pr-14 pt-2 font-body text-[11px] text-kesariya-300/80">
                <span class="tracking-[0.25em] text-ivory/30">USED ON</span>
                {{ tool.usedIn.join(' · ') }}
              </p>
            }

            <!-- the tool's mark, bottom right -->
            @if (tool.icon; as icon) {
              <svg
                class="mark absolute bottom-5 right-5 size-10"
                [style.--brand]="tool.color"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <use [attr.href]="'img/tool-icons.svg#' + icon" />
              </svg>
            } @else {
              <span
                class="mark absolute bottom-5 right-5 flex size-10 items-center justify-center rounded-full border border-current font-display text-sm"
                aria-hidden="true"
              >
                {{ tool.initials }}
              </span>
            }
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .mark {
      color: color-mix(in srgb, var(--color-ivory) 25%, transparent);
      transition:
        color 0.4s var(--ease-silk),
        transform 0.4s var(--ease-silk);
    }
    .tile:hover .mark,
    .tile:focus-within .mark {
      color: var(--brand, var(--color-kesariya-300));
      transform: scale(1.12);
    }
    /* No hover to reveal it on a touch screen: show the colour outright. */
    @media (hover: none) {
      .mark {
        color: var(--brand, var(--color-kesariya-300));
      }
    }
  `,
})
export class Tools {
  private readonly content = inject(ContentService);

  protected readonly numeral = chapterNumeral('tools');
  protected readonly filters: Filter[] = ['All', ...TOOL_CATEGORIES];
  protected readonly filter = signal<Filter>('All');

  /** Each tool with its icon and the titles of the projects whose stack names it. */
  private readonly tools = computed(() => {
    const projects = this.content.projects();
    return this.content.tools().map((tool) => {
      const slug = toolSlug(tool.name);
      return {
        ...tool,
        icon: slug in TOOL_ICON_COLORS ? slug : null,
        color: TOOL_ICON_COLORS[slug] ?? null,
        initials: tool.name
          .replace(/[^A-Za-z0-9]/g, '')
          .slice(0, 2)
          .toUpperCase(),
        usedIn: projects
          .filter((project) => project.stack.includes(tool.name))
          .map((project) => project.title),
      };
    });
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
