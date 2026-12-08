import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HoverSpringDirective, InViewDirective } from '@code_with_sachin/ngx-motion';
import { TrackDirective } from '../core/analytics/track.directive';
import { chapterNumeral } from '../core/chapters';
import { ContentService } from '../core/content.service';

/** Parent path for every project page. */
export const PROJECTS_BASE = '/projects';

/**
 * निर्माण NIRMANA — the work. Each card opens that project's own page.
 * A live project is drawn solid; one still being built is drawn dashed.
 */
@Component({
  selector: 'app-projects',
  imports: [RouterLink, InViewDirective, HoverSpringDirective, TrackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="projects" class="bg-ivory px-6 py-32 text-ink md:px-16">
      <p class="mb-4 text-[10px] tracking-[0.35em] text-sindoor-700">
        <span class="font-devanagari" lang="sa">{{ numeral }} · निर्माण</span> · PROJECTS — IN THE
        FORGE
      </p>
      <h2 class="max-w-3xl font-display text-5xl md:text-7xl">Shipped, and what is next</h2>
      <p class="mt-6 max-w-xl font-body text-ink/55">
        Each one has its own page: the problem, the constraints, how it was built and what came of
        it.
      </p>

      <div class="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        @for (project of projects(); track project.slug; let i = $index) {
          <a
            [routerLink]="[base, project.slug]"
            [appTrack]="{
              name: 'select_content',
              params: { content_type: 'project', item_id: project.slug },
            }"
            ngxInView
            preset="fade-up"
            [delay]="i * 0.08"
            ngxHoverSpring
            [scale]="1.02"
            [lift]="-6"
            class="group relative flex flex-col gap-6 overflow-hidden rounded-2xl border p-8 transition-colors hover:border-sindoor-500"
            [class]="project.url ? 'border-ink/20 bg-ink/[0.03]' : 'border-dashed border-ink/20'"
          >
            <span
              class="absolute right-6 top-6 rounded-full px-3 py-1 font-body text-[10px] tracking-[0.25em]"
              [class]="
                project.url ? 'bg-sindoor-500 text-ivory' : 'bg-sindoor-500/10 text-sindoor-700'
              "
            >
              {{ project.status }}
            </span>

            <span class="font-devanagari text-2xl text-sindoor-700/70" lang="sa">{{
              project.dev
            }}</span>
            <div>
              <h3 class="pr-24 font-display text-2xl leading-tight">{{ project.title }}</h3>
              <p class="mt-3 font-body text-sm text-ink/55">{{ project.blurb }}</p>
            </div>

            <div class="mt-auto flex flex-wrap gap-2">
              @for (tag of project.tags; track tag) {
                <span
                  class="rounded-full border border-ink/15 px-3 py-1 font-body text-[10px] tracking-[0.2em] text-ink/45"
                >
                  {{ tag }}
                </span>
              }
            </div>

            <span
              class="font-body text-sm text-sindoor-700 transition-colors group-hover:text-sindoor-500"
            >
              Read the case study
              <span
                class="inline-block transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
                >→</span
              >
            </span>
          </a>
        }
      </div>
    </section>
  `,
})
export class Projects {
  protected readonly numeral = chapterNumeral('projects');
  protected readonly base = PROJECTS_BASE;
  protected readonly projects = inject(ContentService).projects;
}
