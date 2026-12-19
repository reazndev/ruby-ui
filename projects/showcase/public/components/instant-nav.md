---
name: Instant navigation
group: Navigation
classes: [RubyInstantNav, RubyNavCache, RubyRouteReuse]
selectors: []
showcase:
summary: Prefetches a route's code when its link is visible and its code and data on hover, focus or press, so clicks render at once; the Angular take on Next.js instant navigation
layer: none (no visuals)
related: [auto-skeleton, navigation-menu, sidebar, link]
---

# Instant navigation

## Example structure

```text
a
router-outlet
```

`provideRubyInstantNav()` loads the lazy code of a route before the user clicks a link to it, and can
warm the route's data too. The click then renders the page right away, and `[rubySkeleton]` covers
whatever data is still on its way. It is optional and on by default once provided.

## Use it when / not when

- Any app with lazy routes (`loadComponent`, `loadChildren`). This is the default; the showcase uses it.
- Not needed when every route is eager: there is no code to fetch.
- It replaces `withPreloading(...)`. Don't use both: with another strategy provided after it, it
  switches itself off and warns in dev mode.

## Quick start

```ts
import { provideRouter } from '@angular/router';
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyInstantNav } from '@reazndev/ruby-ui/navigation';

providers: [provideRouter(routes), provideRuby({}, withRubyInstantNav())];
```

`provideRubyInstantNav()` on its own does the same. See [configuration.md](../configuration.md)
for the whole app setup in one call.

Every same-origin `<a href>` in the document takes part: `routerLink`, `rubyButton` anchors, sidebar
and nav items. No per-link directive.

## Options

`withRubyInstantNav(options)` or `provideRubyInstantNav(options)`:

| Option | Default | What it does |
|---|---|---|
| `enabled` | `true` | Start switched on. `inject(RubyInstantNav).enabled.set(false)` flips it at runtime |
| `viewport` | `true` | Load a route's code when a link to it is on screen, in idle time. Skipped under Save-Data and 2G |
| `intent` | `true` | On hover, focus or press, load the code now and run the route's `rubyPrefetch` hook |
| `hoverDelay` | `50` | Milliseconds the mouse rests on a link before it counts as intent |
| `concurrency` | `2` | Viewport loads in flight at once |
| `cacheMaxAge` | `30_000` | Milliseconds `RubyNavCache` keeps an entry when a call passes no `maxAge` |

Per link or per region, on the link or any ancestor:

| Attribute | What it does |
|---|---|
| `data-ruby-prefetch="intent"` | Only on hover, focus and press; no viewport loading. Use it on long link lists |
| `data-ruby-prefetch="off"` | Never prefetch |

Per route, in `data`:

| Key | What it does |
|---|---|
| `rubyPrefetch: (ctx) => …` | Runs on intent, in an injection context, with `{ url, params, queryParams }`. Warm a cache the page reads too |
| `rubyPrefetch: false` | Never prefetch this route |

## API

Import `RubyPrefetchFn` and `RubyPrefetchContext` from `@reazndev/ruby-ui/navigation`.
The hook receives the serialized URL, route parameters from the matched chain and query
parameters. Hooks may return a promise. The router does not wait for it.

| Service | Members |
|---|---|
| `RubyInstantNav` | `enabled`: signal<br>`prefetch(url, { data? })`: loads the code of the routes `url` lands on (and runs their hooks with `data: true`) |
| `RubyRouteReuse` | `clear()` destroys cached pages and prevents pending page exits from entering the cache |
| `RubyNavCache` | `get(key, load, maxAge = cacheMaxAge)`: one shared promise per key while fresh; failures are dropped<br>`invalidate(key?)` |

## Patterns

**Data on hover, page reads the same promise.** The hook and the page call the same service, and
`RubyNavCache` makes the second call free:

```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { RubyNavCache, RubyPrefetchFn } from '@reazndev/ruby-ui/navigation';

interface User { id: string; name: string }

@Injectable({ providedIn: 'root' })
export class Users {
  private http = inject(HttpClient);
  private cache = inject(RubyNavCache);
  load(id: string) {
    return this.cache.get(`user:${id}`, () => firstValueFrom(this.http.get<User>(`/api/users/${encodeURIComponent(id)}`)));
  }
}

const prefetchUser = (({ params }) => inject(Users).load(params['id'])) satisfies RubyPrefetchFn;
export const userRoute = {
  path: 'users/:id',
  loadComponent: () => import('./user-page'),
  data: { rubyPrefetch: prefetchUser },
};
```

**Render at once, fill in.** Don't block the navigation on a resolver. Read the data in the page
with a `resource` and show the skeleton while it loads. With the hover warm-up it is often already
there:

```ts
import { inject, input, resource } from '@angular/core';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { Users } from './users';
// imports: [RubyCardImports, RubyAutoSkeleton]

private readonly users = inject(Users);
id = input.required<string>();            // withComponentInputBinding()
user = resource({ params: () => this.id(), loader: ({ params }) => this.users.load(params) });
```

