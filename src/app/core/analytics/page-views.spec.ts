import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AnalyticsService, type PageViewInfo } from './analytics.service';
import { trackPageViews } from './page-views';

@Component({ template: '' })
class Blank {}

describe('trackPageViews', () => {
  let views: PageViewInfo[];
  let router: Router;

  beforeEach(() => {
    views = [];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Blank },
          { path: 'a', component: Blank, title: 'Page A' },
          { path: 'b', component: Blank, title: 'Page B' },
        ]),
        { provide: AnalyticsService, useValue: { pageView: (v: PageViewInfo) => views.push(v) } },
      ],
    });
    TestBed.runInInjectionContext(trackPageViews);
    router = TestBed.inject(Router);
  });

  async function go(url: string) {
    await router.navigateByUrl(url);
    // The page view is sent once the app settles.
    await TestBed.inject(ApplicationRef).whenStable();
    await new Promise((resolve) => setTimeout(resolve));
  }

  it('sends one page view per path, after the title is set', async () => {
    await go('/a');
    await go('/b?utm_source=resume');

    expect(views.map(({ path, title }) => ({ path, title }))).toEqual([
      { path: '/a', title: 'Page A' },
      { path: '/b', title: 'Page B' },
    ]);
    expect(views[1].location).toBe(`${location.origin}/b?utm_source=resume`);
  });

  it('ignores a navigation that only changes the fragment', async () => {
    await go('/a');
    await go('/a#playground');
    expect(views).toHaveLength(1);
  });
});
