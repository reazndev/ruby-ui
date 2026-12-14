---
name: View transitions
group: Effects
classes: [RubyRouteTransition, RubyTransitionName, RubyViewTransitions]
selectors: [[rubyRouteTransition], [rubyTransitionName]]
showcase: /view-transitions
summary: Animates router navigations, sliding route content the way the user travels and morphing shared elements between pages, without delaying the new page
layer: none
related: [instant-nav, layout-transition, morphing-dialog, content-swap, tabs]
---
# View transitions

`withRubyViewTransitions()` animates router navigations with the library's motion. Content inside a
`rubyRouteTransition` region slides in the direction of travel, and elements with the same
`rubyTransitionName` on both pages morph into each other. Without a region, the route content
cross-fades in place.

The new page is built the moment the router has it. An ordinary swap keeps the old page on screen as
an inert layer and animates both pages with Web Animations, so the click never waits for the browser
to capture the old page. Only a shared-element morph uses the browser's view transition.

## Use it when / not when

- Pages that are siblings, such as tabs backed by routes: they slide left and right.
- A card or row that opens into its own page, and back again.
- Content that swaps inside one component, with no route change: [content-swap](content-swap.md).
- A card that opens into a dialog on the same page: [morphing-dialog](morphing-dialog.md).
- Items that move within one page: [layout-transition](layout-transition.md).

## Quick start

```ts
import { withRubyViewTransitions, RubyViewTransitionImports } from '@reazndev/ruby-ui/effects';

provideRouter(routes, withRubyViewTransitions());
// imports: [RubyViewTransitionImports]
```

```html
<main rubyRouteTransition><router-outlet /></main>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyRouteTransition]` (RubyRouteTransition) | `rubyRouteTransition: 'x' \| 'y' = 'x'` |
| `[rubyTransitionName]` (RubyTransitionName) | `rubyTransitionName: string = required` |
<!-- api:end -->

## Options

| Piece | What it does |
|---|---|
| `withRubyViewTransitions()` | Router feature. Replaces `withViewTransitions()`. The first navigation does not animate. It provides the router's `RouteReuseStrategy` (`RubyRouteReuse`), which also runs [keep-alive](instant-nav.md#keep-alive). |
| `rubyRouteTransition="x" \| "y"` | Marks the element around a `<router-outlet>` whose content swaps. Its content slides along the axis; the rest of the page swaps at once. Default `x`. |
| `rubyTransitionName="key"` | A shared element. The element with the same key on the new page morphs from this one's box. |

Direction comes from the URLs: a deeper path goes forward and a shallower one back. Between sibling
routes, the order in the router config decides, so declare tabs left to right. Otherwise the browser's
back and forward buttons follow history order, and any other change cross-fades in place.

## Patterns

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
```

## Design advice

- Put the region around the part that changes, not the whole app shell. The nav stays still, so the
  eye follows the content.
- Use `y` for pages that read as a vertical list, `x` for everything else.
- Morph one shared element per navigation. Several at once compete.

## Accessibility and motion

- Swapped content leaves and arrives with ease-in-out over the move duration. A shared element
  eases over the morph duration.
- Travel gets a short motion blur along its axis (motion rule 3). The page itself never blurs.
- Instant speed and `prefers-reduced-motion` swap at once, with no extra work before the new page.
  The browser's own swipe-back animation also swaps at once.
- Swaps animate in every browser. A shared-element morph needs view transitions; browsers without
  them swap the morph with no animation.
- The old page is `inert` while it leaves: no clicks, no focus, hidden from screen readers. The new
  page is live from its first frame.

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
- The element the user clicked is the one that morphs. Going back to where a morph started morphs
  the same pair in reverse; other navigations morph nothing.
- Pair it with [instant-nav](instant-nav.md): the transition waits for the next page, so a route whose
  code is already loaded starts at once.
