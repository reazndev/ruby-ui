---
name: Split pane
group: Layout and surfaces
classes: [RubySplitPane]
selectors: [ruby-split-pane]
showcase: /split-pane
summary: Two panes with a draggable divider that can snap to stops and shows its size while dragging; reach for it for resizable side panels, file trees and editors
layer: −1 for the divider grip; the panes paint their own
related: [scroll-area, separator, stack-cluster-grid, sidebar]
---

# Split pane

## Example structure

```text
div rubyShape
  ruby-split-pane
    div rubyStart
      ng-container
    div rubyEnd
      ng-container
ruby-scroll-area
  ul
    li
      ruby-icon
      span
ruby-scroll-area
  div
    ruby-icon
    p
```

Two panes with a divider the user drags or steps with the arrow keys. The start pane's share is a percentage bound with `[(size)]`.

## Use it when / not when

- Two panes the user resizes: a file list and an editor, a navigation column and content.
- An app shell whose sidebar collapses: [sidebar](sidebar.md).
- A fixed two-column layout that never resizes: [stack-cluster-grid](stack-cluster-grid.md).
- A line between two items that do not resize: [separator](separator.md).
- More than two panes: nest split panes, as the showcase does.

## Quick start

```ts
import { RubySplitPane } from '@reazndev/ruby-ui/extras';
// imports: [RubySplitPane]

split = 50;
```

```html
<ruby-split-pane [(size)]="split" [min]="160" [snaps]="[25, 50, 75]" style="height: 320px">
  <nav rubyStart>…</nav>
  <main rubyEnd>…</main>
</ruby-split-pane>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-split-pane` | `collapsible: boolean = false`<br>`[(collapsed)]: boolean = false`<br>`[(size)]: number = 50`<br>`orientation: 'horizontal' \| 'vertical' = 'horizontal'`<br>`min: number = 120`<br>`snaps: readonly number[] = []`<br>`ticks: 'start' \| 'end' \| 'none' = 'end'`<br>`aria-label: string = 'Resize panes'` |
<!-- api:end -->

## Options

| Input | Default | Meaning |
|---|---|---|
| `[(size)]` | `50` | The start pane's share in percent. Two-way |
| `orientation` | `horizontal` | `horizontal` puts the panes side by side; `vertical` stacks them |
| `collapsible` | `false` | Show a button on the divider to hide and restore the start pane |
| `[(collapsed)]` | `false` | Hide the start pane when `collapsible` is enabled. Its expanded size stays in `size` |
| `min` | `120` | The smallest either pane may get, in px, also while the container shrinks |
| `snaps` | `[]` | Stops in percent. A release lands on the nearest one; arrow keys hop between them |
| `ticks` | `end` | Edge that draws a tick per stop: `start` (top or left), `end` (bottom or right), `none` |
| `aria-label` | `Resize panes` | The name of the divider |

## Patterns

```ts
import { RubyScrollArea } from '@reazndev/ruby-ui/layout';
// imports: [RubyScrollArea]

collapsed = false;
outer = 30;
inner = 50;
```

```html
<ruby-split-pane collapsible [(collapsed)]="collapsed" [(size)]="split" style="height: 20rem">
  <nav rubyStart>Files</nav>
  <section rubyEnd>Editor</section>
</ruby-split-pane>

<!-- Nested: a navigation column, and a vertical split on the right -->
<ruby-split-pane [(size)]="outer" [min]="96">
  <div rubyStart>…tree…</div>
  <ruby-split-pane rubyEnd orientation="vertical" [(size)]="inner" [min]="72" [snaps]="[30, 50, 70]">
    <div rubyStart>…editor…</div>
    <div rubyEnd>…output…</div>
  </ruby-split-pane>
</ruby-split-pane>

<!-- Scrollable pane: the area fills the pane (the pane is a flex column) -->
<div rubyStart class="pane">
  <ruby-scroll-area style="flex: 1">…files…</ruby-scroll-area>
</div>
```