```html
<ruby-card [rubySkeleton]="user.isLoading()">…</ruby-card>
```

**Inside a page.** For heavy parts of a page, use Angular's `@defer (on viewport; prefetch on idle)`
or `prefetch on hover`. Instant navigation handles routes; `@defer` handles blocks.

## Keep-alive

`provideRubyKeepAlive()` keeps the last pages you left built. Going back to one re-attaches its DOM
instead of rendering it again, with its state intact: open tabs, typed text, expanded rows. It skips
creating the component again, not the browser's work: the page is still styled and laid out again.

```ts
import { provideRouter } from '@angular/router';
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyInstantNav, withRubyKeepAlive } from '@reazndev/ruby-ui/navigation';

providers: [provideRouter(routes), provideRuby({}, withRubyInstantNav(), withRubyKeepAlive())];
```

`provideRubyKeepAlive()` on its own does the same.

| Option or key | Default | What it does |
|---|---|---|
| `max` | `5` | Pages kept at most. The page left longest ago is destroyed first, in idle time |
| `data: { rubyKeepAlive: false }` | | Rebuild this route on every visit |

It provides the router's `RouteReuseStrategy` (`RubyRouteReuse`), the same one
[view transitions](view-transitions.md) use, so don't provide another. It keeps a page per URL path:
`/projects/a` and `/projects/b` are kept apart, and a kept page gets new query params through its
`ActivatedRoute`. Only pages rendered straight into the app's outlet and without child routes are
kept; nested routes are rebuilt as before. The bootstrapped app shell is not a routed parent and
does not disqualify its top-level pages.

Inject `RubyRouteReuse` and `RubyNavCache` when creating the component. After navigating to the
sign-out page, call `clear()` on the reuse strategy and `invalidate()` on the cache.
This drops detached views and cached data. Disable keep-alive on sensitive routes.
Query parameters alone do not separate sessions.

While a page is detached:

- Its view is out of change detection, and `ngOnDestroy` has not run. Signals it reads update it
  when it comes back.
- Timers, intervals and subscriptions it started keep running. Stop polling in a page you keep, or
  mark its route `rubyKeepAlive: false`.
- Listeners on `window` or a scroll container keep firing, against a page that is not in the
  document. Library components only do harmless work there; check your own.
- Loops that pause off screen (canvases, marquees) pause, because the page is not in the document.
- The router restores the scroll position on back and forward, and scrolls to the top on a link, as
  for any page. The page title comes from the route, as before.

## How close to Next.js

| Next.js | Here |
|---|---|
| Prefetch route code for links in view | Same (`viewport`), in idle time, throttled |
| Prefetch on hover | Same, plus focus and press (`intent`) |
| Partial prefetching / cached static shell | The page component's code is the shell. It renders at once and `[rubySkeleton]` covers the dynamic parts |
| Prefetch route data (RSC payload) | Opt-in per route with `rubyPrefetch` and `RubyNavCache` |
| Server-rendered shell streamed from the edge | Not covered: the showcase is client-rendered. With `@angular/ssr`, prerendered routes come close |

Measured in the showcase dev server with 400ms added latency: from click to the new page went from
about 865ms cold to about 90ms when prefetched.

## Accessibility and motion

No visuals and no motion of its own. Focusing a link with the keyboard prefetches it like hover does.

## Gotchas

- Matching follows the primary outlet. It skips redirects and can load code before guards run.
  Data hooks skip guarded chains and path parameters containing separators, query or fragment
  markers, or dot segments. Validate identifiers and encode each segment. Use read-only requests
  and authorize them on the server. A hover or focus can run a hook without navigation.
- Nested lazy routes are matched one level per load. Lazy children are found through a
  router-internal field; if a future Angular renames it, prefetching stops at that boundary
  instead of breaking.
- `rubyPrefetch` runs with the root injector; providers declared on the route are not visible to it.
- Keep-alive needs to be the app's only `RouteReuseStrategy`. A strategy provided after it wins, and
  keep-alive stays off.
- Viewport loading on a page with hundreds of links (a long sidebar) fetches many chunks in idle
  time. Mark such lists `data-ruby-prefetch="intent"` if bandwidth matters.

## Complete example

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouterLink, RouterOutlet, provideRouter } from '@angular/router';
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyInstantNav } from '@reazndev/ruby-ui/navigation';

@Component({
  selector: 'app-pricing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<h1>Pricing</h1>',
})
class Pricing {}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './example.html',
})
export class Example {}

bootstrapApplication(Example, {
  providers: [
    provideRouter([{ path: 'pricing', component: Pricing }]),
    provideRuby({}, withRubyInstantNav()),
  ],
});
```

```html
<a routerLink="/pricing">Pricing</a>
<router-outlet />
```
