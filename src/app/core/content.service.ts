import { HttpContext, HttpContextToken, httpResource } from '@angular/common/http';
import { Injectable, InjectionToken, Signal, computed, inject } from '@angular/core';

import type { Experience, PackageInfo, Project, SiteContent, Tool } from '../content/models';
import {
  SEED_EXPERIENCES,
  SEED_PACKAGES,
  SEED_PROJECTS,
  SEED_SITE_CONTENT,
  SEED_TOOLS,
} from '../content/seed';
import { environment } from '../../environments/environment';

/** Marks a request as a content read, so the interceptor adds the API key. */
export const CONTENT_API = new HttpContextToken(() => false);

export interface ContentBackend {
  /** REST root, e.g. https://abcd.supabase.co/rest/v1 */
  restUrl: string;
  publishableKey: string;
}

/** The backend to read from, or `null` to serve the bundled seed content only. */
export const CONTENT_BACKEND = new InjectionToken<ContentBackend | null>('CONTENT_BACKEND', {
  providedIn: 'root',
  factory: () =>
    environment.supabaseUrl
      ? {
          restUrl: `${environment.supabaseUrl}/rest/v1`,
          publishableKey: environment.supabasePublishableKey,
        }
      : null,
});

const contentRead = () => new HttpContext().set(CONTENT_API, true);

function asArray<T>(raw: unknown): T[] {
  if (!Array.isArray(raw)) throw new Error('Content API: expected a list');
  return raw as T[];
}

interface SiteContentRow {
  key: string;
  value: unknown;
}

/**
 * Site content, read from the backend.
 *
 * Every read is an `httpResource`, so on the server the request runs during
 * rendering and its response travels to the browser in the hydration transfer
 * cache: no second fetch, no flash.
 *
 * Each public signal falls back to the bundled seed when the backend is not
 * configured, while a request is in flight, or if it fails. The page can never
 * render empty because an API is down.
 */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly backend = inject(CONTENT_BACKEND);

  readonly packagesResource = httpResource(() => this.list('packages'), {
    parse: asArray<PackageInfo>,
  });
  readonly projectsResource = httpResource(() => this.list('projects'), {
    parse: asArray<Project>,
  });
  readonly experiencesResource = httpResource(() => this.list('experiences'), {
    parse: asArray<Experience>,
  });
  readonly toolsResource = httpResource(() => this.list('tools'), { parse: asArray<Tool> });
  readonly siteContentResource = httpResource(
    () =>
      this.backend
        ? {
            url: `${this.backend.restUrl}/site_content`,
            params: { select: 'key,value' },
            context: contentRead(),
          }
        : undefined,
    { parse: asArray<SiteContentRow> },
  );

  readonly packages: Signal<PackageInfo[]> = orSeed(this.packagesResource, SEED_PACKAGES);
  readonly projects: Signal<Project[]> = orSeed(this.projectsResource, SEED_PROJECTS);
  readonly experiences: Signal<Experience[]> = orSeed(this.experiencesResource, SEED_EXPERIENCES);
  readonly tools: Signal<Tool[]> = orSeed(this.toolsResource, SEED_TOOLS);

  /** Keyed blocks merged over the seed, so a missing block keeps its default. */
  readonly site: Signal<SiteContent> = computed(() => {
    const resource = this.siteContentResource;
    if (!resource.hasValue()) return SEED_SITE_CONTENT;
    const stored = Object.fromEntries(resource.value().map((row) => [row.key, row.value]));
    return { ...SEED_SITE_CONTENT, ...stored } as SiteContent;
  });

  /** A project by its URL slug, or `undefined` when there is no such project. */
  project(slug: Signal<string>): Signal<Project | undefined> {
    return computed(() => this.projects().find((project) => project.slug === slug()));
  }

  /** True while the first load of the project list is still in flight. */
  readonly projectsLoading = this.projectsResource.isLoading;

  /** Published rows of a table, in display order. `undefined` skips the request. */
  private list(table: string) {
    if (!this.backend) return undefined;
    return {
      url: `${this.backend.restUrl}/${table}`,
      params: { select: '*', published: 'eq.true', order: 'sort.asc' },
      context: contentRead(),
    };
  }
}

interface ListResource<T> {
  hasValue(): boolean;
  value(): T[] | undefined;
}

function orSeed<T>(resource: ListResource<T>, seed: T[]): Signal<T[]> {
  return computed(() => (resource.hasValue() ? (resource.value() ?? seed) : seed));
}
