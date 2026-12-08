import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { HoverSpringDirective, InViewDirective } from '@code_with_sachin/ngx-motion';
import { TOOL_CATEGORIES, ToolCategory } from '../content/models';
import { AnalyticsService } from '../core/analytics/analytics.service';
import { chapterNumeral } from '../core/chapters';
import { ContentService } from '../core/content.service';
import { TOOL_ICONS } from './tool-icons.data';

/** 'Tailwind CSS' → 'tailwind-css', the name of its logo file. */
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
 * Every card carries its tool's logo in the bottom-right corner, the real one,
 * fetched from theSVG at build time and stored under public/img/tools. At rest
 * the logos are drained to one muted grey; hovering or focusing a card shows
 * its logo in full colour. Touch screens have no hover, so there the logos are
 * always in colour. A tool with no logo yet (one added later in the admin
 * panel) shows its initials instead.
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
            (click)="setFilter(option)"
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

            <!-- the tool's logo, bottom right -->
            @if (tool.icon; as icon) {
              <img
                class="mark absolute bottom-5 right-5 size-10 object-contain"
                [class.is-black]="tool.invert"
                [src]="'img/tools/' + icon + '.svg'"
                alt=""
                width="40"
                height="40"
                loading="lazy"
                decoding="async"
              />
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
    /*
     * At rest every logo is drained to one muted grey so thirty brands read as
     * a set. Hovering or focusing a card restores the logo exactly as its owner
     * draws it. A logo that is black is inverted throughout, or it would
     * disappear on the dark card.
     */
    .mark {
      filter: grayscale(1) brightness(1.6) opacity(0.38);
      transition:
        filter 0.4s var(--ease-silk),
        transform 0.4s var(--ease-silk),
        color 0.4s var(--ease-silk);
    }
    .mark.is-black {
      filter: invert(1) grayscale(1) opacity(0.38);
    }
    span.mark {
      filter: none;
      color: color-mix(in srgb, var(--color-ivory) 35%, transparent);
    }
    .tile:hover .mark,
    .tile:focus-within .mark {
      filter: none;
      transform: scale(1.12);
    }
    .tile:hover .mark.is-black,
    .tile:focus-within .mark.is-black {
      filter: invert(1);
    }
    .tile:hover span.mark,
    .tile:focus-within span.mark {
      color: var(--color-kesariya-300);
    }
    /* No hover to reveal it on a touch screen: show the real logo outright. */
    @media (hover: none) {
      .mark {
        filter: none;
      }
      .mark.is-black {
        filter: invert(1);
      }
    }
  `,
})
export class Tools {
  private readonly content = inject(ContentService);

  protected readonly numeral = chapterNumeral('tools');
  protected readonly filters: Filter[] = ['All', ...TOOL_CATEGORIES];
  protected readonly filter = signal<Filter>('All');
  private readonly analytics = inject(AnalyticsService);

  protected setFilter(option: Filter): void {
    this.filter.set(option);
    this.analytics.track({ name: 'tools_filter', params: { filter: option } });
  }

  /** Each tool with its icon and the titles of the projects whose stack names it. */
  private readonly tools = computed(() => {
    const projects = this.content.projects();
    return this.content.tools().map((tool) => {
      const slug = toolSlug(tool.name);
      return {
        ...tool,
        icon: slug in TOOL_ICONS ? slug : null,
        invert: TOOL_ICONS[slug]?.invert ?? false,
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
