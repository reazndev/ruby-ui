---
name: View transitions
group: Effects
classes: [RubyRouteTransition, RubyTransitionName, RubyViewTransitions]
selectors: [[rubyRouteTransition], [rubyTransitionName]]
showcase: /view-transitions
summary: Animates router navigations with the browser's view transitions, sliding route content the way the user travels and morphing shared elements between pages
layer: none
related: [instant-nav, layout-transition, morphing-dialog, content-swap, tabs]
---
# View transitions

`withRubyViewTransitions()` runs Angular's router view transitions with the library's motion. Content
inside a `rubyRouteTransition` region slides in the direction of travel, and elements with the same
`rubyTransitionName` on both pages morph into each other. Without a region, the whole page cross-fades.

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
| `withRubyViewTransitions()` | Router feature. Replaces `withViewTransitions()`. The first navigation does not animate. |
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
- Instant speed and `prefers-reduced-motion` skip the transition. Browsers without view transitions
  swap with no animation.
- The live page stays interactive under the snapshots.

## Gotchas

- Names are set only during a transition, so keys may repeat across pages. Within one page, each key
  must be unique, or the browser skips the transition.
- The element the user clicked is the one that morphs. Going back to where a morph started morphs
  the same pair in reverse; other navigations morph nothing.
- Pair it with [instant-nav](instant-nav.md): the transition waits for the next page, so a route whose
  code is already loaded starts at once.
