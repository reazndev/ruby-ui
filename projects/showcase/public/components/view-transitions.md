---
name: View transitions
group: Effects
classes: [RubyRouteTransition, RubyTransitionName, RubyViewTransitions]
selectors: [[rubyRouteTransition], [rubyTransitionName]]
showcase: /view-transitions
summary: Animates router navigations, sliding route content the way the user travels, morphing shared elements between pages, or moving every shared element to its place as when a list view becomes a grid view, without delaying ordinary swaps
layer: none
related: [instant-nav, layout-transition, morphing-dialog, content-swap, tabs]
---
# View transitions

## Example structure

```text
div rubyShape rubyLayer
  header
    b
    nav
      a rubyButton
  main rubyRouteTransition
    router-outlet
```

`withRubyViewTransitions()` animates router navigations with the library's motion. Content inside a
`rubyRouteTransition` region slides in the direction of travel, and elements with the same
`rubyTransitionName` on both pages morph into each other. A `morph` region moves every shared element
to its new place instead, and leaves still what stays put. Without a region, the route content
cross-fades in place.

The new page is built the moment the router has it. An ordinary swap keeps the old page on screen as
an inert layer and animates both pages with Web Animations, so the click never waits for the browser
to capture the old page. Shared-element morphs, `morph` regions and named outlets use the browser's
view transition.

## Use it when / not when

- Page transitions between routes. Pages that are siblings, such as tabs backed by routes, slide
  left and right.
- A card or row that opens into its own page, and back again.
- Two routes that show the same items arranged differently, such as a list view and a grid view, or
  a board and a table: `morph`.
- Content that swaps inside one component, with no route change: [content-swap](content-swap.md).
- A card that opens into a dialog on the same page: [morphing-dialog](morphing-dialog.md).
- Items that move within one page: [layout-transition](layout-transition.md).

## Which mode

| The two pages | Mode | Why |
|---|---|---|
| Siblings side by side, such as tabs | `rubyRouteTransition` (`x`) | The content travels the way the tabs are laid out |
| Steps or sections that read top to bottom, such as a sidebar list | `rubyRouteTransition="y"` | The content travels the way the list reads |
| The same items in another arrangement | `rubyRouteTransition="morph"` | Each item travels to its new place, so the eye keeps track of it |
| Unrelated pages, or a change outside any region | no region | A cross-fade in place says "new page" without implying a direction |
| One item that opens into its own page | `x` or `y`, and `rubyTransitionName` on the item | Only the item the user clicked travels |

## When morph is worth it

Morph pays off when most of what is on screen survives the navigation and only its arrangement
changes. The user sees each thing move, so they never have to find it again.

- List and grid, or compact and comfortable density, of the same items.
- Sort, group or filter results that live in the URL, when most items stay.
- A board and a table of the same records.
- A dashboard and one widget expanded into its own page, with the other widgets kept.

Skip it when:

- The pages share little: nothing to track, so slide (`x` or `y`) or cross-fade.
- The change happens on one page with no route change: [layout-transition](layout-transition.md).
- Most items leave or arrive: a filter that empties the list reads better as a cross-fade.
- More than about 50 keyed elements would be on screen. Each is captured on its own; key the
  visible ones only.

## What each page needs for morph

- Register `withRubyViewTransitions()` once, in `provideRouter`.
- Both pages render in the same outlet, and that outlet sits inside the
  `rubyRouteTransition="morph"` element. A named outlet works.
- Every element that appears on both pages carries `rubyTransitionName` with the same key on both.
  Build keys from stable ids, such as `card-{{ item.id }}`, never from indexes, or items swap
  places.
- Each key is unique within a page. A duplicate makes the browser skip the whole transition.
- Key the things the eye follows: cards, rows, the page header, avatars, images. Leave the page body
  unkeyed; it cross-fades.
- Start both versions of an element the same way at the top left, such as icon then title. Content
  keeps its real size while the box reshapes, so a shared start reads as one thing changing shape.
- Give the region a `min-height` that fits both pages, so the edge below it does not jump.
- Links that only rearrange the current view, such as a list and grid toggle, take
  `scroll="manual"`. Otherwise the router scrolls to the top and the user misses the motion.

