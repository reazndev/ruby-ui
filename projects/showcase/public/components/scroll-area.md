---
name: Scroll area
group: Layout and surfaces
classes: [RubyScrollArea]
selectors: [ruby-scroll-area]
showcase: /scroll-area
summary: A scroll container with a thin overlay thumb that shows while scrolling and an edge fade where more content hides; reach for it for any bounded panel or list that scrolls
layer: none
related: [scroll-fade, split-pane, surface-and-well, card-and-notch-card]
---

# Scroll area

## Example structure

```text
ruby-card
  ruby-scroll-area
    ng-container
div
  span
  span
```

A native scroll container with an overlay thumb, an edge fade and a focusable viewport. Wheel, touch and keyboard scrolling all work.

## Use it when / not when

- A list or panel taller than its box: an inbox, a log, a file list.
- A strip that scrolls sideways: `orientation="horizontal"`.
- The page itself: let the page scroll. Don't wrap the whole page.
- A scroller you style yourself (a tab row, an option list) that needs the fade but no thumb:
  [scroll-fade](scroll-fade.md).
- Panes that the user resizes: [split-pane](split-pane.md), with a scroll area inside each pane.

## Quick start

```ts
import { RubyScrollArea } from '@reazndev/ruby-ui/layout';
// imports: [RubyScrollArea]

readonly rows = Array.from({ length: 50 }, (_, id) => ({ id, title: `Entry ${id + 1}` }));
```

```html
<!-- The area needs a height: it scrolls only when its box is shorter than its content -->
<ruby-scroll-area style="height: 240px">
  @for (row of rows; track row.id) {
    <div class="row">{{ row.title }}</div>
  }
</ruby-scroll-area>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-scroll-area` | `orientation: 'vertical' \| 'horizontal' \| 'both' = 'vertical'`<br>`edge: 'none' \| 'fade' \| 'blur' = 'fade'`<br>`focusable: boolean = true` |
<!-- api:end -->

## Options

| Input | Values, default | Meaning |
|---|---|---|
| `orientation` | `vertical` (default), `horizontal`, `both` | Which directions the viewport can scroll |
| `edge` | `fade` (default), `blur`, `none` | `fade`: content fades toward an edge with more to scroll. `blur`: the fade plus a progressive blur over that edge. `none`: content runs to the edge |
| `focusable` | `true` (default) | The viewport is a tab stop. Set `false` when a listbox or grid already owns the arrow keys |

## Patterns

```ts
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyCardImports]

readonly log = this.rows.map(row => row.title + ' ' + 'completed '.repeat(12)).join('\n');
```

```html
<!-- Panel: the area fills the card body at a fixed height -->
<ruby-card>
  <div rubyCardHeader>Activity</div>
  <ruby-scroll-area style="height: 240px">…rows…</ruby-scroll-area>
</ruby-card>

<!-- Horizontal strip: padding under the chips keeps the thumb off them -->
<ruby-scroll-area orientation="horizontal">
  <div class="chips">…chips…</div>
</ruby-scroll-area>
<!-- .chips { display: flex; gap: 6px; width: max-content; padding: 4px 2px 14px; } -->

<!-- A wide log with one tab stop and a thumb for each overflowing axis -->
<ruby-scroll-area orientation="both" style="height: 16rem" edge="none">
  <pre style="width: max-content">{{ log }}</pre>
</ruby-scroll-area>

<!-- Listbox that moves its own focus: the area is no tab stop -->
<ruby-scroll-area [focusable]="false">…options…</ruby-scroll-area>
```

## Design advice

- Give the area a height from its parent or inline. It never grows by itself.
- Keep `fade` for panels. Use `blur` for content that passes under a header or a floating surface.
  Use `none` where the edge must be exact, such as code or tables.
- The fade is a transparent mask, so it shows whatever sits behind it. Check it over images and
  over non-flat surfaces.
- Put padding on the inner content, not on the area itself.
- Don't nest two scroll areas in the same direction.

## Accessibility and motion

- The viewport is a tab stop, so keyboard users scroll it with the arrow, page and home keys. The
  focus ring is drawn on the host.
- The thumb is `aria-hidden`. It shows while scrolling, stays about 0.9 s after the last scroll and
  appears while the pointer is over its track. It can be dragged.
- The thumb fades in and widens on hover at the global speed. The idle timer is not motion and
  ignores the speed setting.
- With `orientation="both"`, the wheel keeps its native direction. Use the arrow keys or drag either thumb.
- On a horizontal area, a mouse wheel scrolls sideways until the end, then the page scrolls.

## Gotchas

- Without a height the area never scrolls. It only grows to its content.
- `focusable="false"` removes the keyboard path. Use it only when the owner of the keys moves focus
  and scroll itself.
- `edge="blur"` adds two blur overlays per axis. Each fades away as you reach its edge.
- Scrolling stops at the ends (`overscroll-behavior: contain`), so the page does not scroll from
  inside the area.
- Split-pane panes do not scroll themselves. Wrap pane content in a scroll area.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCardImports, RubyScrollArea } from '@reazndev/ruby-ui/layout';
import { NgTemplateOutlet } from '@angular/common';

const ROWS = [
  'Inbox',
  'Drafts',
  'Sent',
  'Archive',
  'Spam',
  'Design review',
  'Roadmap',
  'Billing',
  'Changelog',
  'Releases',
  'Incidents',
  'On call',
  'Hiring',
  'Offsite',
  'Docs',
  'Research',
  'Support',
  'Legal',
].map((title, i) => ({ title, n: (i * 7 + 3) % 40 }));

@Component({
  selector: 'app-example',
  imports: [RubyCardImports, RubyScrollArea, NgTemplateOutlet],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rows = ROWS;
}
```

```html
<ruby-card class="demo box">
    <ruby-scroll-area class="area">
      <ng-container *ngTemplateOutlet="list; context: { $implicit: rows }" />
    </ruby-scroll-area>
  </ruby-card>

<ng-template
  #list
  let-rows
>
  @for (r of rows; track r.n) {
    <div class="r"
      ><span>{{ r.title }}</span
      ><span class="s">{{ r.n }}</span></div
    >
  }
</ng-template>
```
