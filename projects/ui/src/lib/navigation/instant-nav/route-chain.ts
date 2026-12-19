import {
  defaultUrlMatcher,
  PRIMARY_OUTLET,
  type Route,
  type Routes,
  type UrlSegment,
  type UrlSegmentGroup,
} from '@angular/router';

interface Hit {
  route: Route;
  params: Record<string, string>;
}

function isRouteList(value: unknown): value is Routes {
  return (
    Array.isArray(value) &&
    value.every((child: unknown) => child !== null && typeof child === 'object')
  );
}

export function guarded({ route }: Hit): boolean {
  return [route.canActivate, route.canActivateChild, route.canMatch, route.canLoad].some(
    (guards) => (guards?.length ?? 0) > 0,
  );
}

// A decoded path parameter must not turn into another path or a query in the hook's URL.
export function safeSegments({ params }: Hit): boolean {
  return Object.values(params).every((value) => !/[/\\?#]|^\.{1,2}$/.test(value));
}

/** Router-config children, including lazy children the router already loaded. */
function childrenOf(route: Route): Routes | undefined {
  // `_loadedRoutes` is router-internal; without it matching stops at a lazy boundary, which only
  // means deeper routes are not prefetched.
  if (route.children) {
    return route.children;
  }
  if (!('_loadedRoutes' in route)) {
    return undefined;
  }
  const routes = route._loadedRoutes;
  return isRouteList(routes) ? routes : undefined;
}

function matchRoute(
  route: Route,
  segments: UrlSegment[],
  group: UrlSegmentGroup,
): { consumed: number; params: Record<string, string> } | null {
  if (route.path === '' && !route.matcher) {
    if (route.pathMatch === 'full' && (group.hasChildren() || segments.length > 0)) {
      return null;
    }
    return { consumed: 0, params: {} };
  }
  if (route.path == null && !route.matcher) {
    return null;
  }
  const res = (route.matcher ?? defaultUrlMatcher)(segments, group, route);
  if (!res) {
    return null;
  }
  const params: Record<string, string> = {};
  for (const [name, seg] of Object.entries(res.posParams ?? {})) {
    params[name] = seg.path;
  }
  return { consumed: res.consumed.length, params };
}

/**
 * The primary-outlet route chain a URL lands on. A simplified recognizer: no guards, no
 * redirects, no named outlets. Good enough to pick which code to warm up; the router still decides
 * the real navigation.
 */
export function matchChain(
  routes: Routes,
  segments: UrlSegment[],
  group: UrlSegmentGroup,
): Hit[] | null {
  for (const route of routes) {
    if ((route.outlet ?? PRIMARY_OUTLET) !== PRIMARY_OUTLET || route.redirectTo !== undefined) {
      continue;
    }
    const m = matchRoute(route, segments, group);
    if (!m) {
      continue;
    }
    const rest = segments.slice(m.consumed);
    const hit = { route, params: m.params };
    const children = childrenOf(route);
    if (children) {
      const sub = matchChain(children, rest, group);
      if (sub) {
        return [hit, ...sub];
      }
      continue;
    }
    // Lazy children not loaded yet: load this level, then match deeper.
    if (route.loadChildren || rest.length === 0) {
      return [hit];
    }
  }
  return null;
}
