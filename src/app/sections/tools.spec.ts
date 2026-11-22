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

  it('names the projects a tool was used on', () => {
    const gsap = [...host.querySelectorAll('li')].find(
      (li) => li.querySelector('h3')?.textContent?.trim() === 'GSAP',
    );
    expect(gsap?.textContent).toContain('Miles Masterclass');
  });
});
