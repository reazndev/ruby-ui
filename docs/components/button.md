---
name: Button
group: Actions
classes: [RubyButton]
selectors: [button[rubyButton], a[rubyButton]]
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
- Going to another page inside running text: [link](link.md). A button-styled `<a rubyButton>` is fine
  for navigation that should look like an action (Get started →).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui';
// imports: [RubyButtonImports]
```

```html
<button rubyButton variant="primary">Save</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[rubyButton], a[rubyButton]` as rubyButton | `variant: 'primary' \| 'secondary' \| 'float' \| 'ghost' \| 'danger' = 'secondary'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`icon: RubyIconData \| null = null`<br>`iconEnd: RubyIconData \| null = null`<br>from primitive: disabled, loading |
<!-- api:end -->

## Options

| Variant | Looks like | Use it for |
|---|---|---|
| `secondary` (default) | Quiet neutral fill, does not stand out | Most buttons: Cancel, Duplicate, Export |
| `primary` | Ruby pillow cap | The one call to action of a view or dialog |
| `danger` | Red pillow cap | The confirming step of a destructive action |
| `float` | +1 popup paint | Controls over photos and video, so they stay readable |
| `ghost` | No fill until hover | Dense rows, tertiary actions, inside cards and lists |

- `size`: `md` for forms and dialogs, `sm` for table rows, toolbars and dense panels, `lg` for
  hero and marketing sections.
- `disabled="soft"`: looks disabled but stays focusable (ng-primitives soft disable), so a tooltip
  can explain why. Plain `disabled` removes it from the tab order.

## Patterns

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
- An `<a rubyButton>` keeps link semantics; use it for navigation, `<button>` for actions.
- Motion: hover brightens and pushes the button back a little, press pushes it further, the spinner crossfades with the
  label. All durations follow the global speed; nothing to configure.

## Gotchas

- `type` defaults to `button`, not `submit`. Set `type="submit"` on the form's submit button.
- Don't swap the label to "Saving…" yourself; `loading` swaps in a spinner at the same width.
- Pass icons as data (`[icon]="rubyPlus"`), not as a nested `<ruby-icon>` in the content, so spacing and
  the loading swap work.
