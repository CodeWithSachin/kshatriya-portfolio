import { Routes } from '@angular/router';
import { NotFound } from './layout/not-found';
import { PortfolioPage } from './portfolio-page/portfolio-page';

export const routes: Routes = [
  // Home is the primary route — loaded eagerly so there is no chunk hop before
  // the preloader can paint.
  { path: '', pathMatch: 'full', component: PortfolioPage },

  // Package docs + live demos. One lazy chunk each; the shell cross-links them.
  {
    path: 'packages',
    children: [
      {
        path: 'qr',
        title: '@code_with_sachin/ngx-style-qr — Styled QR codes for Angular',
        loadComponent: () => import('./docs/qr-docs').then((m) => m.QrDocs),
      },
      {
        path: 'uusid',
        title: '@code_with_sachin/uusid — Ultra Unique Secure ID generator',
        loadComponent: () => import('./docs/uusid-docs').then((m) => m.UusidDocs),
      },
      {
        path: 'motion',
        title: '@code_with_sachin/ngx-motion — motion.dev directives for Angular',
        loadComponent: () => import('./docs/motion-docs').then((m) => m.MotionDocs),
      },
      {
        path: 'video',
        title: '@code_with_sachin/ngx-video-js — Video.js 10 player for Angular',
        loadComponent: () => import('./docs/video-docs').then((m) => m.VideoDocs),
      },
      {
        path: 'gsap',
        title: '@code_with_sachin/ngx-gsap — GSAP + Lenis directives for Angular',
        loadComponent: () => import('./docs/gsap-docs').then((m) => m.GsapDocs),
      },
    ],
  },

  // One case-study page per project; the slug is bound to the component's input.
  {
    path: 'projects/:slug',
    loadComponent: () => import('./projects/project-page').then((m) => m.ProjectPage),
  },

  { path: '**', component: NotFound },
];
