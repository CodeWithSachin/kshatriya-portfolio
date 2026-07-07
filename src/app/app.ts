import {
  Component,
  PLATFORM_ID,
  afterNextRender,
  effect,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { CountUpDirective, MarqueeDirective, ScrollService, SplitRevealDirective } from 'ngx-gsap';
import { HoverSpringDirective, InViewDirective, PressDirective } from 'ngx-motion';

import { PreloadService } from './core/preload.service';
import { AudioService } from './core/audio.service';
import { Preloader } from './layout/preloader';
import { Header } from './layout/header';
import { MenuOverlay, MenuLink } from './layout/menu-overlay';
import { ChapterRail, Chapter } from './layout/chapter-rail';
import { AudioToggle } from './layout/audio-toggle';
import { PortraitShader } from './shared/portrait-shader';
import { CalEmbed } from './shared/cal-embed';
import { Slash } from './sections/slash';
import { About } from './sections/about';
import { Navarasa } from './sections/navarasa';
import { Journey } from './sections/journey';
import { Drishti } from './sections/drishti';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    MarqueeDirective,
    CountUpDirective,
    SplitRevealDirective,
    InViewDirective,
    HoverSpringDirective,
    PressDirective,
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
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('kshatriya-portfolio');
  protected readonly entered = signal(false);
  protected readonly menuOpen = signal(false);

  protected readonly chapters: Chapter[] = [
    { id: 'hero', dev: '०', label: 'HERO' },
    { id: 'manifesto', dev: '१', label: 'MANIFESTO' },
    { id: 'slash', dev: '२', label: 'KSHATRA' },
    { id: 'about', dev: '३', label: 'ABOUT' },
    { id: 'numbers', dev: '४', label: 'SANKHYA' },
    { id: 'navarasa', dev: '५', label: 'NAVARASA' },
    { id: 'journey', dev: '६', label: 'BHUMI' },
    { id: 'drishti', dev: '७', label: 'DRISHTI' },
    { id: 'cta', dev: '८', label: 'INVITE' },
    { id: 'contact', dev: '९', label: 'SAMPARK' },
  ];

  protected readonly menuLinks: MenuLink[] = [
    { id: 'hero', label: 'HOME', dev: '०', index: '00' },
    { id: 'manifesto', label: 'ABOUT', dev: '१', index: '01' },
    { id: 'numbers', label: 'WORK', dev: '२', index: '02' },
    { id: 'cta', label: 'INSPO', dev: '३', index: '03' },
    { id: 'contact', label: 'CONTACT', dev: '४', index: '04' },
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

    // Lock native scroll until the user enters; Lenis takes over after.
    effect(() => {
      if (!this.isBrowser) return;
      document.documentElement.style.overflow = this.entered() ? '' : 'hidden';
    });
  }

  protected onEntered(): void {
    this.entered.set(true);
    this.scroll.init();
    void this.audio.start();
  }
}
