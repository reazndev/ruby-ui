---
name: Action bar
group: Actions
classes: [RubyActionBar]
selectors: [ruby-action-bar]
showcase: /act-action-bar
summary: A tray of item actions with one tooltip that slides to the hovered or focused action, for message and item actions
layer: −1 (the well tray)
related: [toolbar, icon-button, button, tooltip, message]
---

# Action bar

A −1 well of actions. One tooltip above the bar slides to the nearest or focused action and shows
its `aria-label`, plus its `aria-keyshortcuts` as a key hint.

## Use it when / not when

- Item actions that sit on or beside content: Reply, Forward, Archive, Snooze, Delete on a message.
- A toolbar with toggles, separators or no tooltip: [toolbar](toolbar.md).
- One action: [button](button.md).
- More actions than fit in a row: put the rest in a [menu](menu.md).

## Quick start

```ts
import { RubyActionBar, RubyButtonImports, RubyToolbarImports, rubyArchive, rubyCornerDownLeft } from '@reazndev/ruby-ui';
// imports: [RubyActionBar, RubyButtonImports, RubyToolbarImports]
// in the class: protected readonly reply = rubyCornerDownLeft; protected readonly archive = rubyArchive;
```

```html
<ruby-action-bar aria-label="Message actions">
  <button rubyButton rubyToolbarItem [icon]="reply" aria-label="Reply" aria-keyshortcuts="R">Reply</button>
  <button rubyIconButton rubyToolbarItem [icon]="archive" aria-label="Archive" aria-keyshortcuts="E"></button>
</ruby-action-bar>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-action-bar` | – |
<!-- api:end -->

## Options

The bar has no inputs. Each item is a control with `rubyToolbarItem`.

| Item | Tooltip |
|---|---|
| `rubyIconButton rubyToolbarItem` | Shows its `aria-label` |
| `rubyButton rubyToolbarItem` (text) | Shows its `aria-label` only; without one, no tooltip |
| `aria-keyshortcuts="E"` | Adds the key hint after the label |

- Items keep their own variant: ghost (default) or secondary on the well.
- `rubyToolbarItemDisabled` takes a disabled item out of the arrow-key ring. Also set `disabled`.

## Patterns

```html
<!-- Icon actions from data; shortcut hints appear only when the keys work in the app -->
<ruby-action-bar aria-label="Message actions">
  @for (a of actions; track a.label) {
    <button rubyIconButton rubyToolbarItem [icon]="a.icon" [aria-label]="a.label" [attr.aria-keyshortcuts]="a.key"></button>
  }
</ruby-action-bar>

<!-- Text primary action first, then icon actions -->
<ruby-action-bar aria-label="Message">
  <button rubyButton rubyToolbarItem [icon]="reply" aria-label="Reply" aria-keyshortcuts="R">Reply</button>
  <button rubyIconButton rubyToolbarItem [icon]="share" aria-label="Forward" aria-keyshortcuts="F"></button>
</ruby-action-bar>

<!-- Leave room above the bar for the tooltip: add margin-top to the bar in CSS -->
```

## Design advice

- Keep about three to six items. Put the rest in a menu.
- Icons for repeated actions. Text for the one primary action.
- Every item's `aria-label` is both its name and its tooltip. Write it as the action ("Archive").
- Add `aria-keyshortcuts` only for shortcuts the app really handles.
- Leave about 34px above the bar for the tooltip.

## Accessibility and motion

- Roving focus: Tab enters the bar once, arrow keys move between items (ng-primitives toolbar).
- The tooltip is `aria-hidden`. Each item's name comes from its `aria-label`; the key hint is
  also exposed as `aria-keyshortcuts`.
- The item nearest the pointer is always hot, including in gaps. Keyboard focus moves the hot item
  too, so hover and focus show the same tooltip.
- Motion: the tooltip slides between items on the move easing with a short motion blur, and its
  label swaps in the direction of travel. It appears in place, without sliding, the first time.
- The tooltip waits a moment before it first opens, so a pointer passing over the bar does not pop
  it. Keyboard focus, or a new item right after the tooltip hides, shows it at once. It fades out
  faster than it fades in.

## Gotchas

- A text item with no `aria-label` shows no tooltip at all.
- Items must have `rubyToolbarItem`. A plain button inside the bar is outside the focus ring and the
  hot-item tracking.
- The bar has no `orientation` or `surface` input. For a vertical or bare toolbar, use
  [toolbar](toolbar.md).
