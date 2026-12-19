---
name: Tooltip
group: Overlays
classes: [RubyTooltipTrigger, RubyTooltip]
selectors: [[rubyTooltip], ruby-tooltip]
showcase: /tooltip
summary: A short dark label on hover or keyboard focus that names an icon-only control or shows its shortcut; not for content you need to read or click
layer: none (inverted gray 1000 paint)
related: [icon-button, popover, hover-card, kbd]
---

# Tooltip

## Example structure

```text
div rubyShape rubyLayer
  button rubyIconButton rubyTooltip rubyTooltipKbd
div rubyShape rubyLayer
  button rubyIconButton rubyTooltip rubyTooltipKbd rubyTooltipDescription
```

A short inverted label that appears on hover or keyboard focus, with an optional key hint and an
optional second line.

## Use it when / not when

- Name an icon-only control: [icon-button](icon-button.md) with a tooltip and an `aria-label`.
- Show the shortcut of an action: `rubyTooltipKbd`.
- Explain why a control is unavailable: a `disabled="soft"` control with a tooltip.
- A row of icon buttons that share one moving label: [toolbar](toolbar.md) with `tooltips`.
- Text the reader must read at length, or anything with a button in it: [popover](popover.md).
- A preview of a person or page: [hover-card](hover-card.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyArchive, rubyTrash, rubySend } from '@reazndev/ruby-ui/icons';
import { RubyTooltipTrigger } from '@reazndev/ruby-ui/overlays';
// imports: [RubyButtonImports, RubyTooltipTrigger]

protected readonly archive = rubyArchive;
protected readonly trash = rubyTrash;
protected readonly send = rubySend;
```

```html
<button rubyIconButton [icon]="archive" aria-label="Archive" rubyTooltip="Archive" rubyTooltipKbd="e"></button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyTooltip]` as rubyTooltip (RubyTooltipTrigger) | `rubyTooltipDisabled: boolean = false`<br>`rubyTooltip: string = required`<br>`rubyTooltipKbd: string = ''`<br>`rubyTooltipDescription: string = ''`<br>`(rubyTooltipOpenChange): boolean`<br>from primitive: rubyTooltipPlacement, rubyTooltipShowDelay, rubyTooltipHideDelay, rubyTooltipOffset, rubyTooltipAnchor, rubyTooltipContainer, rubyTooltipShowOnOverflow, rubyTooltipFlip, rubyTooltipShift, rubyTooltipTrackPosition, rubyTooltipScrollBehavior, rubyTooltipCooldown, rubyTooltipHoverableContent |
| `ruby-tooltip` (RubyTooltip) | – |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `rubyTooltip` (required) | string | The label. Short, sentence case, no full stop |
| `rubyTooltipKbd` | `ruby-kbd` syntax: `e`, `mod+k` | A real shortcut. Shows ⌘ or Ctrl by platform |
| `rubyTooltipDescription` | string | The rich form: a bold label over a quieter line that wraps at 220px |
| `rubyTooltipPlacement` | `top`, `right`, `bottom`, `left` (the showcase shows all four) | The side of the trigger |
| `rubyTooltipDisabled` | boolean | Turns the tooltip off for this trigger |
| `rubyTooltipShowDelay` | ms, 450ms by default | How long the pointer or focus rests before the tooltip shows |

The app-wide timing (show 450ms, hide 60ms, cooldown 450ms) and the 8px edge padding are set in
`provideRuby({ overlays: { tooltip, edgePadding } })`. See [configuration.md](../configuration.md).

## Patterns

```html
<!-- Icon button with a shortcut -->
<button rubyIconButton [icon]="archive" aria-label="Archive" rubyTooltip="Archive" rubyTooltipKbd="e"></button>

<!-- Rich form when the label alone cannot say what happens -->
<button
  rubyIconButton
  [icon]="send"
  aria-label="Forward"
  rubyTooltip="Forward"
  rubyTooltipKbd="f"
  rubyTooltipDescription="Sends a copy with the attachments."
></button>

