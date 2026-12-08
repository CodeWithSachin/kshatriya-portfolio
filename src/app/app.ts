import { ViewportScroller } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { ConsentBanner } from './layout/consent-banner';

/**
 * Height of the sticky package nav, plus breathing room. The router's anchor
 * scrolling computes a raw offset and ignores `scroll-margin-top`, so a
 * fragment target would otherwise land underneath the bar.
 *
 * Keep this in step with `scroll-mt-24` on the fragment targets: the router
 * uses this offset for in-app navigation, and the browser's own jump on a cold
 * load honours only the CSS. Both need to come out at 96px.
 */
const STICKY_NAV_OFFSET = 96;

/**
 * Root shell. Nothing but the outlet — the portfolio moved to `PortfolioPage`,
 * so the preloader, Lenis init and scroll lock live with it rather than wrapping
 * every route.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ConsentBanner],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  constructor() {
    // No-ops on the server, where the scroller is the null implementation.
    inject(ViewportScroller).setOffset([0, STICKY_NAV_OFFSET]);
  }
}
