import { DOCUMENT } from '@angular/common';
import { ErrorHandler, Injectable, inject } from '@angular/core';

import { AnalyticsService } from './analytics/analytics.service';

const RELOAD_FLAG = 'kp-chunk-reload';
const CHUNK_FAILURE =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i;

/**
 * Global error handler.
 *
 * The one failure worth recovering from automatically: a visitor holding a tab
 * open across a deploy asks for a lazy chunk whose hashed filename no longer
 * exists. A single reload picks up the new build. The flag stops a genuinely
 * broken chunk from reloading forever.
 */
@Injectable()
export class AppErrorHandler implements ErrorHandler {
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly analytics = inject(AnalyticsService);

  handleError(error: unknown): void {
    console.error(error);

    const message = error instanceof Error ? error.message : String(error);
    this.analytics.track({
      name: 'exception',
      params: { description: message.replace(/\bhttps?:\/\/\S+/g, '[url]'), fatal: false },
    });
    if (!this.window || !CHUNK_FAILURE.test(message)) return;

    try {
      if (this.window.sessionStorage.getItem(RELOAD_FLAG)) return;
      this.window.sessionStorage.setItem(RELOAD_FLAG, '1');
      this.analytics.track({ name: 'chunk_reload' });
    } catch {
      // Without storage there is no loop guard, so do not reload at all.
      return;
    }
    this.window.location.reload();
  }
}
