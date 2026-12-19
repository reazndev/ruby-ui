---
name: Button
group: Actions
classes: [RubyButton, RubyButtonStyle, RubyButtonBody]
selectors: [button[rubyButton], a[rubyButton], button[rubyButtonStyle], a[rubyButtonStyle], span[rubyButtonBody]]
showcase: /button
summary: A pill button with a label that runs an action; `primary` marks the one call to action in a view
layer: +1 for primary, danger and float; secondary is a flat fill, ghost has no layer
related: [icon-button, split-button, button-group, toggle-button, hold-to-confirm-button, copy-button, link]
---

# Button

## Example structure

```text
button rubyButton
button rubyButton
button rubyButton
button rubyButton
```

A pill button on the ng-primitives button, drawn by the shape engine, with an optional icon on
either side and a loading state.

## Use it when / not when

- Use it for an action with a text label: Save, Cancel, New issue, Continue.
- Only an icon, no text: [icon-button](icon-button.md), with a tooltip.
- For adjacent actions of equal weight, use [Button group](button-group.md).
- For a primary action with alternatives in a menu, use [Split button](split-button.md).
- On/off state (Bold, Mute): [toggle-button](toggle-button.md).
- A destructive action that needs friction instead of a dialog: [hold-to-confirm-button](hold-to-confirm-button.md).
- Going to another page inside running text: [link](link.md). A button-styled `<a rubyButton>` is fine
  for navigation that should look like an action (Get started →).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RubyButtonImports]
```

```html
<button rubyButton variant="primary">Save</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[rubyButton], a[rubyButton]` as rubyButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`variant: 'primary' \| 'secondary' \| 'float' \| 'ghost' \| 'danger' = 'secondary'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`icon: RubyIconData \| null = null`<br>`iconEnd: RubyIconData \| null = null`<br>from primitive: disabled, loading |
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

```ts
import { RubyTooltipTrigger } from '@reazndev/ruby-ui/overlays';
import { rubyUpload, rubyArrowRight } from '@reazndev/ruby-ui/icons';
// imports: [RubyTooltipTrigger]

// In the component
protected readonly upload = rubyUpload;
protected readonly arrowRight = rubyArrowRight;
```

```html
<!-- Dialog or form footer: quiet first, call to action last -->
<div class="actions">
  <button rubyButton (click)="close()">Cancel</button>
  <button rubyButton variant="primary" type="submit" [loading]="saving()">Save changes</button>
</div>

<!-- Icons: leading glyph for the verb, trailing arrow for direction -->
<button rubyButton variant="primary" [icon]="upload">Upload</button>
<a rubyButton variant="ghost" href="/docs" [iconEnd]="arrowRight">Docs</a>

<!-- Explain a blocked action -->
<button rubyButton variant="primary" disabled="soft" rubyTooltip="Fill in a name first">Create</button>
```

### Wrap a button in your design system

Keep the native button as your component host. Put the popover trigger on that same button so it
receives the accessibility attributes and gives the popover a box to measure. `RubyButtonStyle`
supplies the shape and button behavior. The `rubyButtonBody` span loads the button styles and
positions the label and icons.

```ts
import { Component } from '@angular/core';
import { RubyButtonBody, RubyButtonStyle } from '@reazndev/ruby-ui/actions';

@Component({
  selector: 'button[appButton]',
  imports: [RubyButtonBody],
  hostDirectives: [{ directive: RubyButtonStyle, inputs: ['variant', 'size', 'disabled', 'type'] }],
  template: '<span rubyButtonBody><ng-content /></span>',
})
export class AppButton {}
```

```html
<button appButton [rubyPopoverTrigger]="panel">Share</button>
```

On a regular button, `#action="rubyButton"` exposes the native button or link as `action.el`.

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

- Copy, toggle and hold buttons use the same spacing between the leading icon and the label.
- Keyboard, focus ring and pressed state come from ng-primitives; nothing to add.
- `loading` sets `aria-busy`, keeps focus and ignores clicks. Announce the result yourself (for
  example with a toast or the live announcer) if it is not visible.
- An `<a rubyButton>` keeps link semantics; use it for navigation, `<button>` for actions.
- The face, label, icon and focus ring scale together on hover and press. The label keeps its position
  relative to the icon when the button returns to rest. The hit area stays fixed.
  On primary and danger buttons, the highlight spreads on hover. Pressing compresses it
  and shifts the light to the lower rim.
  The label and spinner both enter from below and exit through the top. At Instant they swap in place.
  The spinner is added the first time a button loads, so idle buttons carry no spinner.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-button-height` | Height, at every size | `--h-sm` / `--h-md` / `--h-lg` (28 / 34 / 40px) |
| `--ruby-button-padding` | Left and right padding | 10 / 14 / 18px |
| `--ruby-button-gap` | Space between icon and label | 6px (sm), 8px |
| `--ruby-button-radius` | Corner radius; the G2 shape follows it | `--r` (pill) |
| `--ruby-button-font-size` | Label size | 13 / 14 / 15px |

Set them on one button, a container or `:root`. A set variable wins over `size`. For the primary
color, change the brand palette instead: see [Restyling](../restyling.md).

## Gotchas

- `type` defaults to `button`, not `submit`. Set `type="submit"` on the form's submit button.
- Don't swap the label to "Saving…" yourself; `loading` swaps in a spinner at the same width.
- Pass icons as data (`[icon]="rubyPlus"`), not as a nested `<ruby-icon>` in the content, so spacing and
  the loading swap work.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyTrash2 } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports],
  templateUrl: './example.html',
})
export class Example {
  protected readonly trash = rubyTrash2;
}
```

```html
<button
  rubyButton
  variant="primary"
  >Save</button
>
<button
  rubyButton
  variant="secondary"
  >Cancel</button
>
<button
  rubyButton
  variant="ghost"
  >Skip</button
>
<button
  rubyButton
  variant="danger"
  [icon]="trash"
  >Delete</button
>
```
