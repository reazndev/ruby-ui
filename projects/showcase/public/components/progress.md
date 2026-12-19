---
name: Progress
group: Data display
classes: [RubyProgress]
selectors: [ruby-progress]
showcase: /progress
summary: A linear or ring progress indicator for a task with a known percent, or indeterminate when the length is unknown; reach for it while someone waits on work
layer: −1 well (bar track); none for the ring
related: [meter, spinner, skeleton]
---

# Progress

## Example structure

```text
div
  ruby-progress
  ruby-progress
```

A linear or circular progress indicator. A `null` value makes it indeterminate, with a shimmer that
travels the track.

## Use it when / not when

- A task with a known share: an upload, an import, steps done out of total.
- A task with no known length: leave `value` null.
- A known range that fills and does not finish, such as storage used: [meter](meter.md).
- A region that loads content: [skeleton](skeleton.md). A small busy mark: [spinner](spinner.md).

## Quick start

```ts
import { RubyProgress } from '@reazndev/ruby-ui/display';
// imports: [RubyProgress]
```

```html
<ruby-progress [value]="42" aria-label="Upload" />
<ruby-progress variant="ring" [value]="done()" [max]="total()" showValue aria-label="Upload" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-progress` | `value: number \| null = null`<br>`min: number = 0`<br>`max: number = 100`<br>`variant: 'bar' \| 'ring' = 'bar'`<br>`size: number = 48`<br>`valueLabel: NgpProgressValueTextFn = (value, max, min) => `${Math.round((r…`<br>`showValue: boolean = false` |
<!-- api:end -->

## Options

Use `valueLabel` to describe the value to screen readers. It receives the clamped value, maximum and minimum in that order. For example, bind `[valueLabel]="fileCount"` and define `fileCount = (n: number, max: number) => n + ' of ' + max + ' files'`. The primitive omits `aria-valuetext` when the value is indeterminate.

| Variant | Looks like | Use it for |
|---|---|---|
| `bar` (default) | Well track with a ruby fill that slides to each value | Most progress: uploads, tasks, inside cards |
| `ring` | Circular track with a ruby arc | Tight spots, such as a card header, with the percent in the middle |

- `value`: a number in the `min`..`max` range (default 0 to 100), not a fraction. `null` is indeterminate.
- `size`: the ring's diameter in px (default 48). Ignored by `bar`.
- `showValue`: puts the percent in the middle of a ring. A bar never shows text.
- `--track-h` (CSS variable, 8px default): bar height. The showcase uses 4px for a thin one.

## Patterns

```html
<!-- Label and percent in text, the bar for the shape -->
<div class="row"><span>Uploading report.pdf</span><span>{{ pct() }}%</span></div>
<ruby-progress [value]="pct()" aria-label="Uploading report.pdf" />

<!-- Unknown length -->
<ruby-progress aria-label="Syncing" />

<!-- Ring, larger, with the value in the middle -->
<ruby-progress variant="ring" [value]="done()" [max]="total()" [size]="72" showValue aria-label="Upload" />
```

## Design advice

- Pair the bar with a label or the percent in text. The bar alone does not say what is happening.
- Use indeterminate only when the total is truly unknown. A known total should show a value.
- Use the bar almost everywhere. Use the ring only where space is tight.
- For a button that starts work, use the button's `loading` state rather than a bar inside it.

## Accessibility and motion

- In forced colors the bar and ring use the system highlight color for the filled portion.
- At the minimum value both the bar and ring are empty. Pass `null` for an indeterminate animation.
- ARIA comes from ng-primitives: `role="progressbar"` with the value, min and max. Indeterminate
  state is handled there too.
- Give every instance an accessible name with `aria-label`.
- The ring's percent text is hidden from screen readers; the progressbar still exposes the value.
- Motion: the fill slides to each new value (and fades in from empty), the ring arc sweeps, and
  indeterminate shimmer loops.
  At Instant the value jumps and the indeterminate state rests in the middle.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-progress-height` | Bar thickness | 8px |
| `--ruby-progress-radius` | Bar corner radius | `--r` (pill) |

The ring takes its size from the `size` input. Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `showValue` does nothing on the bar. Write the percent yourself next to a bar.
- `value` is in the same units as `min` and `max`. `[value]="0.4"` shows 0.4%, not 40%.
- Values outside `min`..`max` are clamped; `max` at or below `min` shows empty.
- The ring needs `size` in px. It is ignored for the bar.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyProgress } from '@reazndev/ruby-ui/display';

@Component({
  selector: 'app-example',
  imports: [RubyProgress],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<div class="col">
  <ruby-progress
    [value]="45"
    aria-label="Upload"
  />
  <ruby-progress
    [value]="45"
    aria-label="Upload"
    style="--track-h: 4px"
  />
</div>
```
