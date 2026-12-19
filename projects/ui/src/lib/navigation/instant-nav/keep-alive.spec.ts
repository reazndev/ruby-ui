import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  type Route,
  RouteReuseStrategy,
  UrlSegment,
} from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { provideRubyKeepAlive, RubyRouteReuse } from '../../effects/keep-alive';

@Component({ template: '' })
class Page {}

/** A routed snapshot one level under the root, enough for the strategy's checks. */
function visit(
  route: Route,
  path: string,
  children: ActivatedRouteSnapshot[] = [],
): ActivatedRouteSnapshot {
  const root = Object.assign(new ActivatedRouteSnapshot(), {
    component: null,
    outlet: 'primary',
    url: [],
    data: {},
  });
  Object.defineProperties(root, { children: { value: [] }, pathFromRoot: { value: [root] } });
  const snap = Object.assign(new ActivatedRouteSnapshot(), {
    component: route.component ?? null,
    routeConfig: route,
    outlet: 'primary',
    url: path.split('/').map((p) => new UrlSegment(p, {})),
    data: route.data ?? {},
  });
  Object.defineProperties(snap, {
    children: { value: children },
    pathFromRoot: { value: [root, snap], writable: true },
  });
  return snap;
}

const handle = () => ({ componentRef: { destroy: vi.fn() }, route: { value: {} } });
const destroyed = (h: ReturnType<typeof handle>) => h.componentRef.destroy.mock.calls.length > 0;

describe('RubyRouteReuse keep-alive', () => {
  const a: Route = { path: 'a', component: Page };
  const b: Route = { path: 'b', component: Page };
  const c: Route = { path: 'c', component: Page };
  let reuse: RubyRouteReuse;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'requestIdleCallback'] });
    TestBed.configureTestingModule({ providers: [provideRubyKeepAlive({ max: 2 })] });
    const strategy = TestBed.inject(RouteReuseStrategy);
    if (!(strategy instanceof RubyRouteReuse)) {
      throw new Error('Missing RubyRouteReuse provider');
    }
    reuse = strategy;
  });

  afterEach(() => vi.useRealTimers());

  it('keeps a left page and hands it back on the next visit', () => {
    const h = handle();
    expect(reuse.shouldDetach(visit(a, 'a'))).toBe(true);
    reuse.store(visit(a, 'a'), h);
    expect(reuse.shouldAttach(visit(a, 'a'))).toBe(true);
    expect(reuse.retrieve(visit(a, 'a'))).toBe(h);
    reuse.store(visit(a, 'a'), null);
    expect(reuse.shouldAttach(visit(a, 'a'))).toBe(false);
  });

  it('ignores the bootstrapped app but not a routed parent when keeping a page', () => {
    const route = visit(a, 'a');
    const root = route.pathFromRoot[0];
    Object.assign(root, { component: Page });
    const h = handle();
    expect(reuse.shouldDetach(route)).toBe(true);
    reuse.store(route, h);
    expect(reuse.retrieve(visit(a, 'a'))).toBe(h);

    const child = visit(b, 'b');
    Object.assign(child, { pathFromRoot: [root, route, child] });
    expect(reuse.shouldDetach(child)).toBe(false);
  });

  it('destroys the page left longest ago beyond max, in idle time', () => {
    const [ha, hb, hc] = [handle(), handle(), handle()];
    reuse.store(visit(a, 'a'), ha);
    reuse.store(visit(b, 'b'), hb);
    reuse.store(visit(c, 'c'), hc);
    expect(reuse.shouldAttach(visit(a, 'a'))).toBe(false);
    expect(destroyed(ha)).toBe(false);
    vi.runAllTimers();
    expect(destroyed(ha)).toBe(true);
    expect(destroyed(hb) || destroyed(hc)).toBe(false);
  });

  it('skips opted-out routes and routes with child routes', () => {
    const optOut: Route = { path: 'x', component: Page, data: { rubyKeepAlive: false } };
    expect(reuse.shouldDetach(visit(optOut, 'x'))).toBe(false);
    const child = visit(b, 'b');
    expect(reuse.shouldDetach(visit(a, 'a', [child]))).toBe(false);
  });

  it('drops cached pages and does not restore a page still leaving at sign-out', () => {
    const route = visit(a, 'a');
    const old = handle();
    const leaving = handle();
    reuse.store(visit(b, 'b'), old);
    reuse.hold(route, vi.fn());
    reuse.store(route, leaving);
    reuse.clear();
    expect(destroyed(old)).toBe(true);
    reuse.release(route, leaving);
    vi.runAllTimers();
    expect(destroyed(leaving)).toBe(true);
    expect(reuse.shouldAttach(route)).toBe(false);
  });

  it('hands a held page to its taker, then keeps it once released', () => {
    const route = visit(a, 'a');
    const h = handle();
    const take = vi.fn();
    reuse.hold(route, take);
    reuse.store(route, h);
    expect(take).toHaveBeenCalledWith(h);
    expect(reuse.shouldAttach(visit(a, 'a'))).toBe(false);
    reuse.release(route, h);
    expect(reuse.retrieve(visit(a, 'a'))).toBe(h);
  });
});
