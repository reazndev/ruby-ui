---
name: Drawer
group: Overlays
classes: [RubyDrawer]
selectors: [ruby-drawer]
showcase: /drawer
summary: A sheet from any edge that follows the finger and snaps to points; reach for it on phones and for side panels such as filters
layer: +1 (handle is −1)
related: [dialog-and-alert-dialog, popover, morphing-dialog, sidebar]
---

# Drawer

## Example structure

```text
button rubyButton rubyDialogTrigger
button rubyButton rubyDialogTrigger
ruby-drawer
  ng-container
  div
    button rubyButton rubyDialogClose
ruby-drawer
  p
  p
  div
    ruby-icon
    span
  div
    button rubyButton rubyDialogClose
p
p
div
  ruby-icon
  span
```

A +1 sheet that slides in from any edge, follows the finger with a rubber band and
snaps to fractions of its size, or closes when dragged past the lowest point.

## Use it when / not when

- A phone replacement for a dialog or popover: a bottom sheet with a grab handle.
- Details at two or three heights (a peek and a full view): snap points.
- A side panel for filters or settings: `side="right"`.
- A quick confirmation on desktop: [dialog-and-alert-dialog](dialog-and-alert-dialog.md).
- Small content tied to one button: [popover](popover.md).
- Persistent navigation: [sidebar](sidebar.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyMapPin } from '@reazndev/ruby-ui/icons';
import { RubyDrawerImports } from '@reazndev/ruby-ui/overlays';
// imports: [RubyDrawerImports, RubyButtonImports]
// in the class: protected readonly mapPin = rubyMapPin;
```

```html
<button rubyButton [icon]="mapPin" [rubyDialogTrigger]="details">Details</button>

<ng-template #details>
  <ruby-drawer [snapPoints]="[0.45, 1]" label="Studio Pesto">
    <p>Opening hours, rooms and the price for each one.</p>
    <div class="row end"><button rubyButton variant="primary" rubyDialogClose>Book</button></div>
  </ruby-drawer>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-drawer` | `side: 'bottom' \| 'top' \| 'right' \| 'left' \| 'start' \| 'end' = 'bottom'`<br>`snapPoints: readonly number[] = [1]`<br>`[(snap)]: number = 0`<br>`dismissible: boolean = true`<br>`handleOnly: boolean = false`<br>`label: string = –` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `side` | `bottom` (default), `top`, `left`, `right`, `start`, `end` | `start` and `end` follow the reading direction |
| `[(snap)]` | zero-based index | Read or choose a position in the sorted list |
| `handleOnly` | boolean | Limit dragging to the handle |
| `dismissible` | boolean | Set to `false` to block drag, Escape and backdrop dismissal. Include a `rubyDialogClose` button |
| `snapPoints` | `[1]` (default), `[0.45, 1]`, `[0.3, 0.6, 1]` | Visible fractions of the panel, smallest first. `1` is fully open |
| `label` | string | The accessible name. Set this even if the drawer has a visible heading |

- `[1]` is a plain sheet: drag down to close.
- Each snap point is a fraction of the panel's height on top and bottom sheets or width on side sheets.

## Patterns

```ts
import { rubyFunnel } from '@reazndev/ruby-ui/icons';

// In the component
protected readonly filter = rubyFunnel;
```

```html
<!-- Side panel for filters -->
<button rubyButton [icon]="filter" [rubyDialogTrigger]="filters">Filters</button>

<ng-template #filters>
  <ruby-drawer side="right" label="Filters">
    <p class="title">Filters</p>
    <!-- controls go here -->
  </ruby-drawer>
</ng-template>
```

```html
<!-- A control inside the sheet that must not start a drag -->
<ruby-drawer label="Price">
  <div data-no-drag>
    <!-- a slider or a map goes here -->
  </div>
