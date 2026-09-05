import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Home is prerendered at build time (SSG).
  { path: '', renderMode: RenderMode.Prerender },
  // Package docs are static too — and prerendering them proves each library's
  // render path stays DOM-free.
  { path: 'packages/qr', renderMode: RenderMode.Prerender },
  { path: 'packages/uusid', renderMode: RenderMode.Prerender },
  { path: 'packages/motion', renderMode: RenderMode.Prerender },
  { path: 'packages/gsap', renderMode: RenderMode.Prerender },
  { path: 'packages/video', renderMode: RenderMode.Prerender },
  // Unknown paths render on the server per-request (404 overlay + status).
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
