import { ApplicationConfig, ErrorHandler, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';
import { provideGsap } from '@code_with_sachin/ngx-gsap';
import { provideMotion } from '@code_with_sachin/ngx-motion';

import { routes } from './app.routes';
import { provideAnalytics } from './core/analytics/provide-analytics';
import { AppErrorHandler } from './core/app-error-handler';
import { contentApiInterceptor } from './core/content-api.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: AppErrorHandler },
    provideRouter(
      routes,
      // 'top' — package pages are long, and without it a jump from a
      // scrolled-down page lands you halfway into the next one.
      // anchorScrolling — the router scrolls to a #fragment once the route has
      // actually rendered, which a native anchor cannot do on first load
      // because the target does not exist until hydration.
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
      // Route params arrive as component inputs (the project page reads `slug`).
      withComponentInputBinding(),
    ),
    provideHttpClient(withFetch(), withInterceptors([contentApiInterceptor])),
    provideClientHydration(),
    provideGsap(),
    provideMotion(),
    provideAnalytics(),
  ],
};