</ruby-drawer>
```

## Design advice

- Use two snap points at most. The first shows the key information; the second shows the rest.
- Put the primary action in the visible part at the bottom, not at the end of long content.
- Use `side="right"` for settings and filters, not as a phone menu. Bottom is the phone form.
- Let content scroll inside the sheet. A drag from the top of a scrolled list scrolls it, not the sheet.

## Accessibility and motion

- The content scrolls inside the drawer. The last action has enough space for its focus ring.
- The drawer is a dialog: focus trap, Escape and focus return come from ng-primitives.
- The drag is pointer and touch only. Keyboard users close it with Escape. Don't make a snap point
  the only way to reach something.
- Motion: the panel follows the finger and pulls back like a rubber band past fully open. On
  release it snaps to the nearest point, or moves one point on a quick flick, and closes past the
  lowest point. The backdrop fades as the panel is dragged down.
- The handle shows where the sheet can go. Fully open, it has a small bump on its lower side,
  because the sheet can only go down. At a lower snap point it can go both ways, so the handle is
  a plain pill. The bump grows and shrinks with ease-out when the snap point changes.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-drawer-width` | Width of the sheet | 640px (bottom), 400px (right) |
| `--ruby-drawer-padding` | Padding at the sides, and at the bottom of a bottom sheet | 20px |
| `--ruby-drawer-gap` | Space between the content's children | 8px |
| `--ruby-drawer-radius` | Corner radius; a bottom sheet rounds only its top corners | `--r-card` (20px) |

Set them on the `ruby-drawer` element or on `:root`. It opens in an overlay, so a container around
the trigger does not reach it. See [Restyling](../restyling.md).

## Gotchas

- Drags do not start in `input`, `textarea`, `select`, `contenteditable` or `data-no-drag`
  elements. Put a slider or map behind `data-no-drag` if it must take its own gestures.
- A drag does not start while the content is scrolled down. Scroll first.
- One finger drags. A second finger on the sheet is ignored until the first lets go.
- The drawer sorts the fractions, removes duplicates, ignores nonpositive and nonfinite values, and caps each fraction at 1. An empty list falls back to `[1]`.
- To open a sheet from code, pass its template to [`RubyDialogs.open()`](dialog-and-alert-dialog.md).
- Set `label` to the visible heading text. Use a plain heading inside a drawer.
  `rubyDialogTitle` requires a `ruby-dialog` parent.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyDrawerImports } from '@reazndev/ruby-ui/overlays';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyIcon, rubyCalendar, rubyClock, rubyFilter, rubyMapPin } from '@reazndev/ruby-ui/icons';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'app-example',
  imports: [RubyDrawerImports, RubyButtonImports, RubyIcon, NgTemplateOutlet],
  templateUrl: './example.html',
})
export class Example {
  protected readonly mapPin = rubyMapPin;
  protected readonly filter = rubyFilter;
  protected readonly rows = [
    { icon: rubyMapPin, label: 'Langstrasse 12, Zürich' },
    { icon: rubyClock, label: 'Open until 22:00' },
    { icon: rubyCalendar, label: 'Next free slot Thursday' },
  ];
}
```

```html
<button
    rubyButton
    [icon]="mapPin"
    [rubyDialogTrigger]="snapping"
    >Details</button
  >

  <button
    rubyButton
    [icon]="filter"
    [rubyDialogTrigger]="sideSheet"
    >Filters</button
  >

<ng-template #snapping>
  <ruby-drawer
    [snapPoints]="[0.45, 1]"
    label="Studio Pesto"
  >
    <ng-container *ngTemplateOutlet="studio" />
    <!-- Here, not in the shared template: rubyDialogClose finds its drawer where it is written. -->
    <div class="row end"
      ><button
        rubyButton
        variant="primary"
        rubyDialogClose
        >Book</button
      ></div
    >
  </ruby-drawer>
</ng-template>

<ng-template #sideSheet>
  <ruby-drawer
    side="right"
    label="Filters"
  >
    <p class="title">Filters</p>
    <p class="muted">Swipe right or press Escape to close.</p>
    @for (r of rows; track r.label) {
      <div class="item"
        ><ruby-icon [icon]="r.icon" /><span>{{ r.label }}</span></div
      >
    }
    <div class="row end"
      ><button
        rubyButton
        variant="primary"
        rubyDialogClose
        >Apply</button
      ></div
    >
  </ruby-drawer>
</ng-template>

<ng-template #studio>
  <p class="title">Studio Pesto</p>
  <p class="muted">Drag up for the full sheet, down to close.</p>
  @for (r of rows; track r.label) {
    <div class="item"
      ><ruby-icon [icon]="r.icon" /><span>{{ r.label }}</span></div
    >
  }
</ng-template>
```
