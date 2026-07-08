/**
 * Vercel serverless entry — delegates every non-static request to the
 * Angular SSR request handler built by `ng build` (see src/server.ts).
 * Static assets + the prerendered "/" are served from the CDN first;
 * this function handles the rest (unknown paths → themed 404, status 404).
 */
export { reqHandler as default } from '../dist/kshatriya-portfolio/server/server.mjs';
