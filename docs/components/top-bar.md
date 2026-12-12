---
name: Top bar
group: Navigation
classes: [RubyTopBar]
selectors: [ruby-top-bar]
showcase: /nav-top-bar
summary: Sticky floating header that hides while the user scrolls down and returns on scroll up; reach for it over long scrolling content
layer: +1 (floating pill)
related: [sidebar, navigation-menu, tabs, breadcrumbs]
---

# Top bar

A sticky pill-shaped header that floats inset from the edges and gets out of the way while the user
scrolls down, so the content gets the full screen.

## Use it when / not when

- An app or article header that should stay reachable while the content scrolls (search, account,
  notifications).
- Short pages where the header never scrolls away: a plain element is enough, or set `hideOnScroll`
  to false.
- Top links of a marketing site: [navigation-menu](navigation-menu.md).
- Navigation down an app's sections: [sidebar](sidebar.md).
- Location in a hierarchy: [breadcrumbs](breadcrumbs.md), placed in the page under the bar.

## Quick start

```ts
import { RubyButtonImports, RubyTopBar, rubyBell, rubySearch } from '@reazndev/ruby-ui';
// imports: [RubyTopBar, RubyButtonImports]

readonly rubySearch = rubySearch;
readonly rubyBell = rubyBell;
```

```html
<div #scroller class="screen">
  <ruby-top-bar [scrollTarget]="scroller">
    <nav aria-label="Main">…</nav>
    <span class="grow"></span>
    <button rubyIconButton round [icon]="rubySearch" aria-label="Search"></button>
    <button rubyIconButton round [icon]="rubyBell" aria-label="Notifications"></button>
  </ruby-top-bar>
  …content…
</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-top-bar` | `scrollTarget: HTMLElement \| null = null`<br>`hideOnScroll: boolean = true` |
<!-- api:end -->

## Options

- `scrollTarget`: the element that scrolls. Leave it empty to follow the window. Pass the
  scroller when the content scrolls inside a container.
- `hideOnScroll` (default true): on, the bar hides after scrolling down past its own height and
  comes back on any scroll up. Off, the bar is always shown.

## Patterns

```html
<!-- Page scroll: follow the window -->
<ruby-top-bar>
  <span>Ruby Labs</span>
  <button rubyIconButton round [icon]="rubyBell" aria-label="Notifications"></button>
</ruby-top-bar>

<!-- Always visible, e.g. when search lives in the bar -->
<ruby-top-bar [scrollTarget]="scroller" [hideOnScroll]="false">…</ruby-top-bar>
```

## Design advice

- Brand on the left, one to three round icon buttons on the right. Anything bigger belongs in the
  content.
- Don't stretch the bar edge to edge. It floats inset by design; a full-width bar fights that.
- Keep the bar's links in a `nav` with its own `aria-label` when there are links, so screen
  reader users get a named landmark.
- Use the bar on the page that scrolls. A header that never scrolls away doesn't need the hide
  behaviour.

## Accessibility and motion

- The host adds no role. Wrap links in `nav` yourself.
- Keyboard focus inside the bar shows it again, so a keyboard user never loses the bar while tabbing
  through content.
- Motion: the bar slides out of view on scroll down and slides back on scroll up. It hides only after
  a small amount of travel (about 6px), so small jitters don't flicker it.
- The durations follow the global speed, so nothing to configure.

## Gotchas

- `scrollTarget` must be the element that scrolls. If it isn't, the bar listens to the wrong element
  and never hides.
- The bar is sticky. Place it as the first child of the scrolling container (the showcase does), not
  inside a deeper wrapper that doesn't scroll.
- The bar hides only while the content is scrolled past the bar's own height. Short content never
  hides it.
