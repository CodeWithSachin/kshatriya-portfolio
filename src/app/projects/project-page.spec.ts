import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { ProjectPage } from './project-page';

async function render(slug: string) {
  TestBed.configureTestingModule({
    imports: [ProjectPage],
    providers: [provideRouter([]), provideHttpClient()],
  });
  const fixture = TestBed.createComponent(ProjectPage);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('ProjectPage', () => {
  it('renders the case study for a known slug and sets the page title', async () => {
    const page = await render('miles-masterclass');

    expect(page.querySelector('h1')?.textContent).toContain('Miles Masterclass');
    expect([...page.querySelectorAll('h2')].map((h) => h.textContent?.trim())).toEqual([
      'The problem',
      'The approach',
      'Built with',
    ]);
    expect(page.textContent).toContain('70,000+');
    expect(page.textContent).toContain('Visit the live site');
    expect(page.textContent).not.toContain('first pass');
    expect(TestBed.inject(Title).getTitle()).toBe('Miles Masterclass — Case study · Sachin Singh');
  });

  it('links to the neighbouring projects, wrapping around the list', async () => {
    const page = await render('miles-masterclass');
    const links = [...page.querySelectorAll('nav[aria-label="More projects"] a')].map((a) =>
      a.getAttribute('href'),
    );

    expect(links).toEqual(['/projects/catch-the-drop', '/projects/creadex']);
  });

  it('labels a GitHub link as source, not as a live site', async () => {
    const page = await render('wave-connect');

    expect(page.textContent).toContain('View the source');
    expect(page.textContent).not.toContain('Visit the live site');
  });

  it('shows the not-found page for a slug that matches nothing', async () => {
    const page = await render('nope');

    expect(page.querySelector('app-not-found')).not.toBeNull();
    expect(page.querySelector('article')).toBeNull();
  });
});
