---
name: Instant navigation
group: Navigation
classes: [RubyInstantNav, RubyNavCache]
selectors: []
showcase:
summary: Prefetches a route's code when its link is visible and its code and data on hover, focus or press, so clicks render at once; the Angular take on Next.js instant navigation
layer: none (no visuals)
related: [auto-skeleton, nav-menu, sidebar, link]
---

# Instant navigation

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
import { provideRubyInstantNav } from '@reazndev/ruby-ui/navigation';

providers: [provideRouter(routes), provideRubyInstantNav()];
```

Every same-origin `<a href>` in the document takes part: `routerLink`, `rubyButton` anchors, sidebar
and nav items. No per-link directive.

## Options

`provideRubyInstantNav(options)`:

| Option | Default | What it does |
|---|---|---|
| `enabled` | `true` | Start switched on. `inject(RubyInstantNav).enabled.set(false)` flips it at runtime |
| `viewport` | `true` | Load a route's code when a link to it is on screen, in idle time. Skipped under Save-Data and 2G |
| `intent` | `true` | On hover, focus or press, load the code now and run the route's `rubyPrefetch` hook |
| `hoverDelay` | `50` | Milliseconds the mouse rests on a link before it counts as intent |
| `concurrency` | `2` | Viewport loads in flight at once |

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

Services:

| Service | Members |
|---|---|
| `RubyInstantNav` | `enabled`: signal<br>`prefetch(url, { data? })`: loads the code of the routes `url` lands on (and runs their hooks with `data: true`) |
| `RubyNavCache` | `get(key, load, maxAge = 30000)`: one shared promise per key while fresh; failures are dropped<br>`invalidate(key?)` |

## Patterns

**Data on hover, page reads the same promise.** The hook and the page call the same service, and
`RubyNavCache` makes the second call free:

```ts
@Injectable({ providedIn: 'root' })
export class Users {
  private http = inject(HttpClient);
  private cache = inject(RubyNavCache);
  load(id: string) {
    return this.cache.get(`user:${id}`, () => firstValueFrom(this.http.get<User>(`/api/users/${id}`)));
  }
}

// routes
{ path: 'users/:id', loadComponent: () => import('./user-page'),
  data: { rubyPrefetch: ({ params }) => inject(Users).load(params['id']) } }
```

**Render at once, fill in.** Don't block the navigation on a resolver. Read the data in the page
with a `resource` and show the skeleton while it loads. With the hover warm-up it is often already
there:

```ts
id = input.required<string>();            // withComponentInputBinding()
user = resource({ params: () => this.id(), loader: ({ params }) => this.users.load(params) });
```

```html
<ruby-card [rubySkeleton]="user.isLoading()">…</ruby-card>
```

**Inside a page.** For heavy parts of a page, use Angular's `@defer (on viewport; prefetch on idle)`
or `prefetch on hover`. Instant navigation handles routes; `@defer` handles blocks.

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

- Matching is a simplified router match: primary outlet only, guards and redirects ignored. At
  worst it loads code for a route a guard later rejects; the router still decides the real
  navigation.
- Nested lazy routes are matched one level per load. Lazy children are found through a
  router-internal field; if a future Angular renames it, prefetching stops at that boundary
  instead of breaking.
- `rubyPrefetch` runs with the root injector; providers declared on the route are not visible to it.
- Viewport loading on a page with hundreds of links (a long sidebar) fetches many chunks in idle
  time. Mark such lists `data-ruby-prefetch="intent"` if bandwidth matters.
