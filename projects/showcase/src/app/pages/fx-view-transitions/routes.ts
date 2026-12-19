import { type Routes } from '@angular/router';

/** The sidebar demos' pages (vertical slide and cross-fade), shown in each demo's own outlet. */
export const VT_PANELS = [
  { path: '', label: 'Overview' },
  { path: 'members', label: 'Members' },
  { path: 'billing', label: 'Billing' },
] as const;

/** Kept apart from VT_PANELS so the docs examples that list the pages carry no lazy imports. */
const PANEL_SCREENS = {
  '': () => import('./screens').then((m) => m.VtOverview),
  members: () => import('./screens').then((m) => m.VtMembers),
  billing: () => import('./screens').then((m) => m.VtBilling),
};

/** One route per sidebar page in a demo's own outlet. */
const panels = (outlet: string): Routes =>
  VT_PANELS.map(({ path }) => ({ path, outlet, loadComponent: PANEL_SCREENS[path] }));

/** The demo app's pages, in tab order: siblings later in the list sit to the right. */
export const FX_VIEW_TRANSITIONS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./screens').then((m) => m.VtProjects) },
  { path: 'projects/:id', loadComponent: () => import('./screens').then((m) => m.VtProject) },
  { path: 'activity', loadComponent: () => import('./screens').then((m) => m.VtActivity) },
  { path: 'settings', loadComponent: () => import('./screens').then((m) => m.VtSettings) },
  // The morph demo's own outlet: the list by default, `grid` rearranges the same cards.
  { path: '', outlet: 'layout', loadComponent: () => import('./screens').then((m) => m.VtLayout) },
  {
    path: 'grid',
    outlet: 'layout',
    data: { grid: true },
    loadComponent: () => import('./screens').then((m) => m.VtLayout),
  },
  ...panels('vertical'),
  ...panels('fade'),
];
