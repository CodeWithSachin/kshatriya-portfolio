import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AnalyticsService } from '../core/analytics/analytics.service';
import { ConsentService } from '../core/analytics/consent.service';
import { TrackDirective } from '../core/analytics/track.directive';

import { CodeBlock } from './code-block';
import { DOCS_BASE, PACKAGES, PackageInfo, SITE, WORKSPACE_REPO, installLine } from './packages';

/**
 * Chrome shared by every package page: cross-package nav, the hero, the install
 * block, and the footer. Pages project their demo and reference sections in.
 */
@Component({
  selector: 'app-docs-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, CodeBlock, TrackDirective],
  template: `
    <div class="grain min-h-screen bg-ink pb-24">
      <nav
        class="sticky top-0 z-50 border-b border-ivory/10 bg-ink/85 backdrop-blur-md"
        aria-label="Packages"
      >
        <div
          class="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 sm:px-6"
        >
          <a routerLink="/" class="font-display text-lg leading-none text-ivory">
            Sachin<span class="text-sindoor-500">.</span>
          </a>
          <span class="font-body text-[10px] tracking-[0.3em] text-ivory/30">PACKAGES</span>
          <div class="flex flex-wrap gap-2">
            @for (p of packages; track p.route) {
              <a
                [routerLink]="docsBase + '/' + p.route"
                routerLinkActive="!bg-ivory !text-ink"
                class="rounded-full border border-ivory/15 px-4 py-1.5 font-body text-xs text-ivory/65 transition-colors hover:border-ivory/40 hover:text-ivory"
              >
                {{ p.short }}
              </a>
            }
          </div>
        </div>
      </nav>

      <div class="mx-auto flex max-w-5xl flex-col gap-12 px-4 pt-14 sm:px-6">
        <header class="flex flex-col gap-4">
          <p class="font-body text-[10px] tracking-[0.4em] text-sindoor-300">
            <span class="font-devanagari text-base" lang="sa">{{ pkg().dev }}</span>
            · {{ runtime() }}
          </p>
          <h1
            class="font-display text-3xl leading-none [overflow-wrap:anywhere] sm:text-5xl md:text-6xl"
          >
            {{ pkg().npm }}
          </h1>
          <p class="max-w-2xl font-body text-ivory/60">{{ pkg().tagline }}</p>

          <div class="flex flex-wrap gap-3 pt-1">
            <a
              [href]="'https://www.npmjs.com/package/' + pkg().npm"
              target="_blank"
              rel="noopener"
              [appTrack]="{
                name: 'package_link_click',
                params: { package: pkg().route, destination: 'npm' },
              }"
              class="rounded-full border border-ivory/20 px-5 py-2 font-body text-xs text-ivory/80 transition-colors hover:border-ivory/50"
            >
              npm ↗
            </a>
            <a
              [href]="repo()"
              target="_blank"
              rel="noopener"
              [appTrack]="{
                name: 'package_link_click',
                params: { package: pkg().route, destination: 'github' },
              }"
              class="rounded-full border border-ivory/20 px-5 py-2 font-body text-xs text-ivory/80 transition-colors hover:border-ivory/50"
            >
              Source ↗
            </a>
            @if (pkg().playground) {
              <!--
                A router fragment link rather than a bare href, so the router's
                anchorScrolling owns the scroll and the URL carries #playground
                — which makes it shareable and lands correctly on a cold load,
                once the route has rendered. scroll-mt on the section clears the
                sticky nav; scroll-behavior:smooth makes it glide.
              -->
              <a
                [routerLink]="[]"
                fragment="playground"
                class="rounded-full border border-ivory/20 px-5 py-2 font-body text-xs text-ivory/80 transition-colors hover:border-ivory/50"
              >
                Playground ↓
              </a>
            }
          </div>
        </header>

        <section class="flex flex-col gap-3">
          <h2 class="font-body text-[10px] tracking-[0.3em] text-ivory/40">INSTALL</h2>
          <app-code-block lang="bash" [code]="install()" />
          @if (pkg().peers.length) {
            <p class="font-body text-sm text-ivory/50">
              {{ peerNote() }} — declared as
              {{ pkg().peers.length === 1 ? 'a peer dependency' : 'peer dependencies' }}, so you
              control the version.
            </p>
          }
        </section>

        <ng-content />

        <footer class="mt-8 flex flex-col gap-2 border-t border-ivory/10 pt-8">
          <p class="font-body text-sm text-ivory/40">
            Built for
            <a routerLink="/" class="text-sindoor-300 hover:text-sindoor-500">{{ site }}</a>
            @if (pkg().external) {
              — published from its
              <a
                [href]="repo()"
                target="_blank"
                rel="noopener"
                class="text-sindoor-300"
                [appTrack]="{
                  name: 'package_link_click',
                  params: { package: pkg().route, destination: 'github' },
                }"
                >own repo</a
              >.
            } @else {
              — this package ships from that portfolio's own workspace.
            }
          </p>
          <p class="flex flex-wrap gap-x-4 font-body text-xs text-ivory/30">
            <span>{{ license() }} · Sachin Singh</span>
            <a routerLink="/privacy" class="transition-colors hover:text-ivory">Privacy</a>
            @if (analytics.enabled) {
              <button
                type="button"
                class="transition-colors hover:text-ivory"
                (click)="consent.reopen()"
              >
                Cookie settings
              </button>
            }
          </p>
        </footer>
      </div>
    </div>
  `,
  styles: ':where(:host){display:block}',
})
export class DocsShell {
  readonly pkg = input.required<PackageInfo>();

  protected readonly analytics = inject(AnalyticsService);
  protected readonly consent = inject(ConsentService);

  protected readonly packages = PACKAGES;
  protected readonly docsBase = DOCS_BASE;
  protected readonly site = SITE.replace(/^https?:\/\//, '');
  /** External packages live in their own repos. */
  protected readonly repo = computed(() => this.pkg().repo ?? WORKSPACE_REPO);
  protected readonly runtime = computed(() => this.pkg().runtime ?? 'ANGULAR 22+');
  protected readonly license = computed(() => this.pkg().license ?? 'MIT');

  protected readonly install = computed(() => installLine(this.pkg()));

  protected readonly peerNote = computed(() => this.pkg().peers.join(' and '));
}
