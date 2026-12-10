import { Routes } from '@angular/router';
import { PAGES } from './pages/registry';

export const routes: Routes = [
  ...PAGES.map((page) => ({
    path: page.path,
    pathMatch: page.children ? ('prefix' as const) : ('full' as const),
    title: `${page.title} · ruby-ui`,
    loadComponent: page.load,
    children: page.children,
  })),
  { path: '**', redirectTo: '' },
];
