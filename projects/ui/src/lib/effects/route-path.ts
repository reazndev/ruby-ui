import { type ActivatedRouteSnapshot, PRIMARY_OUTLET, type Route } from '@angular/router';

import { hasComponent } from './keep-alive';
import type { RubyRouteTransitionMode } from './view-transitions';

export interface Region {
  el: HTMLElement;
  /** Router level its outlet renders: 1 for an outlet in the root component. */
  level: number;
  mode: () => RubyRouteTransitionMode;
  /** Name of the outlet inside the region. */
  outlet: () => string;
}

/** The primary-outlet chain of a router state, root first. */
export function chain(root: ActivatedRouteSnapshot): ActivatedRouteSnapshot[] {
  const out: ActivatedRouteSnapshot[] = [];
  for (
    let r: ActivatedRouteSnapshot | undefined = root;
    r;
    r = r.children.find((c) => c.outlet === PRIMARY_OUTLET)
  ) {
    out.push(r);
  }
  return out;
}

export const segments = (routes: ActivatedRouteSnapshot[]): string[] =>
  routes.flatMap((r) => r.url.map((s) => s.path));
export const pathOf = (routes: ActivatedRouteSnapshot[]): string => segments(routes).join('/');
const sameLevel = (a?: ActivatedRouteSnapshot, b?: ActivatedRouteSnapshot) =>
  !!a && !!b && a.routeConfig === b.routeConfig && a.url.join('/') === b.url.join('/');

function hasLoadedRoutes(route: Route): route is Route & { _loadedRoutes: Route[] } {
  return '_loadedRoutes' in route && Array.isArray(route._loadedRoutes);
}

export function siblingIndex(
  siblings: Route[] | undefined,
  route?: ActivatedRouteSnapshot,
): number {
  const config = route?.routeConfig;
  return siblings && config ? siblings.indexOf(config) : -1;
}

/** Router-config children, including lazy children the router already loaded. */
export function childrenOf(route: Route | null | undefined, root: Route[]): Route[] | undefined {
  if (!route) {
    return root;
  }
  // `_loadedRoutes` is router-internal; without it lazy siblings simply have no order.
  const children = route.children ?? (hasLoadedRoutes(route) ? route._loadedRoutes : undefined);
  return Array.isArray(children) ? children : undefined;
}

/** Index of the first route level that differs between two chains; their length when none does. */
export function firstChange(
  before: ActivatedRouteSnapshot[],
  after: ActivatedRouteSnapshot[],
): number {
  let level = 1;
  while (level < Math.max(before.length, after.length) && sameLevel(before[level], after[level])) {
    level++;
  }
  return level;
}

/** The route a region's outlet renders, in a router state. */
export const outletOf = (
  root: ActivatedRouteSnapshot,
  r: Region,
): ActivatedRouteSnapshot | undefined =>
  chain(root)[r.level - 1]?.children.find((c) => c.outlet === r.outlet());

/** The routes down to what a region shows: the primary chain, or through the region's named outlet. */
export function pathTo(root: ActivatedRouteSnapshot, region?: Region): ActivatedRouteSnapshot[] {
  if (!region || region.outlet() === PRIMARY_OUTLET) {
    return chain(root);
  }
  const inside = outletOf(root, region);
  return [...chain(root).slice(0, region.level), ...(inside ? chain(inside) : [])];
}

export function detachable(
  before: ActivatedRouteSnapshot[],
  after: ActivatedRouteSnapshot[],
  level: number,
): ActivatedRouteSnapshot | undefined {
  const leaving = before.slice(level).find((r) => r.component);
  if (
    !leaving ||
    leaving.children.some(hasComponent) ||
    before[level]?.routeConfig === after[level]?.routeConfig
  ) {
    return undefined;
  }
  return leaving;
}

/** A route subtree as text, to tell whether a named outlet's content changed. */
export const subtree = (r?: ActivatedRouteSnapshot): string =>
  r
    ? `${String(r.routeConfig?.path)}/${r.url.join('/')}(${r.children.map(subtree).join(',')})`
    : '';
