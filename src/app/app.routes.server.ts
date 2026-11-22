import { RenderMode, ServerRoute } from '@angular/ssr';

import { environment } from '../environments/environment';

/**
 * Pages whose content comes from the backend.
 *
 * With a backend configured they render per request, and the CDN keeps each
 * response for five minutes (serving a stale copy while it refreshes), so an
 * edit in the admin panel shows up without a redeploy. Without one, the
 * content is the bundled seed and the page is prerendered at build time.
 */
const contentRoute = (path: string): ServerRoute =>
  environment.supabaseUrl
    ? {
        path,
        renderMode: RenderMode.Server,
        headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400' },
      }
    : { path, renderMode: RenderMode.Prerender };

export const serverRoutes: ServerRoute[] = [
  contentRoute(''),
  // Package docs are static — and prerendering them proves each library's
  // render path stays DOM-free.
  { path: 'packages/qr', renderMode: RenderMode.Prerender },
  { path: 'packages/uusid', renderMode: RenderMode.Prerender },
  { path: 'packages/motion', renderMode: RenderMode.Prerender },
  { path: 'packages/gsap', renderMode: RenderMode.Prerender },
  { path: 'packages/video', renderMode: RenderMode.Prerender },
  // Unknown paths render on the server per-request (404 overlay + status).
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
