import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScrollService } from '@code_with_sachin/ngx-gsap';

import { Journey } from './journey';

describe('Journey', () => {
  let fixture: ComponentFixture<Journey>;
  let host: HTMLElement;
  let scrollTo: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    scrollTo = vi.fn();
    TestBed.configureTestingModule({
      imports: [Journey],
      providers: [provideHttpClient(), { provide: ScrollService, useValue: { scrollTo } }],
    });
    fixture = TestBed.createComponent(Journey);
    host = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('says where the work comes from and who it is for', () => {
    const header = host.querySelector('header')?.textContent?.replace(/\s+/g, ' ');
    expect(header).toContain('FROM INDIA');
    expect(header).toContain('FOR THE WORLD');
    expect(host.textContent).toContain('FROM INDIA, FOR THE WORLD');
  });

  it('never presents the United States as a place worked in', () => {
    const acts = [...host.querySelectorAll('.act')].map((act) => act.textContent ?? '');
    expect(acts.length).toBe(3);
    expect(acts[2]).toContain('THE AUDIENCE');
    expect(acts[2]).toContain('from Bengaluru');
    expect(acts[2]).not.toContain('CHAPTER');
  });

  it('jumps to an act from its stop, further down the chapter for later acts', () => {
    const section = host.querySelector<HTMLElement>('#journey')!;
    Object.defineProperty(section, 'offsetHeight', { value: window.innerHeight + 1000 });
    const stops = [
      ...host.querySelectorAll<HTMLButtonElement>('nav[aria-label="Journey stops"] button'),
    ];
    expect(stops.map((stop) => stop.textContent?.trim())).toEqual([
      'MUMBAI',
      'BENGALURU',
      'THE WORLD',
    ]);

    stops[0].click();
    stops[2].click();

    expect(scrollTo).toHaveBeenNthCalledWith(1, '#journey', 120);
    expect(scrollTo).toHaveBeenNthCalledWith(2, '#journey', 970);
  });

  it('jumps to a city when its pin on the map is activated', () => {
    const section = host.querySelector<HTMLElement>('#journey')!;
    Object.defineProperty(section, 'offsetHeight', { value: window.innerHeight + 1000 });

    host.querySelector('.pin-bengaluru')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(scrollTo).toHaveBeenCalledWith('#journey', 500);
  });

  it('labels each US point with its name and distance from Bengaluru', () => {
    const labels = [...host.querySelectorAll('.hot')].map((el) => el.getAttribute('aria-label'));
    expect(labels[0]).toBe('NEW YORK, 13,370 kilometres from Bengaluru');
    expect(labels.length).toBe(5);
  });
});
