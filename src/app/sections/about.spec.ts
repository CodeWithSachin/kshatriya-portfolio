import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SEED_EXPERIENCES } from '../content/seed';
import { About } from './about';

describe('About career panel', () => {
  let fixture: ComponentFixture<About>;
  let host: HTMLElement;

  const tabs = () => [...host.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const selected = () => tabs().findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
  const panel = () => host.querySelector('[role="tabpanel"]')?.textContent ?? '';

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [About], providers: [provideHttpClient()] });
    fixture = TestBed.createComponent(About);
    host = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('starts on the most recent role', () => {
    expect(tabs().length).toBe(SEED_EXPERIENCES.length);
    expect(selected()).toBe(0);
    expect(panel()).toContain(SEED_EXPERIENCES[0].summary);
  });

  it('shows the clicked role and makes it the only tab stop', async () => {
    tabs()[2].click();
    await fixture.whenStable();

    expect(selected()).toBe(2);
    expect(panel()).toContain(SEED_EXPERIENCES[2].summary);
    expect(tabs().map((tab) => tab.tabIndex)).toEqual([-1, -1, 0, -1]);
  });

  it('moves with the arrow keys and wraps at both ends', async () => {
    const press = async (key: string) => {
      tabs()[selected()].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await fixture.whenStable();
    };

    await press('ArrowDown');
    expect(selected()).toBe(1);
    expect(document.activeElement).toBe(tabs()[1]);

    await press('ArrowUp');
    await press('ArrowUp');
    expect(selected()).toBe(SEED_EXPERIENCES.length - 1);

    await press('Home');
    expect(selected()).toBe(0);
  });
});
