---
name: Tooltip
group: Overlays
classes: [RuTooltipTrigger]
selectors: [[ruTooltip]]
showcase: /ovl-tooltip
summary: A short dark label on hover or keyboard focus that names an icon-only control or shows its shortcut; not for content you need to read or click
layer: none (inverted gray 1000 paint)
related: [icon-button, popover, hover-card, action-bar, kbd]
---

# Tooltip

A short inverted label that appears on hover or keyboard focus, with an optional key hint and an
optional second line.

## Use it when / not when

- Name an icon-only control: [icon-button](icon-button.md) with a tooltip and an `aria-label`.
- Show the shortcut of an action: `ruTooltipKbd`.
- Explain why a control is unavailable: a `disabled="soft"` control with a tooltip.
- A row of icon buttons that share one moving label: [action-bar](action-bar.md).
- Text the reader must read at length, or anything with a button in it: [popover](popover.md).
- A preview of a person or page: [hover-card](hover-card.md).

## Quick start

```ts
import { RuIconButton, RuTooltipTrigger, ruArchive } from '@reazndev/ruby-ui';
// imports: [RuIconButton, RuTooltipTrigger]
```

```html
<button ruIconButton [icon]="archive" aria-label="Archive" ruTooltip="Archive" ruTooltipKbd="e"></button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruTooltip]` | `ruTooltip: string = required`<br>`ruTooltipKbd: string = ''`<br>`ruTooltipDescription: string = ''`<br>from primitive: ruTooltipPlacement, ruTooltipDisabled, ruTooltipShowDelay |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `ruTooltip` (required) | string | The label. Short, sentence case, no full stop |
| `ruTooltipKbd` | `ru-kbd` syntax: `e`, `mod+k` | A real shortcut. Shows ⌘ or Ctrl by platform |
| `ruTooltipDescription` | string | The rich form: a bold label over a quieter line that wraps at 220px |
| `ruTooltipPlacement` | `top`, `right`, `bottom`, `left` (the showcase shows all four) | The side of the trigger |
| `ruTooltipDisabled` | boolean | Turns the tooltip off for this trigger |
| `ruTooltipShowDelay` | ms, 450ms by default | How long the pointer or focus rests before the tooltip shows |

## Patterns

```html
<!-- Icon button with a shortcut -->
<button ruIconButton [icon]="archive" aria-label="Archive" ruTooltip="Archive" ruTooltipKbd="e"></button>

<!-- Rich form when the label alone cannot say what happens -->
<button
  ruIconButton
  [icon]="send"
  aria-label="Forward"
  ruTooltip="Forward"
  ruTooltipKbd="f"
  ruTooltipDescription="Sends a copy with the attachments."
></button>

<!-- Unavailable, with the reason. Plain disabled would drop the trigger out of focus -->
<button ruIconButton [icon]="trash" aria-label="Delete" disabled="soft" ruTooltip="Select a message first"></button>
```

## Design advice

- Name the action in one to three words: "Archive", "Snooze". Use the rich form only for an effect
  the label cannot carry.
- Put a key hint only on shortcuts that work everywhere the control is shown.
- Keep related triggers in one row. All tooltip triggers form one delay group: after one shows,
  moving to the next shows its tooltip at once, with the glide.
- Don't add a tooltip to a control that already has visible text.

## Accessibility and motion

- Shows on hover and on keyboard focus.
- A tooltip is not a name for screen readers. Set `aria-label` on every icon-only trigger, as the
  showcase does.
- Touch has no hover: a long press shows the tooltip, it stays about 1.5s after the finger lifts,
  and a plain tap shows nothing. Put anything a touch user needs in the UI itself.
- Motion: it grows from 0.94 at the trigger. Inside a delay group, the label glides from the
  previous trigger in the direction the pointer travelled, and the label swaps in the same
  motion. Hovered again while it fades out, it grows back from where the exit got to. At Instant it
  is immediate and does not glide.

## Gotchas

- The tooltip has `pointer-events: none`. It cannot hold a link or a button.
- `disabled` (plain) takes the control out of focus, so no tooltip appears for it. Use
  `disabled="soft"` when the tooltip must explain the state.