<!-- Unavailable, with the reason. Plain disabled would drop the trigger out of focus -->
<button rubyIconButton [icon]="trash" aria-label="Delete" disabled="soft" rubyTooltip="Select a message first"></button>
```

## Design advice

- Name the action in one to three words: "Archive", "Snooze". Use the rich form only for an effect
  the label cannot carry.
- Put a key hint only on shortcuts that work everywhere the control is shown.
- Keep related triggers in one row. All tooltip triggers form one delay group: after one shows,
  moving to the next shows its tooltip at once, with the glide.
- Don't add a tooltip to a control that already has visible text.

## Accessibility and motion

- The tooltip keeps its label on the same layer as it moves between triggers.
- Shows on hover and on keyboard focus.
- A tooltip is not a name for screen readers. Set `aria-label` on every icon-only trigger, as the
  showcase does.
- Touch has no hover: a long press shows the tooltip, it stays about 1.5s after the finger lifts,
  and a plain tap shows nothing. Put anything a touch user needs in the UI itself.
- Motion: it grows from 0.94 at the trigger. Inside a delay group, the label glides from the
  previous trigger in the direction the pointer travelled, and the label swaps in the same
  motion. Hovered again while it fades out, it grows back from where the exit got to. At Instant it
  is immediate and does not glide.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-tooltip-padding-x` | Left and right padding | 10px (12px with a description) |
| `--ruby-tooltip-padding-y` | Top and bottom padding, and the end padding beside a shortcut | 5px (8px with a description) |
| `--ruby-tooltip-radius` | Corner radius; the G2 shape follows it | `--r-tip` (10px), `--r-float` (14px) with a description |
| `--ruby-tooltip-font-size` | Text size | 12px |

Set them on `:root`. The tooltip opens in an overlay, so a container around the trigger does not
reach it. See [Restyling](../restyling.md).

## Gotchas

- Set `#trigger="rubyTooltip"` on the trigger. Call `trigger.show()` or `trigger.hide()` and
  listen to `(rubyTooltipOpenChange)` for changes. Use `rubyTooltipShowOnOverflow` to show the tooltip only for clipped content.

- The tooltip has `pointer-events: none`. It cannot hold a link or a button.
- `disabled` (plain) takes the control out of focus, so no tooltip appears for it. Use
  `disabled="soft"` when the tooltip must explain the state.

- `RubyTooltipTrigger` creates the `ruby-tooltip` panel (`RubyTooltip`). Use `[rubyTooltip]` on the trigger. It stays closed when both the label and the description are empty.
- `rubyTooltipCooldown` sets the wait between tips. `rubyTooltipHoverableContent` lets the pointer enter the tip. Use `rubyTooltipShowOnOverflow` for clipped labels.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyTooltipTrigger } from '@reazndev/ruby-ui/navigation';
import {
  rubyArchive,
  rubyClock,
  type RubyIconData,
  rubySend,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';

interface Tool {
  icon: RubyIconData;
  label: string;
  kbd: string;
  description?: string;
}

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyLayer, RubyShape, RubyTooltipTrigger],
  templateUrl: './example.html',
})
export class Example {
  protected readonly mail: Tool[] = [
    { icon: rubySend, label: 'Forward', kbd: 'f' },
    { icon: rubyArchive, label: 'Archive', kbd: 'e' },
    { icon: rubyClock, label: 'Snooze', kbd: 'h' },
    { icon: rubyTrash2, label: 'Delete', kbd: '#' },
  ];
  protected readonly rich: Tool[] = [
    { icon: rubySend, label: 'Forward', kbd: 'f' },
    {
      icon: rubyArchive,
      label: 'Archive',
      kbd: 'e',
      description: 'Moves the thread out of the inbox. Replies bring it back.',
    },
    {
      icon: rubyClock,
      label: 'Snooze',
      kbd: 'h',
      description: 'Hides the thread until the time you pick.',
    },
    {
      icon: rubyTrash2,
      label: 'Delete',
      kbd: '#',
      description: 'Moves the thread to the bin for 30 days.',
    },
  ];
}
```

```html
<div
  class="tray"
  rubyShape
  rubyLayer="-1"
>
  @for (t of mail; track t.label) {
    <button
      rubyIconButton
      [icon]="t.icon"
      [aria-label]="t.label"
      [rubyTooltip]="t.label"
      [rubyTooltipKbd]="t.kbd"
    ></button>
  }
</div>

<div
  class="tray"
  rubyShape
  rubyLayer="-1"
>
  @for (t of rich; track t.label) {
    <button
      rubyIconButton
      [icon]="t.icon"
      [aria-label]="t.label"
      [rubyTooltip]="t.label"
      [rubyTooltipKbd]="t.kbd"
      [rubyTooltipDescription]="t.description ?? ''"
    ></button>
  }
</div>
```
