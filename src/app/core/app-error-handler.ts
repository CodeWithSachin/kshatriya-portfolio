import { DOCUMENT } from '@angular/common';
import { ErrorHandler, Injectable, inject } from '@angular/core';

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

  handleError(error: unknown): void {
    console.error(error);

    const message = error instanceof Error ? error.message : String(error);
    if (!this.window || !CHUNK_FAILURE.test(message)) return;

    try {
      if (this.window.sessionStorage.getItem(RELOAD_FLAG)) return;
      this.window.sessionStorage.setItem(RELOAD_FLAG, '1');
    } catch {
      // Without storage there is no loop guard, so do not reload at all.
      return;
    }
    this.window.location.reload();
  }
}
