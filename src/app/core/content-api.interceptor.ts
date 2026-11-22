import { isPlatformServer } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import { PLATFORM_ID, inject } from '@angular/core';
import { timeout } from 'rxjs';

import { CONTENT_API, CONTENT_BACKEND } from './content.service';

/** A slow backend must not hold a server render hostage; the seed takes over. */
const SERVER_TIMEOUT_MS = 3000;
const BROWSER_TIMEOUT_MS = 10000;

/**
 * Adds the publishable API key to content reads and bounds how long they may
 * take. Requests that are not content reads pass through untouched.
 */
export const contentApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.context.get(CONTENT_API)) return next(req);

  const apikey = inject(CONTENT_BACKEND)?.publishableKey ?? '';
  const limit = isPlatformServer(inject(PLATFORM_ID)) ? SERVER_TIMEOUT_MS : BROWSER_TIMEOUT_MS;
  return next(req.clone({ setHeaders: { apikey } })).pipe(timeout(limit));
};
