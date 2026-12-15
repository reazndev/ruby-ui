import { Route, Routes } from '@angular/router';

/** A page of the sidebar demos (vertical slide and cross-fade), shown in the demo's own outlet. */
export interface VtNavPage {
  /** Route path inside the demo's outlet; empty for the first page. */
  path: string;
  label: string;
  load: Route['loadComponent'];
}

export const VT_PANELS: VtNavPage[] = [
  { path: '', label: 'Overview', load: () => import('./screens').then((m) => m.VtOverview) },
  { path: 'members', label: 'Members', load: () => import('./screens').then((m) => m.VtMembers) },
  { path: 'billing', label: 'Billing', load: () => import('./screens').then((m) => m.VtBilling) },
];

/** One route per sidebar page in a demo's own outlet. */
const panels = (outlet: string): Routes => VT_PANELS.map((page) => ({ path: page.path, outlet, loadComponent: page.load }));

/** The demo app's pages, in tab order: siblings later in the list sit to the right. */
export const FX_VIEW_TRANSITIONS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./screens').then((m) => m.VtProjects) },
  { path: 'projects/:id', loadComponent: () => import('./screens').then((m) => m.VtProject) },
  { path: 'activity', loadComponent: () => import('./screens').then((m) => m.VtActivity) },
  { path: 'settings', loadComponent: () => import('./screens').then((m) => m.VtSettings) },
  // The morph demo's own outlet: the list by default, `grid` rearranges the same cards.
  { path: '', outlet: 'layout', loadComponent: () => import('./screens').then((m) => m.VtLayout) },
  { path: 'grid', outlet: 'layout', data: { grid: true }, loadComponent: () => import('./screens').then((m) => m.VtLayout) },
  ...panels('vertical'),
  ...panels('fade'),
];
