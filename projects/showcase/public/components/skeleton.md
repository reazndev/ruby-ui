---
name: Skeleton
group: Feedback and status
classes: [RubySkeleton]
selectors: [ruby-skeleton]
showcase: /skeleton
summary: A hand-placed loading block with the corner radius of the content it stands in for; use it for placeholders with no markup yet, and auto-skeleton for real content
layer: -1 (a field)
related: [auto-skeleton, spinner, empty-state-block, card-and-notch-card]
---

# Skeleton

## Example structure

```text
ruby-card
  div
    ruby-skeleton
    div
      ruby-skeleton
      ruby-skeleton
  ruby-skeleton
  ruby-skeleton
```

A −1 field block with the corner radius of the content it replaces, and a soft light sweeping across
it. It has no size of its own: set width and height in CSS.

## Use it when / not when

- A placeholder for content that has no markup yet: a hero image or a chart area before the
  component is rendered.
- Real content that loads: put [auto-skeleton](auto-skeleton.md) (`[rubySkeleton]`) on the real
  markup instead. It measures the layout, so nothing moves when the data arrives.
- A single button or field waiting on a request: [spinner](spinner.md), or `loading` on a
  [button](button.md).
- Content that is simply missing: [empty-state-block](empty-state-block.md).

## Quick start

```ts
import { RubySkeleton } from '@reazndev/ruby-ui/feedback';
// imports: [RubySkeleton]
```

```html
<ruby-skeleton shape="circle" style="width: 40px; height: 40px" />
<ruby-skeleton shape="text" style="width: 60%" />
<ruby-skeleton shape="card" style="height: 88px" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-skeleton` | `shape: 'text' \| 'pill' \| 'card' \| 'circle' = 'text'` |
<!-- api:end -->

## Options

| `shape` | Radius family | Use it for |
|---|---|---|
| `text` (default) | Text line | Lines of copy and headings |
| `pill` | Pill | Buttons, chips and tags |
| `card` | Card radius (`--r-card`) | Cards and images inside cards |
| `circle` | Round | Avatars and icons |

Pick the shape of the content that will replace it, so the swap keeps the same corners.

## Patterns

```ts
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
// imports: [RubyAutoSkeleton]
```

```html
<!-- Avatar and two lines before the data arrives -->
<div class="row">
  <ruby-skeleton shape="circle" style="width: 36px; height: 36px" />
  <div class="lines">
    <ruby-skeleton style="width: 55%" />
    <ruby-skeleton style="width: 80%; height: 10px" />
  </div>
</div>

<!-- Image placeholder with a smaller corner than the card -->
<ruby-skeleton shape="card" style="height: 88px; border-radius: min(var(--r-card), 14px)" />

<!-- Inside a rubySkeleton region: becomes one of its bones and shares its sweep -->
<article [rubySkeleton]="loading()">
  <h3>Release notes</h3>
  <ruby-skeleton shape="pill" style="width: 96px" />
</article>
```

## Design advice

- Match the final size and radius. A placeholder that is shorter or rounder than the content makes
  the swap visible.
- Use a few large blocks, not one block per row of a long list.
- Keep the sweep for loading only. Don't use skeleton blocks to dim content the user cannot use.

## Accessibility and motion

- The block is `aria-hidden="true"`. Tell assistive tech about the wait on the parent with
  `aria-busy="true"`, and name it with visible text or a [spinner](spinner.md) label.
- The sweep runs at the global speed. At Instant it stays still (`data-still`).

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-skeleton-radius` | Corner radius of every shape but `circle` | 6px (text), `--r` (pill), `--r-card` (card) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- With no width or height it is invisible. Always size it in CSS or with `style`.
- It does not hide or disable the content around it. For that, use `rubySkeleton` on the region.
- Inside a `rubySkeleton` region it takes its size from its own style and shares the region's sweep.

## Complete example

```ts
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubySkeleton } from '@reazndev/ruby-ui/feedback';

const FETCH_MS = 1600;

@Component({
  selector: 'app-example',
  imports: [RubyCardImports, RubySkeleton],
  templateUrl: './example.html',
})
export class Example {
  protected readonly loading = signal(true);
  private readonly loaded = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor() {
    this.fetch();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }
  private fetch(): void {
    this.timer = setTimeout(() => {
      this.loaded.set(true);
      this.loading.set(false);
    }, FETCH_MS);
  }
}
```

```html
<ruby-card class="blocks">
  <div class="head">
    <ruby-skeleton shape="circle" />
    <div class="who">
      <ruby-skeleton style="width: 55%" />
      <ruby-skeleton style="width: 80%; height: 10px" />
    </div>
  </div>
  <ruby-skeleton
    shape="card"
    style="height: 88px; border-radius: min(var(--r-card), 14px)"
  />
  <ruby-skeleton shape="pill" />
</ruby-card>
```
