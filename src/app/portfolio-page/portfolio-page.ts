import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { afterNextRender, Component, effect, inject, PLATFORM_ID, signal } from '@angular/core';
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
import { AudioService } from '../core/audio.service';
import { PreloadService } from '../core/preload.service';
import { AudioToggle } from '../layout/audio-toggle';
import { ChapterRail, Chapter } from '../layout/chapter-rail';
import { Header } from '../layout/header';
import { MenuOverlay, MenuLink } from '../layout/menu-overlay';
import { Preloader } from '../layout/preloader';
import { DOCS_BASE, PACKAGES } from '../docs/packages';
import { About } from '../sections/about';
import { Drishti } from '../sections/drishti';
import { Journey } from '../sections/journey';
import { Navarasa } from '../sections/navarasa';
import { Slash } from '../sections/slash';
import { CalEmbed } from '../shared/cal-embed';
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
    CalEmbed,
    Slash,
    About,
    Navarasa,
    Journey,
    Drishti,
    MarqueeDirective,
    CountUpDirective,
    SplitRevealDirective,
    InViewDirective,
    HoverSpringDirective,
    PressDirective,
  ],
  templateUrl: './portfolio-page.html',
  styleUrl: './portfolio-page.css',
})
export class PortfolioPage {
  /** Preloader gate — the intro owns the screen until it hands over. */
  protected readonly entered = signal(false);
  protected readonly menuOpen = signal(false);

  protected readonly chapters: Chapter[] = [
    { id: 'hero', dev: '०', label: 'HERO' },
    { id: 'manifesto', dev: '१', label: 'MANIFESTO' },
    { id: 'slash', dev: '२', label: 'KSHATRA' },
    { id: 'about', dev: '३', label: 'ABOUT' },
    { id: 'numbers', dev: '४', label: 'SANKHYA' },
    { id: 'packages', dev: '५', label: 'SAMHITA' },
    { id: 'projects', dev: '६', label: 'NIRMANA' },
    { id: 'navarasa', dev: '७', label: 'NAVARASA' },
    { id: 'journey', dev: '८', label: 'BHUMI' },
    { id: 'drishti', dev: '९', label: 'DRISHTI' },
    { id: 'cta', dev: '१०', label: 'INVITE' },
    { id: 'contact', dev: '११', label: 'SAMPARK' },
  ];

  protected readonly menuLinks: MenuLink[] = [
    { id: 'hero', label: 'HOME', dev: '०', index: '00' },
    { id: 'manifesto', label: 'ABOUT', dev: '१', index: '01' },
    { id: 'numbers', label: 'WORK', dev: '२', index: '02' },
    { id: 'packages', label: 'PACKAGES', dev: '३', index: '03' },
    { id: 'projects', label: 'PROJECTS', dev: '४', index: '04' },
    { id: 'cta', label: 'INSPO', dev: '५', index: '05' },
    { id: 'contact', label: 'CONTACT', dev: '६', index: '06' },
  ];

  /** Same registry the docs pages use — one list, never out of step. */
  protected readonly packages = PACKAGES;
  protected readonly docsBase = DOCS_BASE;

  /**
   * Shipped work and what is next. `url` marks something live; everything else
   * is a reserved slot until the write-up exists.
   */
  protected readonly upcoming = [
    {
      dev: 'यन्त्र',
      title: 'Miles Masterclass',
      url: 'https://www.milesmasterclass.com',
      status: 'LIVE · CASE STUDY SOON',
      blurb:
        'AI-powered CPE training for accounting professionals — the platform behind 70,000+ users. Built solo on the frontend: cinematic course delivery, SSR, and a design system that holds it together.',
      tags: ['Angular', 'SSR', 'Design System', 'AI'],
    },
    {
      dev: 'सेतु',
      title: 'Wave Connect SSO',
      url: '',
      status: 'COMING SOON',
      blurb:
        'Single sign-on across the Wave estate — one identity, every product, multi-tenant from the first line.',
      tags: ['SSO', 'Identity', 'Multi-tenant'],
    },
    {
      dev: 'विद्या',
      title: 'Wave University',
      url: '',
      status: 'COMING SOON',
      blurb:
        'The learning surface of the Wave platform: cohorts, curricula and progress, tenant-aware end to end.',
      tags: ['Angular', 'LMS', 'Multi-tenant'],
    },
    {
      dev: 'बोध',
      title: 'Bodh',
      url: '',
      status: 'COMING SOON',
      blurb:
        'Multi-tenant knowledge and assessment engine — one deployment, many institutions, isolated data.',
      tags: ['Multi-tenant', 'Platform'],
    },
  ];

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
    this.scroll.init();
    void this.audio.start();
  }
}
