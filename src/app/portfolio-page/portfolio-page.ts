import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
// Bare package names, resolved by the tsconfig `paths` mapping to dist/ — never
// deep relative paths into dist/types, which break the moment the lib is rebuilt.
import {
  MarqueeDirective,
  CountUpDirective,
  SplitRevealDirective,
  ScrollService,
} from '@code_with_sachin/ngx-gsap';
import {
  InViewDirective,
  HoverSpringDirective,
  PressDirective,
} from '@code_with_sachin/ngx-motion';
import { AnalyticsService } from '../core/analytics/analytics.service';
import { TrackDirective } from '../core/analytics/track.directive';
import { AudioService } from '../core/audio.service';
import { CHAPTERS, chapterNumeral } from '../core/chapters';
import { ContentService } from '../core/content.service';
import { PreloadService } from '../core/preload.service';
import { AudioToggle } from '../layout/audio-toggle';
import { ChapterRail } from '../layout/chapter-rail';
import { Footer } from '../layout/footer';
import { Header } from '../layout/header';
import { MenuOverlay, MenuLink } from '../layout/menu-overlay';
import { Preloader } from '../layout/preloader';
import { DOCS_BASE } from '../docs/packages';
import { About } from '../sections/about';
import { Contact } from '../sections/contact';
import { Journey } from '../sections/journey';
import { Projects } from '../sections/projects';
import { Slash } from '../sections/slash';
import { Tools } from '../sections/tools';
import { PauseOffscreen } from '../shared/pause-offscreen';
import { PortraitShader } from '../shared/portrait-shader';

@Component({
  selector: 'app-portfolio-page',
  imports: [
    RouterLink,
    Preloader,
    Header,
    MenuOverlay,
    ChapterRail,
    AudioToggle,
    PortraitShader,
    Contact,
    Footer,
    PauseOffscreen,
    Slash,
    About,
    Projects,
    Tools,
    Journey,
    MarqueeDirective,
    CountUpDirective,
    SplitRevealDirective,
    InViewDirective,
    HoverSpringDirective,
    PressDirective,
    TrackDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './portfolio-page.html',
})
export class PortfolioPage {
  /** Preloader gate — the intro owns the screen until it hands over. */
  protected readonly entered = signal(false);
  protected readonly menuOpen = signal(false);

  protected readonly chapters = CHAPTERS;
  protected readonly numeral = chapterNumeral;

  protected readonly menuLinks: MenuLink[] = [
    { id: 'hero', label: 'HOME', dev: '०', index: '00' },
    { id: 'manifesto', label: 'ABOUT', dev: '१', index: '01' },
    { id: 'numbers', label: 'WORK', dev: '२', index: '02' },
    { id: 'packages', label: 'PACKAGES', dev: '३', index: '03' },
    { id: 'projects', label: 'PROJECTS', dev: '४', index: '04' },
    { id: 'cta', label: 'INSPO', dev: '५', index: '05' },
    { id: 'contact', label: 'CONTACT', dev: '६', index: '06' },
  ];

  private readonly content = inject(ContentService);

  protected readonly packages = this.content.packages;
  protected readonly docsBase = DOCS_BASE;

  /** Stats, with the numeric ones split out so they can count up. */
  protected readonly numbers = computed(() =>
    this.content.site().numbers.map((stat) => {
      const count = Number(stat.value);
      return { ...stat, count: Number.isFinite(count) && stat.value.trim() !== '' ? count : null };
    }),
  );

  protected readonly slogans = [
    'NO SECOND TRY',
    'निश्चय',
    'CRAFT OVER HYPE',
    'रस',
    'PIXELS ARE A PROMISE',
    'अद्वितीय',
    'CODE LIKE A KSHATRIYA',
    'खड्ग',
    'THE FUTURE WEARS A MASK',
    'क्षत्रिय',
    'HIRE ONCE',
    'आत्मन्',
  ];

  private readonly scroll = inject(ScrollService);
  private readonly preload = inject(PreloadService);
  private readonly audio = inject(AudioService);
  private readonly analytics = inject(AnalyticsService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor() {
    afterNextRender(() => void this.preload.load());

    // Lock native scroll until the user enters; Lenis takes over after. The cleanup
    // matters now that this is a route: leaving before entering would otherwise
    // strand `overflow: hidden` on every page that follows.
    effect((onCleanup) => {
      if (!this.isBrowser) return;
      document.documentElement.style.overflow = this.entered() ? '' : 'hidden';
      onCleanup(() => (document.documentElement.style.overflow = ''));
    });
  }

  protected onEntered(): void {
    this.entered.set(true);
    this.analytics.track({
      name: 'site_enter',
      params: { audio: this.audio.enabled() ? 'on' : 'off' },
    });
    this.scroll.init();
    void this.audio.start();
  }

  protected toggleMenu(): void {
    const open = !this.menuOpen();
    if (open) this.analytics.track({ name: 'menu_open' });
    this.menuOpen.set(open);
  }
}
