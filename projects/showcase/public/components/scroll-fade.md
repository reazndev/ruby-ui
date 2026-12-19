---
name: Scroll fade
group: Layout and surfaces
classes: [RubyScrollFade]
selectors: [[rubyScrollFade]]
showcase: /scroll-area
summary: A directive that masks the edges of any scroller where more content hides; reach for it on a scroller you style yourself when you don't need the full scroll area
layer: none
related: [scroll-area, surface-and-well]
---

# Scroll fade

## Example structure

```text
ruby-card
  ruby-scroll-area
    ng-container
div
  span
  span
```

A directive that fades the edges of a scroll container. The fade grows with the distance left to scroll that way, up to 28px.

## Use it when / not when

- A scroller you built (a tab row, an option list, a dialog body) that needs the fade but not the
  thumb and focus: `rubyScrollFade`.
- A text input: `rubyInput` and `rubyPasswordInput` already carry it, so a long value fades at the
  edge where it is cut. It measures again when the value changes, including values set by forms and
  bindings.
- A panel that also needs the thumb, drag and a focusable viewport: [scroll-area](scroll-area.md).
  It uses this directive internally.
- Content that fits its box: nothing to fade, no directive needed.

## Quick start

```ts
import { RubyScrollFade } from '@reazndev/ruby-ui/layout';
// imports: [RubyScrollFade]
```

```html
<div class="tabs" rubyScrollFade>…tabs…</div>
<div class="list" rubyScrollFade="y">…items…</div>
```

```css
/* The directive does not set overflow: do it yourself */
.tabs { overflow-x: auto; }
.list { overflow-y: auto; max-height: 240px; }
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyScrollFade]` as rubyScrollFade | `rubyScrollFade: 'x' \| 'y' = 'x'`<br>`rubyScrollFadeMask: boolean = true` |
<!-- api:end -->

## Options

| Input | Values, default | Meaning |
|---|---|---|
| `rubyScrollFade` | `x` (default), `y` | The axis to fade. Attribute only, no value means `x` |
| `rubyScrollFadeMask` | `true` (default), `false` | `false` measures only: it writes the fade variables and draws no mask |

While the element can scroll that way, the host gets `--fade-start` and `--fade-end` (px, up to 28)
and `data-fade-start` / `data-fade-end`.

The fade leaves a classic scrollbar's gutter out of the mask, so the scrollbar never fades with the
content. Overlay scrollbars take no room and fade with it.

## Patterns

```html
<!-- An overlay outside the masked element reads the fade lengths -->
<div class="row" rubyScrollFade #fade="rubyScrollFade">…tabs…</div>
<span class="more" [style.opacity]="fade.end() ? 1 : 0">More</span>

<!-- Measure the edges without a mask -->
<div class="list" rubyScrollFade="y" [rubyScrollFadeMask]="false">…</div>
```

## Design advice

- Use it on scrollers whose edge items matter, such as a tab row or a horizontal chip list.
- The mask is transparent, so the fade shows the background behind it. Match it to the surface
  behind the scroller.
- Use `y` for vertical lists; `x` is the default.

## Accessibility and motion

- Purely visual: no roles, no focus. The scroller keeps its own keyboard and scroll behavior. Make it
  focusable (`tabindex="0"`) if keyboard users need to scroll it.
- No animation of its own. The fade length follows the scroll position on each scroll or resize, so it
  eases in as the content moves.

## Gotchas

- The directive does not set `overflow`. Without `overflow-x` or `overflow-y` nothing scrolls.
- It sets `mask-image` inline, so a `mask-image` in your CSS is overridden.
- The fade caps at 28px. Longer content gets the same fade length.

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
