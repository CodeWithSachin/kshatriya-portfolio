import { Routes } from '@angular/router';
import { NotFound } from './layout/not-found';

export const routes: Routes = [
  // The portfolio is a single scroll page rendered by App itself;
  // '' matches with no component. Anything else → themed 404 overlay.
  { path: '', pathMatch: 'full', children: [] },
  { path: '**', component: NotFound },
];
