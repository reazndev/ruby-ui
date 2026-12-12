---
name: Mobile tab bar
group: Navigation
classes: [RubyTabBar]
selectors: [ruby-tab-bar]
showcase: /nav-tab-bar
summary: Bottom bar of three to five top-level places for a phone app; reach for it when the app has a few main screens and no sidebar
layer: "+1 (float bar), −1 (pill behind the active icon)"
related: [tabs, sidebar, top-bar, navigation-menu]
---

# Mobile tab bar

A bottom bar with three to five destinations for phone layouts. The active destination's icon sits on
a sliding pill, and each item has a label.

## Use it when / not when

- A phone app with three to five main screens the user moves between constantly (Home, Search,
  Messages, Profile).
- Wider screens: [sidebar](sidebar.md) or [top-bar](top-bar.md) with [navigation-menu](navigation-menu.md).
- Views of one page: [tabs](tabs.md).
- More than five destinations: group them in a sidebar drawer.

## Quick start

```ts
import { RubyTabBar, RubyTabBarItem, rubyBell, rubyHouse, rubySearch } from '@reazndev/ruby-ui';
// imports: [RubyTabBar]

readonly tab = signal('home');
readonly destinations: RubyTabBarItem[] = [
  { value: 'home', label: 'Home', icon: rubyHouse },
  { value: 'search', label: 'Search', icon: rubySearch },
  { value: 'alerts', label: 'Alerts', icon: rubyBell, badge: 3 },
];
```

```html
<ruby-tab-bar [items]="destinations" [(value)]="tab" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-tab-bar` | `items: readonly RubyTabBarItem[] = required`<br>`label: string = 'Main'`<br>from primitive: value<br>outputs from primitive: (valueChange) |
<!-- api:end -->

## Options

- `items`: the destinations. Each has a `value`, a `label`, an `icon` and an optional `badge`.
- `value` (two-way): the selected destination. It matches an item's `value`.
- `label` (default `Main`): names the bar for screen readers.
- `badge`: a count shown on the icon. Zero or no badge shows nothing.

## Patterns

```html
<!-- Bar at the bottom of a phone screen: the parent places it -->
<div class="app">
  <main class="screen">
    @switch (tab()) {
      @case ('home') { <app-home /> }
      @case ('search') { <app-search /> }
      @default { <app-alerts /> }
    }
  </main>
  <ruby-tab-bar [items]="destinations" [(value)]="tab" label="Main" />
</div>
```

```css
/* In the parent: a column, full height of the phone screen */
.app { display: flex; flex-direction: column; height: 100dvh; }
.screen { flex: 1; min-height: 0; overflow: auto; }
```

## Design advice

- Three to five items. Fewer looks empty; more squeezes the labels.
- One word per label, with the matching icon style on every item.
- Use a badge for unread counts only, and drop it to zero when the user has seen the screen.
- Don't put a second bar on the same screen.

## Accessibility and motion

- The bar is a tab list: arrow keys, Home and End move between items; the selected item is marked.
- The bar has a label (`label`, "Main" by default). A badge adds its count to the item's name, so
  "Alerts (3)" is read out.
- Motion: the pill slides behind the selected icon. The hover pill follows the pointer to the
  nearest item, so there are no dead zones between items. A pressed item darkens its icon well, and
  a badge pops in and out. Long labels fade out at the edge instead of ending in "…".

## Gotchas

- The bar doesn't position itself. It has no fixed or sticky position; the parent puts it at the
  bottom (see the pattern above).
- The bar doesn't render screens. Switch the content yourself from `tab()`.
- A `value` that matches no item selects nothing. When you remove an item (the showcase drops items
  to fit 3, 4 or 5), reset `value` to an item that is still shown.
- `icon` is required on every item.
