import { Component, afterNextRender, inject, signal } from '@angular/core';
import { CountUpDirective, MarqueeDirective, ScrollService, SplitRevealDirective } from 'ngx-gsap';
import { HoverSpringDirective, InViewDirective, PressDirective } from 'ngx-motion';

@Component({
  selector: 'app-root',
  imports: [
    MarqueeDirective,
    CountUpDirective,
    SplitRevealDirective,
    InViewDirective,
    HoverSpringDirective,
    PressDirective,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('kshatriya-portfolio');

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

  constructor() {
    afterNextRender(() => this.scroll.init());
  }
}
