import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SEED_PROJECTS, SEED_SITE_CONTENT } from '../content/seed';
import { contentApiInterceptor } from './content-api.interceptor';
import { CONTENT_BACKEND, ContentBackend, ContentService } from './content.service';

const BACKEND: ContentBackend = { restUrl: 'https://db.test/rest/v1', publishableKey: 'pk_test' };

function setup(backend: ContentBackend | null) {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([contentApiInterceptor])),
      provideHttpClientTesting(),
      { provide: CONTENT_BACKEND, useValue: backend },
    ],
  });
  const http = TestBed.inject(HttpTestingController);
  return {
    content: TestBed.inject(ContentService),
    http,
    /** Answers every request the test did not care about, then waits for the resources. */
    settle: async () => {
      for (const pending of http.match(() => true)) pending.flush([]);
      TestBed.tick();
      await TestBed.inject(ApplicationRef).whenStable();
    },
  };
}

describe('ContentService', () => {
  it('serves the seed and makes no request when no backend is configured', async () => {
    const { content, http, settle } = setup(null);
    await settle();

    http.expectNone(() => true);
    expect(content.projects()).toEqual(SEED_PROJECTS);
    expect(content.site()).toEqual(SEED_SITE_CONTENT);
  });

  it('reads published rows in order, sending the publishable key', async () => {
    const { content, http, settle } = setup(BACKEND);
    TestBed.tick();

    const request = http.expectOne((req) => req.url === `${BACKEND.restUrl}/projects`);
    expect(request.request.params.get('published')).toBe('eq.true');
    expect(request.request.params.get('order')).toBe('sort.asc');
    expect(request.request.headers.get('apikey')).toBe('pk_test');

    const fromApi = [{ ...SEED_PROJECTS[0], title: 'From the API' }];
    request.flush(fromApi);
    await settle();

    expect(content.projects()).toEqual(fromApi);
  });

  it('falls back to the seed when a request fails', async () => {
    const { content, http, settle } = setup(BACKEND);
    TestBed.tick();

    http
      .expectOne((req) => req.url === `${BACKEND.restUrl}/projects`)
      .flush('down', { status: 503, statusText: 'Service Unavailable' });
    await settle();

    expect(content.projects()).toEqual(SEED_PROJECTS);
  });

  it('merges stored site blocks over the seed, keeping blocks that are missing', async () => {
    const { content, http, settle } = setup(BACKEND);
    TestBed.tick();

    const contact = { ...SEED_SITE_CONTENT.contact, email: 'new@example.com' };
    http
      .expectOne((req) => req.url === `${BACKEND.restUrl}/site_content`)
      .flush([{ key: 'contact', value: contact }]);
    await settle();

    expect(content.site().contact.email).toBe('new@example.com');
    expect(content.site().about).toEqual(SEED_SITE_CONTENT.about);
  });

  it('finds a project by slug and returns undefined for an unknown one', async () => {
    const { content, settle } = setup(null);
    await settle();
    const slug = content.project(signal('creadex'));
    const missing = content.project(signal('nope'));

    expect(slug()?.title).toBe('Creadex');
    expect(missing()).toBeUndefined();
  });
});
