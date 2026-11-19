import { Routes } from '@angular/router';
import { PAGES } from './pages/registry';

export const routes: Routes = [
  ...PAGES.map((page) => ({ path: page.path, title: `${page.title} · ruby-ui`, loadComponent: page.load })),
  { path: '', pathMatch: 'full', redirectTo: PAGES[0].path },
  { path: '**', redirectTo: '' },
];
