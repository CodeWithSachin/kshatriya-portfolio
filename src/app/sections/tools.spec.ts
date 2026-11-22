import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SEED_TOOLS } from '../content/seed';
import { Tools } from './tools';

describe('Tools', () => {
  let fixture: ComponentFixture<Tools>;
  let host: HTMLElement;

  const names = () => [...host.querySelectorAll('li h3')].map((h) => h.textContent?.trim());
  const filterButton = (label: string) =>
    [...host.querySelectorAll<HTMLButtonElement>('button')].find((b) =>
      b.textContent?.trim().startsWith(label),
    )!;

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [Tools], providers: [provideHttpClient()] });
    fixture = TestBed.createComponent(Tools);
    host = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('lists every tool by default', () => {
    expect(names()).toEqual(SEED_TOOLS.map((tool) => tool.name));
  });

  it('filters to one category and marks that filter as pressed', async () => {
    filterButton('MOTION').click();
    await fixture.whenStable();

    expect(names()).toEqual(
      SEED_TOOLS.filter((tool) => tool.category === 'Motion').map((tool) => tool.name),
    );
    expect(filterButton('MOTION').getAttribute('aria-pressed')).toBe('true');
    expect(filterButton('ALL').getAttribute('aria-pressed')).toBe('false');
  });

  it('gives every tool its mark from the sprite', () => {
    const marks = [...host.querySelectorAll('li')].map((li) =>
      li.querySelector('use')?.getAttribute('href'),
    );
    expect(marks.length).toBe(SEED_TOOLS.length);
    expect(marks.every(Boolean)).toBe(true);
    expect(marks[0]).toBe('img/tool-icons.svg#angular');
    expect(marks).toContain('img/tool-icons.svg#tailwind-css');
    expect(marks).toContain('img/tool-icons.svg#webgl-ogl');
    expect(marks).toContain('img/tool-icons.svg#motion-dev');
  });

  it('carries each brand colour for the hover state, readable on a dark card', () => {
    const color = (name: string) =>
      [...host.querySelectorAll('li')]
        .find((li) => li.querySelector('h3')?.textContent?.trim() === name)
        ?.querySelector<SVGElement>('.mark')
        ?.style.getPropertyValue('--brand');

    expect(color('TypeScript')).toBe('#3178C6');
    expect(color('Supabase')).toBe('#3FCF8E');
    // Published as black; shown as the brand appears on dark.
    expect(color('Vercel')).toBe('#FFFFFF');
  });

  it('names the projects a tool was used on', () => {
    const go = [...host.querySelectorAll('li')].find(
      (li) => li.querySelector('h3')?.textContent?.trim() === 'Go',
    );
    expect(go?.textContent).toContain('Creadex');
    expect(go?.textContent).toContain('Wave Connect');
  });
});
