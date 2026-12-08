import {
  ChangeDetectionStrategy,
  Component,
  RESPONSE_INIT,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { InViewDirective } from '@code_with_sachin/ngx-motion';

import { TrackDirective } from '../core/analytics/track.directive';
import { ContentService } from '../core/content.service';
import { SeoService } from '../core/seo.service';
import { Footer } from '../layout/footer';
import { NotFound } from '../layout/not-found';
import { PROJECTS_BASE } from '../sections/projects';

/**
 * One project's case study at /projects/:slug.
 *
 * The slug arrives as a component input (router input binding), the project is
 * looked up from the content service, and a slug that matches nothing renders
 * the themed 404 with a real 404 status on the server.
 */
@Component({
  selector: 'app-project-page',
  imports: [RouterLink, InViewDirective, Footer, NotFound, TrackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (project(); as p) {
      <div class="grain min-h-screen bg-ink">
        <nav
          class="sticky top-0 z-50 border-b border-ivory/10 bg-ink/85 backdrop-blur-md"
          aria-label="Projects"
        >
          <div class="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4">
            <a routerLink="/" class="font-display text-lg leading-none text-ivory">
              Sachin<span class="text-sindoor-500">.</span>
            </a>
            <a
              routerLink="/"
              fragment="projects"
              class="font-body text-[10px] tracking-[0.3em] text-ivory/40 transition-colors hover:text-ivory"
            >
              ← ALL PROJECTS
            </a>
          </div>
        </nav>

        <article class="mx-auto flex max-w-5xl flex-col gap-20 px-6 pb-24 pt-14">
          <header class="flex flex-col gap-6">
            <p class="font-body text-[10px] tracking-[0.4em] text-sindoor-300">
              <span class="font-devanagari text-base" lang="sa">{{ p.dev }}</span>
              · CASE STUDY
            </p>
            <h1
              class="font-display text-5xl leading-[0.9] [overflow-wrap:anywhere] sm:text-6xl md:text-8xl"
            >
              {{ p.title }}
            </h1>
            <p class="max-w-2xl font-body text-lg text-ivory/65">{{ p.blurb }}</p>

            <div class="flex flex-wrap items-center gap-3">
              <span
                class="rounded-full px-4 py-1.5 font-body text-[10px] tracking-[0.25em]"
                [class]="p.url ? 'bg-sindoor-500 text-ivory' : 'bg-sindoor-500/15 text-sindoor-300'"
              >
                {{ p.status }}
              </span>
              @if (p.url) {
                <a
                  [href]="p.url"
                  target="_blank"
                  rel="noopener"
                  [appTrack]="{
                    name: 'outbound_click',
                    params: {
                      link_type: p.url.includes('github.com') ? 'project_source' : 'project_live',
                      project_slug: p.slug,
                    },
                  }"
                  class="rounded-full border border-ivory/20 px-5 py-1.5 font-body text-xs text-ivory/80 transition-colors hover:border-ivory/50"
                >
                  {{ p.url.includes('github.com') ? 'View the source' : 'Visit the live site' }} ↗
                </a>
              }
            </div>

            <dl class="grid gap-6 border-y border-ivory/10 py-8 sm:grid-cols-2">
              <div>
                <dt class="text-[10px] tracking-[0.3em] text-ivory/40">ROLE</dt>
                <dd class="mt-2 font-body text-ivory/85">{{ p.role }}</dd>
              </div>
              <div>
                <dt class="text-[10px] tracking-[0.3em] text-ivory/40">WHERE · WHEN</dt>
                <dd class="mt-2 font-body text-ivory/85">{{ p.period }}</dd>
              </div>
            </dl>

            @if (p.draft) {
              <p
                class="rounded-lg border border-kesariya-500/30 bg-kesariya-500/5 px-5 py-4 font-body text-sm text-kesariya-300"
              >
                This write-up is a first pass. The full story, with numbers and screens, is on its
                way.
              </p>
            }
          </header>

          @if (p.results.length) {
            <section
              aria-label="Results"
              class="grid gap-px overflow-hidden rounded-2xl sm:grid-cols-3"
            >
              @for (result of p.results; track result.label) {
                <div
                  class="min-w-0 bg-ink-soft p-6 md:p-8"
                  ngxInView
                  preset="fade-up"
                  [delay]="$index * 0.08"
                >
                  <p
                    class="font-display text-4xl text-sindoor-300 [overflow-wrap:anywhere] md:text-5xl"
                  >
                    {{ result.value }}
                  </p>
                  <p class="mt-3 font-body text-sm text-ivory/55">{{ result.label }}</p>
                </div>
              }
            </section>
          }

          @for (section of sections(); track section.title) {
            <section class="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-16">
              <h2 class="font-display text-3xl md:text-4xl" ngxInView preset="fade-up">
                {{ section.title }}
              </h2>
              <div class="space-y-5 font-body text-ivory/70">
                @for (paragraph of section.paragraphs; track $index) {
                  <p ngxInView preset="fade-up" [delay]="$index * 0.08">{{ paragraph }}</p>
                }
              </div>
            </section>
          }

          @if (p.stack.length) {
            <section class="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-16">
              <h2 class="font-display text-3xl md:text-4xl">Built with</h2>
              <ul class="flex flex-wrap gap-2">
                @for (tool of p.stack; track tool) {
                  <li
                    class="rounded-full border border-ivory/15 px-4 py-2 font-body text-xs tracking-[0.15em] text-ivory/70"
                  >
                    {{ tool }}
                  </li>
                }
              </ul>
            </section>
          }

          @if (p.gallery.length) {
            <section class="flex flex-col gap-6">
              <h2 class="font-display text-3xl md:text-4xl">Screens</h2>
              <div class="grid gap-6 md:grid-cols-2">
                @for (image of p.gallery; track image.src) {
                  <figure class="overflow-hidden rounded-2xl border border-ivory/10 bg-ink-soft">
                    <img
                      [src]="image.src"
                      [alt]="image.alt"
                      loading="lazy"
                      decoding="async"
                      class="aspect-video w-full object-cover"
                    />
                    @if (image.caption) {
                      <figcaption class="px-5 py-4 font-body text-sm text-ivory/55">
                        {{ image.caption }}
                      </figcaption>
                    }
                  </figure>
                }
              </div>
            </section>
          }

          <nav
            class="grid gap-px overflow-hidden rounded-2xl border border-ivory/10 sm:grid-cols-2"
            aria-label="More projects"
          >
            @for (link of neighbours(); track link.direction) {
              <a
                [routerLink]="[base, link.project.slug]"
                class="group flex flex-col gap-2 bg-ink-soft p-8 transition-colors hover:bg-sindoor-900/40"
                [class.sm:text-right]="link.direction === 'NEXT'"
              >
                <span class="text-[10px] tracking-[0.3em] text-ivory/40">{{ link.direction }}</span>
                <span class="font-display text-2xl">{{ link.project.title }}</span>
              </a>
            }
          </nav>
        </article>

        <app-footer />
      </div>
    } @else {
      <app-not-found />
    }
  `,
  styles: ':where(:host){display:block}',
})
export class ProjectPage {
  private readonly content = inject(ContentService);

  /** Route parameter, bound by the router. */
  readonly slug = input.required<string>();

  protected readonly base = PROJECTS_BASE;
  protected readonly project = this.content.project(this.slug);

  /** The prose sections that have something in them, split into paragraphs. */
  protected readonly sections = computed(() => {
    const project = this.project();
    if (!project) return [];
    return [
      { title: 'The problem', text: project.problem },
      { title: 'The approach', text: project.approach },
    ]
      .map(({ title, text }) => ({
        title,
        paragraphs: text
          .split(/\n\s*\n/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean),
      }))
      .filter((section) => section.paragraphs.length > 0);
  });

  /** The projects on either side of this one, wrapping around the list. */
  protected readonly neighbours = computed(() => {
    const all = this.content.projects();
    const at = all.findIndex((project) => project.slug === this.slug());
    if (at < 0 || all.length < 2) return [];
    return [
      { direction: 'PREVIOUS' as const, project: all[(at + all.length - 1) % all.length] },
      { direction: 'NEXT' as const, project: all[(at + 1) % all.length] },
    ];
  });

  constructor() {
    const seo = inject(SeoService);
    const response = inject(RESPONSE_INIT, { optional: true });

    effect(() => {
      const project = this.project();
      if (project) {
        seo.set({
          title: `${project.title} — Case study · Sachin Singh`,
          description: project.blurb,
          path: `${PROJECTS_BASE}/${project.slug}`,
        });
      } else if (response && !this.content.projectsLoading()) {
        // Server only: an unknown slug is a real 404, not a 200 with a sad page.
        response.status = 404;
      }
    });
  }
}
