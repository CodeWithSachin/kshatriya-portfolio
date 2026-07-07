import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Home is prerendered at build time (SSG).
  { path: '', renderMode: RenderMode.Prerender },
  // Unknown paths render on the server per-request (404 overlay + status).
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