## Design advice

- Keep snap stops few and meaningful, such as 25, 50 and 75. Many stops feel like a slider with notches.
- Set `min` to the narrowest width at which each pane still works.
- Give the host a height, or the panes' own height. The host only sets its width.
- Store `size` yourself if the user's layout should survive a reload.
- The divider is a −1 pill. Put a surface inside a pane when that pane needs its own paint.

## Accessibility and motion

- Tab to the collapse button and press Enter or Space. Focus stays on the button, so pressing it again restores the pane. While collapsed, the pane and divider leave the tab order.
- The divider is a focusable `role="separator"` with `aria-valuenow` (percent), `aria-valuemin` 0,
  `aria-valuemax` 100 and the perpendicular `aria-orientation`. Give it a real `aria-label` when the
  panes have a meaning, such as `Resize sidebar`.
- Keys: arrows step 2%, Shift with an arrow steps 10%, Home and End go to the limits (the first and
  last stop when `snaps` is set). Enter or a double-click returns to the size the pane started at.
- Pointer: hovering shows a grip that stays under the pointer. Dragging shows the split in percent.
  On touch screens the grip shows only while dragging.
- Motion: while dragging there is no transition. On release the start pane slides to a snap stop at
  the morph speed, and Enter or a double-click slides it back the same way. Arrow, Home and End
  steps ease out at the move speed, so a held key keeps up.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-split-pane-gap` | Width of the handle, the space between the panes | 11px |
| `--ruby-split-pane-color` | Color of the divider line at rest | `--row-line` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Panes do not scroll themselves. Put a scroll area inside each pane that overflows.
- Double-click and Enter return to the size the bound value had at first render, not to `50`.
- `min` also clamps the snap stops: a stop that falls inside `min` lands at the limit.
- Snap ticks show only when `snaps` is set and `ticks` is not `none`.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubySplitPane } from '@reazndev/ruby-ui/extras';
import { RubyShape } from '@reazndev/ruby-ui';
import { RubyIcon, rubyFileText, rubyFolder } from '@reazndev/ruby-ui/icons';
import { RubyScrollArea } from '@reazndev/ruby-ui/layout';
import { NgTemplateOutlet } from '@angular/common';

const FILES = [
  'button.ts',
  'chip.ts',
  'field.scss',
  'shape.ts',
  'motion.ts',
  'layer.ts',
  'split-pane.ts',
];

const STOPS = [25, 50, 75];

@Component({
  selector: 'app-example',
  imports: [RubySplitPane, RubyShape, RubyIcon, RubyScrollArea, NgTemplateOutlet],
  templateUrl: './example.html',
})
export class Example {
  protected readonly files = FILES;
  protected readonly folder = rubyFolder;
  protected readonly file = rubyFileText;
  protected readonly stops = STOPS;
  protected readonly size = signal(34);
}
```

```html
<div
  class="frame"
  rubyShape
  data-layer="-1"
>
  <ruby-split-pane
    [(size)]="size"
    [min]="96"
    [snaps]="stops"
  >
    <div
      rubyStart
      class="pane"
      ><ng-container [ngTemplateOutlet]="fileList"
    /></div>
    <div
      rubyEnd
      class="pane"
      ><ng-container [ngTemplateOutlet]="doc"
    /></div>
  </ruby-split-pane>
</div>

<ng-template #fileList>
  <ruby-scroll-area class="fill">
    <ul class="files">
      @for (f of files; track f) {
        <li
          ><ruby-icon [icon]="folder" /> <span class="ruby-truncate">{{ f }}</span></li
        >
      }
    </ul>
  </ruby-scroll-area>
</ng-template>

<ng-template #doc>
  <ruby-scroll-area class="fill">
    <div class="doc">
      <ruby-icon [icon]="file" />
      <p
        >Split panes keep both sides at least their minimum size, also when the window
        shrinks.</p
      >
    </div>
  </ruby-scroll-area>
</ng-template>
```
