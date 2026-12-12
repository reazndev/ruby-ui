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
  // The library merged into Icons; the redirect keeps old ?icon= links working.
  { path: 'icon-library', redirectTo: 'icons' },
  { path: 'nav-joined-tabs', redirectTo: 'nav-tabs', pathMatch: 'full' },
  { path: 'lay-notch-card', redirectTo: 'lay-card', pathMatch: 'full' },
  { path: 'ovl-alert-dialog', redirectTo: 'ovl-dialog', pathMatch: 'full' },
  { path: 'pat-error-state', redirectTo: 'fb-empty-state', pathMatch: 'full' },
  { path: 'pat-not-found', redirectTo: 'fb-empty-state', pathMatch: 'full' },
  { path: 'blk-social', redirectTo: 'media-marquee', pathMatch: 'full' },
  { path: 'nav-top-bar', redirectTo: 'blk-landing', pathMatch: 'full' },
  { path: 'pat-page-header', redirectTo: 'ex-dashboard', pathMatch: 'full' },
  { path: 'pat-empty-state', redirectTo: 'fb-empty-state', pathMatch: 'full' },
  { path: 'blk-faq', redirectTo: '/blk-landing#questions', pathMatch: 'full' },
  { path: 'disp-meta', redirectTo: 'lay-card', pathMatch: 'full' },
  { path: 'lay-bento', redirectTo: 'lay-stack', pathMatch: 'full' },
  { path: 'media-showcase-frame', redirectTo: 'data-code', pathMatch: 'full' },
  { path: '**', redirectTo: '' },
];
