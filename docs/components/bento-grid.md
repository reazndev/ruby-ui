---
name: Bento grid
group: Layout and surfaces
classes: [RubyBento, RubyBentoItem]
selectors: [ruby-bento, [rubyBentoItem]]
showcase: /lay-bento
summary: A grid of cards with column and row spans that folds to two and then one column as the container narrows; reach for it for dashboard or project tiles of different sizes
layer: none
related: [card-and-notch-card, stack-cluster-grid, aspect-frame]
---

# Bento grid

A 4-column grid of cells that span several columns and rows, so a few large tiles sit among small ones. It folds to fewer columns as its container narrows.

## Use it when / not when

- Tiles of different sizes: a headline metric, a project hero and small counters.
- Equal-sized cards in a grid: [stack-cluster-grid](stack-cluster-grid.md) `ruby-grid`.
- A photo or video in one cell: [aspect-frame](aspect-frame.md).
- A list of rows: not a bento.

## Quick start

```ts
import { RubyBentoImports, RubyCardImports } from '@reazndev/ruby-ui';
// imports: [RubyBentoImports, RubyCardImports]
```

```html
<ruby-bento>
  <ruby-card rubyBentoItem cols="2" rows="2">
    <div rubyCardHeader>Projects</div>
    <span>Ruby UI</span>
  </ruby-card>
  <ruby-card rubyBentoItem layer="0">
    <div rubyCardHeader>Issues</div>
    <span>14</span>
  </ruby-card>
</ruby-bento>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-bento` (RubyBento) | `columns: number = 4`<br>`rowHeight: string = '136px'` |
| `[rubyBentoItem]` (RubyBentoItem) | `cols: number = 1`<br>`rows: number = 1` |
<!-- api:end -->

## Options

| Input | Default | Meaning |
|---|---|---|
| `columns` (`ruby-bento`) | `4` (1 to 4) | Track count. `1` and `2` never fold |
| `rowHeight` (`ruby-bento`) | `136px` | Height of one row track. A span of two rows is two tracks plus one gap |
| `cols` (`rubyBentoItem`) | `1` (1 to 4) | Column span |
| `rows` (`rubyBentoItem`) | `1` (1 to 4) | Row span |

Folding, for `columns="4"`: below 640px of container width the grid is 2 columns and cells of 3 or 4
columns span 2. Below 300px it is one column.

## Patterns

```html
<!-- Hero tile with a corner action -->
<ruby-bento rowHeight="150px">
  <ruby-card rubyBentoItem cols="2" rows="2">
    <div rubyCardHeader>Projects</div>
    <span class="hero">Ruby UI</span>
    <button rubyCardAction rubyIconButton round variant="secondary" [icon]="arrowUpRight" aria-label="Open"></button>
  </ruby-card>
  <ruby-card rubyBentoItem layer="0">…</ruby-card>
</ruby-bento>

<!-- A cell notched into its neighbour: the corner action sits at the bottom right -->
<ruby-card rubyBentoItem notch="bottom-right">
  <div rubyCardHeader>Credits</div>
  <button rubyCardAction rubyIconButton round variant="secondary" [icon]="plus" aria-label="Add"></button>
</ruby-card>

<!-- A two-column grid that never folds -->
<ruby-bento [columns]="2">…</ruby-bento>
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
- Apply `rubyBentoItem` to the direct child of `ruby-bento`. Don't set grid placement on that cell
  yourself.
- `ruby-bento` is an inline-size container, so it takes its width from its parent. Inside a
  shrink-to-fit parent it collapses.
