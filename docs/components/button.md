---
name: Button
group: Actions
classes: [RuButton]
selectors: [button[ruButton], a[ruButton]]
showcase: /act-button
summary: A pill button with a label that runs an action; `primary` marks the one call to action in a view
layer: +1 for primary, danger and float; secondary is a flat fill, ghost has no layer
related: [icon-button, split-button, button-group, toggle-button, hold-to-confirm-button, copy-button, link]
---

# Button

A pill button on the ng-primitives button, drawn by the shape engine, with an optional icon on
either side and a loading state.

## Use it when / not when

- Use it for an action with a text label: Save, Cancel, New issue, Continue.
- Only an icon, no text: [icon-button](icon-button.md), with a tooltip.
- A main action plus related ones in a menu: [split-button](split-button.md).
- On/off state (Bold, Mute): [toggle-button](toggle-button.md).
- A destructive action that needs friction instead of a dialog: [hold-to-confirm-button](hold-to-confirm-button.md).
- Going to another page inside running text: [link](link.md). A button-styled `<a ruButton>` is fine
  for navigation that should look like an action (Get started →).

## Quick start

```ts
import { RuButton, ruPlus } from '@reazndev/ruby-ui';
// imports: [RuButton]
```

```html
<button ruButton variant="primary" [icon]="plus">New issue</button>
<button ruButton>Cancel</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[ruButton], a[ruButton]` as ruButton | `variant: 'primary' \| 'secondary' \| 'float' \| 'ghost' \| 'danger' = 'secondary'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`icon: RuIconData \| null = null`<br>`iconEnd: RuIconData \| null = null`<br>from primitive: disabled, loading |
<!-- api:end -->

## Options

| Variant | Looks like | Use it for |
|---|---|---|
| `secondary` (default) | Quiet neutral fill, does not stand out | Most buttons: Cancel, Duplicate, Export |
| `primary` | Ruby cap with a soft highlight at the top center | The one call to action of a view or dialog |
| `danger` | Red cap with the same soft highlight | The confirming step of a destructive action |
| `float` | +1 popup paint | Controls over photos and video, so they stay readable |
| `ghost` | No fill until hover | Dense rows, tertiary actions, inside cards and lists |

- `size`: `md` for forms and dialogs, `sm` for table rows, toolbars and dense panels, `lg` for
  hero and marketing sections.
- Leading and trailing icons use the label’s font size. The capital letters sit level with the icon.
- `disabled="soft"`: looks disabled but stays focusable (ng-primitives soft disable), so a tooltip
  can explain why. Plain `disabled` removes it from the tab order.

## Patterns

```html
<!-- Dialog or form footer: quiet first, call to action last -->
<div class="actions">
  <button ruButton (click)="close()">Cancel</button>
  <button ruButton variant="primary" type="submit" [loading]="saving()">Save changes</button>
</div>

<!-- Icons: leading glyph for the verb, trailing arrow for direction -->
<button ruButton variant="primary" [icon]="upload">Upload</button>
<a ruButton variant="ghost" href="/docs" [iconEnd]="arrowRight">Docs</a>

<!-- Explain a blocked action -->
<button ruButton variant="primary" disabled="soft" ruTooltip="Fill in a name first">Create</button>
```

## Design advice

- One `primary` per view, dialog or card. Two ruby caps next to each other fight for attention;
  make the second one `secondary`.
- Put the call to action on the trailing side (right in LTR), with the quiet button before it.
- Use `danger` only on the button that actually destroys, usually inside a confirming dialog; the
  button that opens that dialog stays `secondary` or `ghost`.
- The quiet `secondary` reads correctly on every layer (−2, −1, 0, +1 dialog). Don't wrap
  buttons in an extra surface just to make them stand out.
- Labels are short verbs in sentence case ("Save changes", not "OK" or "SAVE").
- Keep sizes consistent within a row; mix variants, not sizes.

## Accessibility and motion

- Keyboard, focus ring and pressed state come from ng-primitives; nothing to add.
- `loading` sets `aria-busy`, keeps focus and ignores clicks. Announce the result yourself (for
  example with a toast or the live announcer) if it is not visible.
- An `<a ruButton>` keeps link semantics; use it for navigation, `<button>` for actions.
- The face, label and icon scale together on hover and press. The label keeps its position
  relative to the icon when the button returns to rest. The hit area and focus ring stay fixed.
  On primary and danger buttons, the highlight spreads on hover. Pressing compresses it
  and shifts the light to the lower rim.
  The label and spinner both enter from below and exit through the top. At Instant they swap in place.

## Gotchas

- `type` defaults to `button`, not `submit`. Set `type="submit"` on the form's submit button.
- Don't swap the label to "Saving…" yourself; `loading` swaps in a spinner at the same width.
- Pass icons as data (`[icon]="ruPlus"`), not as a nested `<ru-icon>` in the content, so spacing and
  the loading swap work.
