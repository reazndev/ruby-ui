---
name: Stack, cluster, grid
group: Layout and surfaces
classes: [RuStack, RuCluster, RuGrid]
selectors: [ru-stack, ru-cluster, ru-grid]
showcase: /lay-stack
summary: Spacing-only layout for a column, a wrapping row and an auto-fitting grid on one spacing scale; reach for it instead of hand-written flex and grid CSS
layer: none
related: [section, bento-grid, card-and-notch-card, separator]
---

# Stack, cluster, grid

Three layout elements with no box of their own: a column, a wrapping row and a responsive grid. Gaps come from the spacing scale and the density knob.

## Use it when / not when

- A column of items with even gaps (fields, rows, steps): `ru-stack`.
- Chips, tags or buttons that wrap: `ru-cluster`.
- Equal cards that reflow by their minimum width: `ru-grid`.
- Tiles of different sizes: [bento-grid](bento-grid.md).
- A heading with content: [section](section.md).
- Two areas the user resizes: [split-pane](split-pane.md).
- One fixed gap between two siblings: a `--space-*` margin in your own CSS is fine.

## Quick start

```ts
import { RuStack, RuCluster, RuGrid } from '@reazndev/ruby-ui';
// imports: [RuStack, RuCluster, RuGrid]
```

```html
<ru-stack gap="5">
  <h2>Account</h2>
  <p>Plan, seats and invoices.</p>
</ru-stack>

<ru-cluster gap="2">
  <span>Design</span>
  <span>Motion</span>
</ru-cluster>

<ru-grid min="220px" gap="4">…</ru-grid>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-stack` (RuStack) | `gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 4`<br>`align: 'stretch' \| 'start' \| 'center' \| 'end' = 'stretch'` |
| `ru-cluster` (RuCluster) | `gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 3`<br>`align: 'start' \| 'center' \| 'end' \| 'baseline' = 'center'`<br>`justify: 'start' \| 'center' \| 'end' \| 'space-between' = 'start'` |
| `ru-grid` (RuGrid) | `gap: 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8 = 4`<br>`min: string = '240px'` |
<!-- api:end -->

## Options

| Element | Inputs and defaults | Use it for |
|---|---|---|
| `ru-stack` | `gap` 4, `align` `stretch` (`start`, `center`, `end`) | A column with even gaps |
| `ru-cluster` | `gap` 3, `align` `center` (`start`, `end`, `baseline`), `justify` `start` (`center`, `end`, `space-between`) | A row that wraps |
| `ru-grid` | `gap` 4, `min` `240px` | Equal cells that reflow to fewer columns |

`gap` is a step from 0 to 8, mapping to 0, 2, 4, 8, 12, 16, 24, 32 and 48px (`--space-0` to
`--space-8`), multiplied by `--density`.

## Patterns

```html
<!-- Page body: sections one step apart -->
<ru-stack gap="6">
  <ru-section heading="Profile">…</ru-section>
  <ru-section heading="Security">…</ru-section>
</ru-stack>

<!-- Footer row: count on the left, actions on the right -->
<ru-cluster gap="2" justify="space-between">
  <span>3 selected</span>
  <div>
    <button ruButton>Cancel</button>
    <button ruButton variant="primary">Archive</button>
  </div>
</ru-cluster>

<!-- Equal cards that reflow -->
<ru-grid min="220px" gap="4">
  <ru-card layer="0">…</ru-card>
  <ru-card layer="0">…</ru-card>
</ru-grid>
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
- `ru-stack` defaults to `align="stretch"`, which stretches children to the full width. Use `start`
  for a column of buttons.
- `ru-grid` `min` is a CSS length string (`"240px"`, `"14rem"`), not a number.
- `ru-grid` fills by its own width, not the viewport. In a narrow panel it shows one column.
