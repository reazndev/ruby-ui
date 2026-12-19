---
name: Spinner
group: Feedback and status
classes: [RubySpinner]
selectors: [ruby-spinner]
showcase: /spinner
summary: A small running arc for a short wait on one element, such as inside a field, chip or toast; use loading on buttons and a skeleton for regions
layer: none
related: [button, skeleton, auto-skeleton, progress, status-dot, preloaders]
---

# Spinner

## Example structure

```text
div
  ruby-spinner
  ruby-spinner
  ruby-spinner
```

A small loading arc drawn in the current text color, for a short wait on one element. At Instant it
becomes still dots.

## Use it when / not when

- A short wait on one thing: a save in a chip, a check in a field, a toast that is working.
- A button that runs a request: use `loading` on [button](button.md). It swaps the label for a
  spinner at the same width, so do not place a spinner in it yourself.
- A region that loads content: [auto-skeleton](auto-skeleton.md) shows the shape of the content.
- Progress you can measure: [progress](progress.md).

## Quick start

```ts
import { RubySpinner } from '@reazndev/ruby-ui/feedback';
// imports: [RubySpinner]
```

```html
<ruby-spinner />
<ruby-spinner [size]="20" label="Saving" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-spinner` | `size: number = 16`<br>`label: string = 'Loading'` |
<!-- api:end -->

## Options

There are no variants. Set the look with `size` and `color`.

| `size` | Use it for |
|---|---|
| 12–14 | Inline with text, for example in a chip |
| 16 (default) | Fields and small controls |
| 20–24 | Toasts and panel headers |
| 36 and up | A standalone wait in a panel; prefer a skeleton for content |

- `label`: the accessible name, "Loading" by default. Change it to say what is loading.
- Color comes from `currentColor`. Set `color` on the spinner or a parent to tint it.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RubyButtonImports]
```

```html
<!-- Inline status in a chip -->
<span class="chip"><ruby-spinner [size]="14" />Saving</span>

<!-- Buttons: use loading, not a spinner -->
<button rubyButton variant="primary" [loading]="saving()">Deploy</button>

<!-- Standalone wait with its own name -->
<ruby-spinner [size]="20" label="Checking availability" />
```

## Design advice

- Keep the spinner at 16 or close to the size of the text beside it. Don't enlarge it for emphasis.
- Use one spinner per wait. Two spinners side by side look like two processes.
- Don't use it for a whole list or page. The user loses the layout while it spins.
- Keep the default label unless the user would benefit from knowing what is loading.

## Accessibility and motion

- It has `role="status"`, and its `label` is the accessible name, so screen readers announce it when
  it appears. The drawing itself is hidden from assistive tech.
- The arc turns once every 0.75 s and its length pulses every 1.5 s, both scaled by the global speed.
- At Instant (and under reduced motion by default) it shows eight still dots, with falling opacity,
  instead of spinning.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-spinner-size` | Width and height; wins over `size` | the `size` input (16px) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `size` is a number of pixels, not a CSS string: `[size]="20"`.
- It has no layer and paints nothing behind itself.
- Inside a `rubyButton` with `loading` the spinner is already sized to the button. Don't size it again.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubySpinner } from '@reazndev/ruby-ui/feedback';

@Component({
  selector: 'app-example',
  imports: [RubySpinner],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<div class="sizes">
  <ruby-spinner [size]="16" />
  <ruby-spinner [size]="24" />
  <ruby-spinner
    [size]="36"
    class="accent"
  />
</div>
```
