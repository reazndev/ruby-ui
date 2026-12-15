---
name: View transitions
group: Effects
classes: [RubyRouteTransition, RubyTransitionName, RubyViewTransitions]
selectors: [[rubyRouteTransition], [rubyTransitionName]]
showcase: /view-transitions
summary: Page transitions for router navigations, with the browser's view transitions; route content slides the way the user travels, or every shared element morphs to its place, as when a list view becomes a grid view
layer: none
related: [instant-nav, layout-transition, morphing-dialog, content-swap, tabs]
---
# View transitions

`withRubyViewTransitions()` runs Angular's router view transitions with the library's motion. Content
inside a `rubyRouteTransition` region slides in the direction of travel, and elements with the same
`rubyTransitionName` on both pages morph into each other. A `morph` region moves every shared element
to its new place instead, and leaves still what stays put. Without a region, the whole page cross-fades.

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
| `[rubyRouteTransition]` (RubyRouteTransition) | `rubyRouteTransition: 'x' \| 'y' \| 'morph' = 'x'` |
| `[rubyTransitionName]` (RubyTransitionName) | `rubyTransitionName: string = required` |
<!-- api:end -->

## Options

| Piece | What it does |
|---|---|
| `withRubyViewTransitions()` | Router feature. Replaces `withViewTransitions()`. The first navigation does not animate. |
| `rubyRouteTransition="x" \| "y"` | Marks the element around a `<router-outlet>` whose content swaps. Its content slides along the axis; the rest of the page swaps at once. Default `x`. |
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
- Instant speed and `prefers-reduced-motion` skip the transition. Browsers without view transitions
  swap with no animation.
- The live page stays interactive under the snapshots.

## Gotchas

- Names are set only during a transition, so keys may repeat across pages. Within one page, each key
  must be unique, or the browser skips the transition.
- In an `x` or `y` region, the element the user clicked is the one that morphs. Going back to where a
  morph started morphs the same pair in reverse; other navigations morph nothing. A `morph` region
  morphs every keyed element inside it, clicked or not.
- In a `morph` region, the region keeps the size the new page gives it at once. Give it a
  `min-height` that fits both pages, or the edge below it jumps.
- Pair it with [instant-nav](instant-nav.md): the transition waits for the next page, so a route whose
  code is already loaded starts at once.