## Quick start

```ts
import { provideRouter, RouterOutlet } from '@angular/router';
import { withRubyViewTransitions, RubyViewTransitionImports } from '@reazndev/ruby-ui/effects';

provideRouter(routes, withRubyViewTransitions());
// imports: [RubyViewTransitionImports, RouterOutlet]
```

```html
<main rubyRouteTransition><router-outlet /></main>
```

Set the app-wide options in `provideRuby({ transitions })` (see
[configuration.md](../configuration.md)):

```ts
import { provideRuby } from '@reazndev/ruby-ui';

provideRuby({ transitions: { enabled: true, defaultAxis: 'x', shift: 24 } })
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyRouteTransition]` (RubyRouteTransition) | `rubyRouteTransition: 'x' \| 'y' \| 'morph' = 'x' (or the app's provideRuby transitions.defaultAxis)` |
| `[rubyTransitionName]` (RubyTransitionName) | `rubyTransitionName: string = required` |
<!-- api:end -->

## Options

| Piece | What it does |
|---|---|
| `withRubyViewTransitions(options?)` | Router feature. Replaces `withViewTransitions()`. The first navigation does not animate. Its options (`enabled`, `defaultAxis`, `shift`) default to `provideRuby({ transitions })` and win over it. It provides the router's `RouteReuseStrategy` (`RubyRouteReuse`), which also runs [keep-alive](instant-nav.md#keep-alive). |
| `rubyRouteTransition="x" \| "y"` | Marks the element around a `<router-outlet>` whose content swaps. Its content slides along the axis; the rest of the page swaps at once. Unset, `transitions.defaultAxis` decides, else `x`. |
| `rubyRouteTransition="morph"` | The region's content does not slide. Every `rubyTransitionName` element in it travels to the element with the same key on the new page, one in the same place stays still, and the rest cross-fades in place. |
| `rubyTransitionName="key"` | A shared element. The element with the same key on the new page morphs from this one's box. |

Direction comes from the URLs: a deeper path goes forward and a shallower one back. Between sibling
routes, the order in the router config decides, so declare tabs left to right. Otherwise the browser's
back and forward buttons follow history order, and any other change cross-fades in place.

In a `morph` region, an element that changes shape, such as a list row that becomes a grid tile, keeps
its content at full size. Its box reshapes around the content, and its old and new looks cross-fade
quickly.

A region can wrap a named outlet (`<router-outlet name="…" />`). It moves when only that outlet's
routes change, and its direction follows that outlet's routes; when the primary routes change too,
the primary region moves. A named outlet with no region around it cross-fades the page.

## Patterns

```ts
import { RouterLink } from '@angular/router';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RouterLink, RubyButtonImports]
```

```html
<!-- Tabs backed by child routes: siblings slide left and right -->
<nav>
  <a rubyButton routerLink="projects">Projects</a>
  <a rubyButton routerLink="activity">Activity</a>
</nav>
<div rubyRouteTransition><router-outlet /></div>

<!-- A card that opens into its detail page; the detail's header carries the same key -->
@for (p of projects; track p.id) {
  <a rubyTransitionName="project-{{ p.id }}" [routerLink]="p.id">{{ p.name }}</a>
}
<header rubyTransitionName="project-{{ project.id }}">{{ project.name }}</header>

<!-- The same items in another layout: each card moves to its new place, the heading stays still -->
<div rubyRouteTransition="morph"><router-outlet /></div>
<h3 rubyTransitionName="heading">{{ projects.length }} projects</h3>
@for (p of projects; track p.id) {
  <div rubyTransitionName="card-{{ p.id }}">{{ p.name }}</div>
}
```

## Design advice

- Put the region around the part that changes, not the whole app shell. The nav stays still, so the
  eye follows the content.
- Use `y` for pages that read as a vertical list, `x` for everything else.
- With `x` or `y`, morph one shared element per navigation. Several at once compete with the slide.
- Use `morph` when the new page rearranges the same things, such as a list and a grid of the same
  items. Key every element that appears on both pages; leave the rest unkeyed so it fades.

