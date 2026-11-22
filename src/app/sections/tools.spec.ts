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

  it('gives every tool its own logo file', () => {
    const logos = [...host.querySelectorAll('li')].map((li) =>
      li.querySelector('img.mark')?.getAttribute('src'),
    );
    expect(logos.length).toBe(SEED_TOOLS.length);
    expect(logos.every(Boolean)).toBe(true);
    expect(new Set(logos).size).toBe(SEED_TOOLS.length);
    expect(logos[0]).toBe('img/tools/angular.svg');
    expect(logos).toContain('img/tools/tailwind-css.svg');
    expect(logos).toContain('img/tools/webgl-ogl.svg');
    expect(logos).toContain('img/tools/node-js.svg');
  });

  it('keeps the logos decorative, since each card already names its tool', () => {
    const logos = [...host.querySelectorAll<HTMLImageElement>('img.mark')];
    expect(logos.every((img) => img.getAttribute('alt') === '')).toBe(true);
  });

  it('names the projects a tool was used on', () => {
    const go = [...host.querySelectorAll('li')].find(
      (li) => li.querySelector('h3')?.textContent?.trim() === 'Go',
    );
    expect(go?.textContent).toContain('Creadex');
    expect(go?.textContent).toContain('Wave Connect');
  });
});
