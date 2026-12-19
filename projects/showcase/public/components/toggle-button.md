---
name: Toggle button
group: Actions
classes: [RubyToggleButton]
selectors: [button[rubyToggleButton]]
showcase: /toggle-button
summary: A button that stays pressed, for persistent on/off state such as Bold or Mute
layer: none when off (ghost); +1 when selected (raised control cap)
related: [button, icon-button, toolbar, toggle-group, segmented-control, switch]
---

# Toggle button

## Example structure

```text
button rubyToggleButton
button rubyToggleButton
button rubyToggleButton
button rubyToggleButton
```

A button that stays pressed (ng-primitives toggle: `aria-pressed`, `data-selected`). Off is a
ghost; on rises into a raised control cap.

## Use it when / not when

- A persistent on/off state on one control: Bold, Mute, Pin, Show hidden files.
- An action that fires once and does not stay on: [button](button.md) or
  [icon-button](icon-button.md).
- Several independent toggles that belong together, such as formatting marks:
  [toolbar](toolbar.md), where adjacent selected toggles fuse.
- Several toggles where any number can be on: [toggle-group](toggle-group.md).
- One choice among options: [segmented-control](segmented-control.md).
- A setting in a form with its own label: [switch](switch.md).

## Quick start

```ts
import { RubyToggleButton } from '@reazndev/ruby-ui/actions';
import { signal } from '@angular/core';
import { rubyBell, rubyBellOff, rubyBold } from '@reazndev/ruby-ui/icons';
// imports: [RubyToggleButton]
protected readonly muted = signal(false);
protected readonly isBold = signal(false);
protected readonly bold = rubyBold;
protected readonly bell = rubyBell;
protected readonly bellOff = rubyBellOff;
```

```html
<button rubyToggleButton [(selected)]="muted" [icon]="bell" [iconOn]="bellOff">Mute</button>
<button rubyToggleButton iconOnly [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
```

Bind with `[(selected)]` so clicks update your state.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[rubyToggleButton]` as rubyToggleButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`icon: RubyIconData \| null = null`<br>`iconOn: RubyIconData \| null = null`<br>`iconOnly: boolean = false`<br>from primitive: selected, disabled<br>`(selectedChange): boolean` |
<!-- api:end -->

## Options

| Look | When |
|---|---|
| Off: ghost, no fill | Default. The control sits in the flow of the content |
| On: raised +1 control cap, full ink | The state is set. Adjacent on toggles in a toolbar fuse into one shape |

- With a label, the icon follows the text size and sits level with the capitals.
- `iconOnly`: a square icon button. Give it an `aria-label`.
- `icon` with `iconOn`: while selected the icon morphs with ease-out to `iconOn`. Without `iconOn`
  it keeps `icon`.
- `size`: `sm`, `md` (default), `lg`.

## Patterns

```ts
import { RubyToolbarImports } from '@reazndev/ruby-ui/actions';
import { rubyItalic } from '@reazndev/ruby-ui/icons';
// imports: [RubyToolbarImports]

// In the component
protected readonly italic = rubyItalic;
protected readonly isItalic = signal(false);
```

```html
<!-- Formatting toolbar: icon-only toggles fuse when both are on -->
<ruby-toolbar aria-label="Format">
  <button rubyToggleButton rubyToolbarItem iconOnly [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
  <button rubyToggleButton rubyToolbarItem iconOnly [(selected)]="isItalic" [icon]="italic" aria-label="Italic"></button>
</ruby-toolbar>

<!-- Label names the control; the icon shows the state -->
<button rubyToggleButton [(selected)]="muted" [icon]="bell" [iconOn]="bellOff">Mute</button>
```

## Design advice

A single toggle uses CSS corners. A toolbar draws adjacent selections as one G2 outline.

- Use the on look only for state that persists. A toggle that fires an action once is a button.
- Name the control, not the state: "Bold" and "Mute", never "Bold on" or "Muted". The pressed state
  is announced by `aria-pressed`.
- Put related toggles in a [toolbar](toolbar.md) so their on states fuse into one shape.
- Keep one size per row.

## Accessibility and motion

- With a label, the leading icon uses regular [button](button.md) spacing in both states. Use `iconOnly` for a centered icon.
- ng-primitives toggle gives `aria-pressed`, `data-selected`, keyboard activation and focus.
- `iconOnly` needs an `aria-label`. Do not project text into an icon-only toggle.
- Motion: the on state rises into the control cap; the icon morphs with ease-out when `iconOn` is
  set; hover and press follow the Button rules.

## Gotchas

- Off is a ghost and on is raised, the reverse of Button's default look. Do not add a second
  "selected" style on top.
- A one-way `[selected]` binding does not receive clicks. Use `[(selected)]` or handle
  `(selectedChange)`.
- `iconOn` only changes the icon. The label stays the same.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyToggleButton } from '@reazndev/ruby-ui/actions';
import {
  rubyBell,
  rubyBellOff,
  rubyBold,
  rubyItalic,
  rubyUnderline,
} from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyToggleButton],
  templateUrl: './example.html',
})
export class Example {
  protected readonly bold = rubyBold;
  protected readonly italic = rubyItalic;
  protected readonly underline = rubyUnderline;
  protected readonly bell = rubyBell;
  protected readonly bellOff = rubyBellOff;
}
```

```html
<button
  rubyToggleButton
  iconOnly
  [icon]="bold"
  aria-label="Bold"
  [selected]="true"
></button>
<button
  rubyToggleButton
  iconOnly
  [icon]="italic"
  aria-label="Italic"
></button>
<button
  rubyToggleButton
  iconOnly
  [icon]="underline"
  aria-label="Underline"
></button>
<button
  rubyToggleButton
  [icon]="bell"
  [iconOn]="bellOff"
  >Mute</button
>
```