## Accessibility and motion

- Swapped content leaves and arrives with ease-in-out over the move duration. A shared element
  eases over the morph duration.
- Travel gets a short motion blur along its axis (motion rule 3). An element that stays put does
  not blur, and the page itself never blurs.
- Instant speed and `prefers-reduced-motion` swap at once, with no extra work before the new page.
  The browser's own swipe-back animation also swaps at once.
- Swaps animate in every browser. Morphs need view transitions; browsers without them swap a morph
  with no animation.
- The old page is `inert` while it leaves: no clicks, no focus, hidden from screen readers. The new
  page is live from its first frame. During a view transition the live page stays interactive under
  the snapshots.

## Gotchas

- The old page is destroyed after it has left, in idle time, so its `ngOnDestroy` runs a few hundred
  milliseconds after the new page's constructor. Don't hand shared state from one page to the next
  through `ngOnDestroy`; use the router's events.
- For a slide, the routed component's host must be a block (`:host { display: block }` or flex).
  An inline host cross-fades but can't move.
- While the old page leaves, both pages are in the document, so their element ids repeat for a
  moment. `getElementById` finds the new page's element first.
- These navigations still use a view transition, because the old page can't stay on screen on its
  own: a shared-element morph, a page with child routes leaving, and a route that stays and only
  changes its params (`/projects/a` to `/projects/b`). With another `RouteReuseStrategy` provided
  after it, every navigation uses one.

- Names are set only during a transition, so keys may repeat across pages. Within one page, each key
  must be unique, or the browser skips the transition.
- In an `x` or `y` region, the element the user clicked is the one that morphs. Going back to where a
  morph started morphs the same pair in reverse; other navigations morph nothing. A `morph` region
  morphs every keyed element inside it, clicked or not.
- In a `morph` region, the region keeps the size the new page gives it at once. Give it a
  `min-height` that fits both pages, or the edge below it jumps.
- Pair it with [instant-nav](instant-nav.md): the transition waits for the next page, so a route whose
  code is already loaded starts at once.

## Complete example

```ts
import { Component, computed, inject } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyViewTransitionImports } from '@reazndev/ruby-ui/effects';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import {
  RouterLink,
  RouterOutlet,
  ActivatedRoute,
  NavigationEnd,
  PRIMARY_OUTLET,
  Router,
} from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';

const TABS = [
  { label: 'Projects', path: '' },
  { label: 'Activity', path: 'activity' },
  { label: 'Settings', path: 'settings' },
];

@Component({
  selector: 'app-example',
  imports: [
    RubyButtonImports,
    RubyViewTransitionImports,
    RubyLayer,
    RubyShape,
    RouterLink,
    RouterOutlet,
  ],
  templateUrl: './example.html',
})
export class Example {
  protected readonly tabs = TABS;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );
  private readonly primaryPage = this.outletPath(PRIMARY_OUTLET);
  protected readonly activeTab = computed(
    () => TABS.find((t) => t.path !== '' && this.primaryPage() === t.path) ?? TABS[0],
  );
  private outletPath(outlet: string) {
    return computed(() => {
      this.url();
      return this.route.snapshot.children.find((c) => c.outlet === outlet)?.url.join('/') ?? '';
    });
  }
}
```

```html
<div
  class="app"
  rubyShape
  rubyLayer="-1"
>
  <header class="top">
    <b class="brand">Ruby Labs</b>
    <nav
      class="bar"
      aria-label="Demo app"
    >
      @for (tab of tabs; track tab.path) {
        <a
          rubyButton
          size="sm"
          [variant]="tab === activeTab() ? 'secondary' : 'ghost'"
          scroll="manual"
          [routerLink]="[{ outlets: { primary: tab.path ? [tab.path] : [] } }]"
          [attr.aria-current]="tab === activeTab() ? 'page' : null"
          >{{ tab.label }}</a
        >
      }
    </nav>
  </header>
  <main
    #view1
    class="view"
    rubyRouteTransition
  >
    <router-outlet (activate)="view1.scrollTop = 0" />
  </main>
</div>
```
