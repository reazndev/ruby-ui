---
name: Stack, cluster, grid
group: Layout and surfaces
classes: [RubyStack, RubyCluster, RubyGrid]
selectors: [ruby-stack, ruby-cluster, ruby-grid]
showcase: /stack
summary: Spacing-only layout for a column, a wrapping row and an auto-fitting grid on one spacing scale; reach for it instead of hand-written flex and grid CSS
layer: none
related: [section, card-and-notch-card, separator]
---

# Stack, cluster, grid

## Example structure

```text
ruby-stack
  div
```

Three layout elements with no box of their own: a column, a wrapping row and a responsive grid. Gaps come from the spacing scale and the density knob.

## Use it when / not when

- A column of items with even gaps (fields, rows, steps): `ruby-stack`.
- Chips, tags or buttons that wrap: `ruby-cluster`.
- Equal cards that reflow by their minimum width: `ruby-grid`.
- For mixed sizes, use CSS Grid and set `grid-column: span 2` on wide tiles only when the container fits two columns.
- A heading with content: [section](section.md).
- Two areas the user resizes: [split-pane](split-pane.md).
- One fixed gap between two siblings: a `--space-*` margin in your own CSS is fine.

## Quick start

```ts
import { RubyStackImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyStackImports]
```

```html
<ruby-stack gap="5">
  <h2>Account</h2>
  <p>Plan, seats and invoices.</p>
</ruby-stack>

<ruby-cluster gap="2">
  <span>Design</span>
  <span>Motion</span>
</ruby-cluster>

<ruby-grid min="220px" gap="4">…</ruby-grid>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-stack` (RubyStack) | `gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 4`<br>`align: 'stretch' \| 'start' \| 'center' \| 'end' = 'stretch'` |
| `ruby-cluster` (RubyCluster) | `gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 3`<br>`align: 'start' \| 'center' \| 'end' \| 'baseline' = 'center'`<br>`justify: 'start' \| 'center' \| 'end' \| 'space-between' = 'start'` |
| `ruby-grid` (RubyGrid) | `gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 4`<br>`min: string = '240px'` |
<!-- api:end -->

## Options

| Element | Inputs and defaults | Use it for |
|---|---|---|
| `ruby-stack` | `gap` 4, `align` `stretch` (`start`, `center`, `end`) | A column with even gaps |
| `ruby-cluster` | `gap` 3, `align` `center` (`start`, `end`, `baseline`), `justify` `start` (`center`, `end`, `space-between`) | A row that wraps |
| `ruby-grid` | `gap` 4, `min` `240px` | Equal cells that reflow to fewer columns |

`gap` is a step from 0 to 8, mapping to 0, 2, 4, 8, 12, 16, 24, 32 and 48px (`--space-0` to
`--space-8`), multiplied by `--density`.

## Patterns

```ts
import { RubySection, RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RubySection, RubyCardImports, RubyButtonImports]
```

```html
<!-- Page body: sections one step apart -->
<ruby-stack gap="6">
  <ruby-section heading="Profile">…</ruby-section>
  <ruby-section heading="Security">…</ruby-section>
</ruby-stack>

<!-- Footer row: count on the left, actions on the right -->
<ruby-cluster gap="2" justify="space-between">
  <span>3 selected</span>
  <div>
    <button rubyButton>Cancel</button>
    <button rubyButton variant="primary">Archive</button>
  </div>
</ruby-cluster>

<!-- Equal cards that reflow -->
<ruby-grid min="220px" gap="4">
  <ruby-card layer="0">…</ruby-card>
  <ruby-card layer="0">…</ruby-card>
</ruby-grid>
```

## Design advice

- Let space separate first. Reach for a [separator](separator.md) only when spacing fails.
- Keep one gap per level: a small step (2 to 4) inside a group, a larger one (6) between sections.
- Use scale steps, not raw pixels. The density knob scales these gaps with the controls.
- Set `min` to the narrowest width at which a cell's content still reads, such as 220px for a card
  with a title and a number.

## Accessibility and motion

- Pure layout: no roles, nothing to focus. Nothing reorders, so DOM order is visual order.
- No motion. Gap changes apply at once.

## Gotchas

- `gap` is clamped to 0 to 8 and rounded, not reported as an error: `gap="9"` becomes 8.
- `ruby-stack` defaults to `align="stretch"`, which stretches children to the full width. Use `start`
  for a column of buttons.
- `ruby-grid` `min` is a CSS length string (`"240px"`, `"14rem"`), not a number.
- `ruby-grid` fills by its own width, not the viewport. In a narrow panel it shows one column.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyStackImports } from '@reazndev/ruby-ui/layout';

@Component({
  selector: 'app-example',
  imports: [RubyStackImports],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<ruby-stack class="col">
  @for (i of [1, 2, 3]; track i) {
    <div class="bar"></div>
  }
</ruby-stack>
```
