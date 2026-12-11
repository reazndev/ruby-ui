---
name: Bento grid
group: Layout and surfaces
classes: [RuBento, RuBentoItem]
selectors: [ru-bento, [ruBentoItem]]
showcase: /lay-bento
summary: A grid of cards with column and row spans that folds to two and then one column as the container narrows; reach for it for dashboard or project tiles of different sizes
layer: none
related: [card-and-notch-card, stack-cluster-grid, aspect-frame]
---

# Bento grid

A 4-column grid of cells that span several columns and rows, so a few large tiles sit among small ones. It folds to fewer columns as its container narrows.

## Use it when / not when

- Tiles of different sizes: a headline metric, a project hero and small counters.
- Equal-sized cards in a grid: [stack-cluster-grid](stack-cluster-grid.md) `ru-grid`.
- A photo or video in one cell: [aspect-frame](aspect-frame.md).
- A list of rows: not a bento.

## Quick start

```ts
import { RuBento, RuBentoItem, RuCard } from '@reazndev/ruby-ui';
// imports: [RuBento, RuBentoItem, RuCard]
```

```html
<ru-bento>
  <ru-card ruBentoItem cols="2" rows="2">
    <div ruCardHeader>Projects</div>
    <span>Ruby UI</span>
  </ru-card>
  <ru-card ruBentoItem layer="0">
    <div ruCardHeader>Issues</div>
    <span>14</span>
  </ru-card>
</ru-bento>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-bento` (RuBento) | `columns: number = 4`<br>`rowHeight: string = '136px'` |
| `[ruBentoItem]` (RuBentoItem) | `cols: number = 1`<br>`rows: number = 1` |
<!-- api:end -->

## Options

| Input | Default | Meaning |
|---|---|---|
| `columns` (`ru-bento`) | `4` (1 to 4) | Track count. `1` and `2` never fold |
| `rowHeight` (`ru-bento`) | `136px` | Height of one row track. A span of two rows is two tracks plus one gap |
| `cols` (`ruBentoItem`) | `1` (1 to 4) | Column span |
| `rows` (`ruBentoItem`) | `1` (1 to 4) | Row span |

Folding, for `columns="4"`: below 640px of container width the grid is 2 columns and cells of 3 or 4
columns span 2. Below 300px it is one column.

## Patterns

```html
<!-- Hero tile with a corner action -->
<ru-bento rowHeight="150px">
  <ru-card ruBentoItem cols="2" rows="2">
    <div ruCardHeader>Projects</div>
    <span class="hero">Ruby UI</span>
    <button ruCardAction ruIconButton round variant="secondary" [icon]="arrowUpRight" aria-label="Open"></button>
  </ru-card>
  <ru-card ruBentoItem layer="0">…</ru-card>
</ru-bento>

<!-- A cell notched into its neighbour: the corner action sits at the bottom right -->
<ru-card ruBentoItem notch="bottom-right">
  <div ruCardHeader>Credits</div>
  <button ruCardAction ruIconButton round variant="secondary" [icon]="plus" aria-label="Add"></button>
</ru-card>

<!-- A two-column grid that never folds -->
<ru-bento [columns]="2">…</ru-bento>
```

## Design advice

- Use two or three sizes, not one size per tile. Put the largest span where the eye starts.
- Give every tile a header or a clear label. Equal borders make tiles read by their size alone.
- Use one `rowHeight` for the whole grid. Per-tile heights break the rhythm.
- Use `layer="0"` for secondary tiles and the default −1 for the main ones.

## Accessibility and motion

- Pure layout. The grid uses `grid-auto-flow: dense`, so cells can fill earlier gaps and the visual
  order can differ from the source order. Keep the source order meaningful for keyboard and screen
  reader users.
- No motion of its own. Hover and press apply only to cards with `interactive`.

## Gotchas

- `cols` and `rows` are clamped to 1 to 4 without an error.
- Apply `ruBentoItem` to the direct child of `ru-bento`. Don't set grid placement on that cell
  yourself.
- `ru-bento` is an inline-size container, so it takes its width from its parent. Inside a
  shrink-to-fit parent it collapses.
