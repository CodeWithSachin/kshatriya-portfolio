import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScrollService } from '@code_with_sachin/ngx-gsap';
import { provideMotion } from '@code_with_sachin/ngx-motion';

import { SEED_EXPERIENCES } from '../content/seed';
import { About } from './about';

describe('About career stage', () => {
  let fixture: ComponentFixture<About>;
  let host: HTMLElement;
  let scrollTo: ReturnType<typeof vi.fn>;

  const tabs = () => [...host.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const selected = () => tabs().findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
  const panel = () => host.querySelector('[role="tabpanel"]')?.textContent ?? '';

  async function setup(reducedMotion: 'never' | 'always') {
    scrollTo = vi.fn();
    TestBed.configureTestingModule({
      imports: [About],
      providers: [
        provideHttpClient(),
        provideMotion({ reducedMotion }),
        { provide: ScrollService, useValue: { scrollTo } },
      ],
    });
    fixture = TestBed.createComponent(About);
    host = fixture.nativeElement;
    await fixture.whenStable();
  }

  describe('pinned (the default)', () => {
    beforeEach(() => setup('never'));

    it('starts on the most recent role', () => {
      expect(tabs().length).toBe(SEED_EXPERIENCES.length);
      expect(selected()).toBe(0);
      expect(panel()).toContain(SEED_EXPERIENCES[0].summary);
      expect(panel()).toContain('01');
    });

    it('gives each role its own stretch of scroll', () => {
      const stage = host.querySelector<HTMLElement>('#career')!;
      expect(stage.style.height).toBe(`calc(${100 + SEED_EXPERIENCES.length * 75}vh)`);
    });

    it('scrolls to a role when its tab is clicked, leaving selection to the scroll', async () => {
      const stage = host.querySelector<HTMLElement>('#career')!;
      Object.defineProperty(stage, 'offsetHeight', { value: window.innerHeight + 2000 });

      tabs()[2].click();
      await fixture.whenStable();

      // Middle of the third of five roles: (2 + 0.5) / 5 of the travel.
      expect(scrollTo).toHaveBeenCalledWith('#career', 1000);
      expect(selected()).toBe(0);
    });

    it('scrolls to the neighbouring role on arrow keys, wrapping at the ends', () => {
      const stage = host.querySelector<HTMLElement>('#career')!;
      Object.defineProperty(stage, 'offsetHeight', { value: window.innerHeight + 2000 });
      const press = (key: string) =>
        tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

      press('ArrowDown');
      press('ArrowUp');

      expect(scrollTo).toHaveBeenNthCalledWith(1, '#career', 600);
      expect(scrollTo).toHaveBeenNthCalledWith(2, '#career', 1800);
    });
  });

  describe('reduced motion', () => {
    beforeEach(() => setup('always'));

    it('does not pin, and a click selects the role directly', async () => {
      const stage = host.querySelector<HTMLElement>('#career')!;
      expect(stage.style.height).toBe('');

      tabs()[2].click();
      await fixture.whenStable();

      expect(scrollTo).not.toHaveBeenCalled();
      expect(selected()).toBe(2);
      expect(panel()).toContain(SEED_EXPERIENCES[2].summary);
      expect(tabs().map((tab) => tab.tabIndex)).toEqual([-1, -1, 0, -1, -1]);
    });
  });
});
