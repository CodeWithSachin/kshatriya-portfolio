import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express, { type NextFunction, type Request, type Response } from 'express';
import { join } from 'node:path';

import vercelConfig from '../vercel.json';
import { SEED_PROJECTS } from './app/content/seed';
import { DOCS_BASE, PACKAGES, SITE } from './app/docs/packages';
import { environment } from './environments/environment';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
app.disable('x-powered-by');

/**
 * Angular v22 validates the incoming `Host` header against an allowlist
 * (SSRF protection). The allowlist is a BUILD-TIME option:
 * angular.json → build.options.security.allowedHosts
 * https://angular.dev/best-practices/security#preventing-server-side-request-forgery-ssrf
 */
const angularApp = new AngularNodeAppEngine();

/**
 * Security headers. `vercel.json` is the single source: Vercel applies it at
 * the edge (which is the only place that covers prerendered pages served from
 * the CDN), and the same list is applied here so `serve:ssr` and any plain Node
 * host answer with identical headers.
 */
const securityHeaders = vercelConfig.headers.find((rule) => rule.source === '/(.*)')?.headers ?? [];

app.use((_req, res, next) => {
  for (const { key, value } of securityHeaders) {
    res.setHeader(key, value);
  }
  next();
});

/** Liveness probe for uptime monitors. Never cached, never rendered by Angular. */
app.get('/healthz', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ status: 'ok' });
});

/** Published project slugs: from the backend when there is one, else the seed. */
async function projectSlugs(): Promise<string[]> {
  const seed = SEED_PROJECTS.map((project) => project.slug);
  if (!environment.supabaseUrl) return seed;
  try {
    const response = await fetch(
      `${environment.supabaseUrl}/rest/v1/projects?select=slug&published=eq.true&order=sort.asc`,
      {
        headers: { apikey: environment.supabasePublishableKey },
        signal: AbortSignal.timeout(3000),
      },
    );
    if (!response.ok) return seed;
    const rows = (await response.json()) as { slug: string }[];
    return rows.map((row) => row.slug);
  } catch {
    return seed;
  }
}

app.get('/sitemap.xml', async (_req, res) => {
  const paths = [
    '/',
    ...PACKAGES.map((pkg) => `${DOCS_BASE}/${pkg.route}`),
    ...(await projectSlugs()).map((slug) => `/projects/${encodeURIComponent(slug)}`),
    '/privacy',
  ];
  const body = paths
    .map((path) => `  <url><loc>${SITE}${path === '/' ? '' : path}</loc></url>`)
    .join('\n');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    );
});

/**
 * Serve static files from /browser. Only content-hashed bundles are safe to
 * cache forever; everything else (frames, images, icons) keeps a short browser
 * lifetime so a replaced file is picked up.
 */
const HASHED_ASSET = /-[A-Za-z0-9_-]{8}\.(?:js|css)$/;

app.use(
  express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders: (res, path) => {
      res.setHeader(
        'Cache-Control',
        HASHED_ASSET.test(path) ? 'public, max-age=31536000, immutable' : 'public, max-age=86400',
      );
    },
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Last resort: a render threw. Answer with a plain 500 rather than leaking a
 * stack trace or hanging the request.
 */
app.use((error: unknown, req: Request, res: Response, _next: NextFunction) => {
  console.error(`[ssr] ${req.method} ${req.url} failed`, error);
  if (res.headersSent) {
    res.end();
    return;
  }
  res
    .status(500)
    .setHeader('Cache-Control', 'no-store')
    .type('html')
    .send(
      '<!doctype html><html lang="en"><meta charset="utf-8"><title>Something went wrong</title>' +
        '<body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#0A0A0A;color:#F5EFE0;font-family:system-ui,sans-serif">' +
        '<p>Something went wrong on our side. Please try again in a moment.</p></body></html>',
    );
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) and
 * by the Vercel function in `api/index.mjs`.
 */
export const reqHandler = createNodeRequestHandler(app);
