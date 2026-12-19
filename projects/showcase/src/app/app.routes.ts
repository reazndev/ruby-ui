import { type Route, type Routes } from '@angular/router';

import { PAGES } from './pages/registry';

export const routes: Routes = [
  ...PAGES.map(({ path, title, load, children }): Route => ({
    path,
    pathMatch: children ? 'prefix' : 'full',
    title: `${title} · ruby-ui`,
    loadComponent: load,
    children,
  })),
  { path: 'appearance', pathMatch: 'full', redirectTo: 'theme-toggle' },
  {
    path: '**',
    title: 'Page not found · ruby-ui',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
