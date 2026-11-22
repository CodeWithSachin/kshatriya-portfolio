import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PortfolioPage } from './portfolio-page';

describe('PortfolioPage', () => {
  let component: PortfolioPage;
  let fixture: ComponentFixture<PortfolioPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PortfolioPage],
      // The packages grid links to the docs routes, so RouterLink needs a router.
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PortfolioPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('numbers every chapter eyebrow from the chapter list', () => {
    const page: HTMLElement = fixture.nativeElement;
    const rail = [...page.querySelectorAll('app-chapter-rail li')].map((li) =>
      li.textContent?.replace(/\s+/g, ''),
    );
    expect(rail).toEqual([
      '०HERO',
      '१MANIFESTO',
      '२KSHATRA',
      '३ABOUT',
      '४SANKHYA',
      '५SAMHITA',
      '६NIRMANA',
      '७BHUMI',
      '८INVITE',
      '९SAMPARK',
    ]);
    expect(page.querySelector('#about')?.textContent).toContain('३ · ABOUT');
    expect(page.querySelector('#journey')?.textContent).toContain('७ · भूमि');
    expect(page.querySelector('#contact')?.textContent).toContain('९ · संवाद');
  });

  it('no longer renders the Navarasa and Drishti chapters', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('#navarasa')).toBeNull();
    expect(page.querySelector('#drishti')).toBeNull();
  });
});
