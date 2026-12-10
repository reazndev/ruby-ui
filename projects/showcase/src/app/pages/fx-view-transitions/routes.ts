import { Routes } from '@angular/router';

/** The demo app's pages, in tab order: siblings later in the list sit to the right. */
export const FX_VIEW_TRANSITIONS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./screens').then((m) => m.VtProjects) },
  { path: 'projects/:id', loadComponent: () => import('./screens').then((m) => m.VtProject) },
  { path: 'activity', loadComponent: () => import('./screens').then((m) => m.VtActivity) },
  { path: 'settings', loadComponent: () => import('./screens').then((m) => m.VtSettings) },
];
