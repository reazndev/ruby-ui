import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, type Routes } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';

import { RubyInstantNav } from './instant-nav';
import { RubyNavCache } from './nav-cache';

@Component({ template: '' })
class TestPage {}

function setup(routes: Routes): RubyInstantNav {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  return TestBed.inject(RubyInstantNav);
}

describe('instant navigation', () => {
  it('does not send guarded or decoded path separators to a data hook', async () => {
    const rubyPrefetch = vi.fn();
    const page = { path: 'users/:id', component: TestPage, data: { rubyPrefetch } };
    const nav = setup([
      { path: 'private', canActivateChild: [() => true], children: [page] },
      page,
    ]);
    await nav.prefetch('/private/users/abc', { data: true });
    await nav.prefetch('/users/..%2F..%2Fauth%2Flogout', { data: true });
    await nav.prefetch('/users/value%3Fquery', { data: true });
    expect(rubyPrefetch).not.toHaveBeenCalled();
    await nav.prefetch('/users/abc', { data: true });
    await nav.prefetch('/users/abc', { data: true });
    expect(rubyPrefetch).toHaveBeenCalledTimes(1);
  });

  it('leaves navigation to the router if a custom matcher throws', async () => {
    const nav = setup([
      {
        matcher: () => {
          throw new Error('invalid');
        },
        children: [],
      },
    ]);
    await expect(nav.prefetch('/bad')).resolves.toBeUndefined();
  });

  it('drops stale entries without dropping a newer pending request', async () => {
    const cache = TestBed.inject(RubyNavCache);
    const old = cache.get('user', () => Promise.reject(new Error('old')), 0);
    const pending = cache.get('user', () => Promise.resolve('new'));
    await expect(old).rejects.toThrow('old');
    expect(cache.get('user', () => Promise.resolve('wrong'))).toBe(pending);
    cache.invalidate();
    expect(cache.get('user', () => Promise.resolve('next'))).not.toBe(pending);
  });
});
