---
name: Separator
group: Layout and surfaces
classes: [RubySeparator]
selectors: [ruby-separator]
showcase: /separator
summary: A 1px hairline between items in a list, card or row; reach for it rarely, after spacing has failed to separate
layer: none
related: [stack-cluster-grid, split-pane, card-and-notch-card, toolbar]
---

# Separator

## Example structure

```text
ruby-card
  span
  ruby-separator
  span
```

A 1px divider in the row-line color, horizontal by default, announced to assistive tech as a separator.

## Use it when / not when

- Two groups in a card or list that spacing alone makes look merged.
- Inside a [toolbar](toolbar.md), set the separator perpendicular to the controls.
- Two areas the user resizes: [split-pane](split-pane.md).
- Space between sections: a gap in [stack-cluster-grid](stack-cluster-grid.md), not a line.

## Quick start

```ts
import { RubyCardImports, RubySeparator } from '@reazndev/ruby-ui/layout';
// imports: [RubyCardImports, RubySeparator]
```

```html
<ruby-card>
  <span>Notifications</span>
  <ruby-separator />
  <span>Mentions and replies</span>
</ruby-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-separator` | from primitive: orientation |
<!-- api:end -->

## Options

| `orientation` | Size | Use it for |
|---|---|---|
| `horizontal` (default) | 1px tall, full width | Between stacked rows and groups |
| `vertical` | 1px wide, full height of its row | Between items in a row |

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyBold, rubyItalic, rubyLink } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports]

// In the component
protected readonly bold = rubyBold;
protected readonly italic = rubyItalic;
protected readonly link = rubyLink;
```

```html
<!-- Vertical divider between icon groups in a row with a fixed height -->
<div class="tools">
  <button rubyIconButton [icon]="bold" aria-label="Bold"></button>
  <button rubyIconButton [icon]="italic" aria-label="Italic"></button>
  <ruby-separator orientation="vertical" />
  <button rubyIconButton [icon]="link" aria-label="Link"></button>
</div>
```

Set the row in CSS: `.tools { display: flex; align-items: center; height: 34px; } .tools ruby-separator { margin: 6px; }`.

## Design advice

- Prefer spacing. A card with a heading and padding rarely needs a line.
- One line per boundary. Don't add a separator next to a border or a gap that already does the job.
- Keep the row-line color. Don't recolor a separator per use.

## Accessibility and motion

- The primitive sets `role="separator"` and the orientation. Nothing to add.
- No motion.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-separator-color` | Line color | `--row-line` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- A vertical separator has height only inside a row with a height. Give the row one.
- It has no margin of its own. Add spacing in the parent's CSS.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCardImports, RubySeparator } from '@reazndev/ruby-ui/layout';

@Component({
  selector: 'app-example',
  imports: [RubyCardImports, RubySeparator],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<ruby-card class="demo">
  <span class="t">Notifications</span>
  <ruby-separator />
  <span class="m">Mentions and replies</span>
</ruby-card>
```
