import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';
import { provideGsap } from '@code_with_sachin/ngx-gsap';
import { provideMotion } from '@code_with_sachin/ngx-motion';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // 'top' — package pages are long, and without it a jump from a
      // scrolled-down page lands you halfway into the next one.
      // anchorScrolling — the router scrolls to a #fragment once the route has
      // actually rendered, which a native anchor cannot do on first load
      // because the target does not exist until hydration.
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
    ),
    provideClientHydration(),
    provideGsap(),
    provideMotion(),
  ],
};
