---
name: Lazy
group: Layout and surfaces
classes: [RubyLazy]
selectors: [[rubyLazy]]
showcase:
summary: A structural directive that builds content below the first screen after the page paints; reach for it on long pages that open slowly
layer: none
related: [section, auto-skeleton, instant-nav]
---

# Lazy

## Example structure

```text
section
  h2
  p
```

A structural directive that creates its template later. Content on screen when the page opens
renders before the first paint. The rest renders top to bottom in short tasks after it, and content
you scroll near renders first.

## Use it when / not when

- A long page whose sections below the first screen cost more to build than the first screen:
  wrap each of those sections' bodies in `*rubyLazy`. Every showcase page does this.
- Content that waits for data: [auto skeleton](auto-skeleton.md). Lazy only spreads out the work
  of building templates that can render now.
- Content the user opens, such as a tab panel, a dialog or a collapsed section: those already
  render on demand.
- The first screen of a page: it would render at once anyway, so the directive only adds a step.

## Quick start

```ts
import { RubyLazy } from '@reazndev/ruby-ui/layout';
// imports: [RubyLazy]
```

```html
<section>
  <h2>Pricing</h2>
  <ng-container *rubyLazy>
    <app-price-table />
  </ng-container>
</section>
```

Keep headings and anchor targets outside the directive, so a table of contents and `#fragment`
links find them before the content renders.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyLazy]` | `rubyLazy: number = 0`<br>`rubyLazyKey: string = ''` |
<!-- api:end -->

## Options

| Input | Values, default | Meaning |
|---|---|---|
| `rubyLazy` | px, `0` (default) | Height the placeholder reserves until the content has been measured once |
| `rubyLazyKey` | a string, `''` (default) | The key the measured height is remembered under. Empty uses the page path and the template's place on the page |

```html
<!-- An estimate, and a key for a template that appears on pages sharing a path -->
<section *rubyLazy="480; key: 'pricing'">…</section>
```

## How it renders

1. During the change detection that creates the page, each placeholder takes its height. Right
   after it, in the same layout the library's other measurements read, each placeholder on screen
   renders at once, together with the lazy content nested in it, before the first paint.
2. With a `#fragment` in the URL, everything above the target, the target itself and one screen
   below it render before the router scrolls there.
3. The rest render after the first paint in short tasks that stop after 5ms: placeholders on
   screen first, then those within one screen of it, then top to bottom. Lazy content nested in a
   unit renders with it.
4. Each rendered unit's height is kept up to date while it is on the page and remembered for the
   session. On a later visit the placeholder reserves that height, so scroll restoration lands
   where you left.

## Accessibility and motion

- Placeholders are `aria-hidden` and empty. Text that has not rendered yet is missing from find in
  page and from screen readers for that moment, usually a few hundred milliseconds.
- Content that renders while its placeholder is on screen fades in over the enter duration with
  `--ease-out`. At Instant speed it appears at once. Content rendered before the first paint or
  off screen does not animate.

## Gotchas

- The structural directive creates its own scope: a `#ref` declared inside it cannot be read from
  outside, and `viewChild` finds it only after it renders.
- Placeholders take `width: 100%` and opt out of scroll anchoring, so the browser anchors on real
  content while units above the screen render.
- Without a `key`, heights are remembered by the order units register on the page. Give a `key` to
  a unit that only appears once data arrives, so it does not shift the others' order.
- Screenshots and tests that capture a whole page should wait until no `ruby-lazy-placeholder`
  element is left.
- On the server, and in browsers without IntersectionObserver, the template renders at once.

## Complete example

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyLazy } from '@reazndev/ruby-ui/layout';

@Component({
  selector: 'app-pricing',
  imports: [RubyLazy],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './example.html',
})
export class Example {}
```

```html
<section><h2>Pricing</h2><p *rubyLazy>Free for personal use</p></section>
```
