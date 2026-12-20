---
name: Menu
group: Overlays
classes: [RubyMenuTrigger, RubySubmenuTrigger, RubyMenu, RubyMenuItem, RubyMenuItemCheckbox, RubyMenuItemRadioGroup, RubyMenuItemRadio, RubyMenuGroup, RubyMenuLabel, RubyMenubar]
selectors: [[rubyMenuTrigger], [rubySubmenuTrigger], ruby-menu, [rubyMenuItem], [rubyMenuItemCheckbox], [rubyMenuItemRadioGroup], [rubyMenuItemRadio], [rubyMenuGroup], [rubyMenuLabel], ruby-menubar]
showcase: /menu
summary: A dropdown list of commands with icons, shortcuts, checkable rows and submenus; reach for it when a button opens a list of actions
layer: +1
related: [context-menu, popover, split-button, select, command-menu, button, icon-button]
---

# Menu

## Example structure

```text
button rubyButton rubyMenuTrigger
ruby-menu
  button rubyMenuItem
    ruby-icon
    ruby-kbd
  button rubyMenuItem
    ruby-icon
    ruby-kbd
  button rubyMenuItem rubySubmenuTrigger
    ruby-icon
    ruby-icon
  hr
  button rubyMenuItemCheckbox
  button rubyMenuItemCheckbox
  hr
  button rubyMenuItem
    ruby-icon
    ruby-kbd
ruby-menu
  button rubyMenuItem
    ruby-icon
  button rubyMenuItem
    ruby-icon
  button rubyMenuItem
    ruby-icon
```

A +1 dropdown of actions with one sliding highlight, icons, shortcuts, checkable rows and
submenus that grow out of the same surface. A row shows `ruby-kbd` as quiet text. The Backspace icon matches the height of the capital letters.

Menu rows are at least 40 px tall on touch screens.

## Use it when / not when

- A button opens a list of actions: Rename, Duplicate, Delete.
- Toggles inside an action list (Starred, Pinned): checkable rows.
- One value from a few, inside an action list (Sort by): a radio group. For a form field, use
  [select](select.md).
- A main action with related ones: [split-button](split-button.md).
- Right-click on a canvas or a row: [context-menu](context-menu.md).
- Search across commands and pages: [command-menu](command-menu.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyKbd } from '@reazndev/ruby-ui/fields';
import { RubyIcon, rubyChevronDown, rubyCopy, rubyPencil, rubyTrash2 } from '@reazndev/ruby-ui/icons';
import { RubyMenuImports } from '@reazndev/ruby-ui/overlays';
// imports: [RubyMenuImports, RubyButtonImports, RubyIcon, RubyKbd]
// in the class
protected readonly copy = rubyCopy;
protected readonly chevronDown = rubyChevronDown;
protected readonly pencil = rubyPencil;
protected readonly trash = rubyTrash2;
```

```html
<button rubyButton [iconEnd]="chevronDown" [rubyMenuTrigger]="actions">Actions</button>

<ng-template #actions>
  <ruby-menu>
    <button rubyMenuItem><ruby-icon [icon]="pencil" />Rename<ruby-kbd keys="r" /></button>
    <button rubyMenuItem><ruby-icon [icon]="copy" />Duplicate<ruby-kbd keys="mod+d" /></button>
    <hr />
    <button rubyMenuItem danger><ruby-icon [icon]="trash" />Delete<ruby-kbd keys="mod+backspace" /></button>
  </ruby-menu>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-menubar` (RubyMenubar) | from primitive: siblingTracking |
| `[rubyMenuGroup]` (RubyMenuGroup) | – |
| `[rubyMenuLabel]` (RubyMenuLabel) | `id = uniqueId('ruby-menu-label')` |
| `[rubyMenuTrigger]` as rubyMenuTrigger (RubyMenuTrigger) | `(rubyMenuTriggerOpenChange): boolean`<br>from primitive: rubyMenuTrigger, rubyMenuTriggerPlacement, rubyMenuTriggerOffset, rubyMenuTriggerDisabled, rubyMenuTriggerContext, rubyMenuTriggerAnchor, rubyMenuTriggerContainer, rubyMenuTriggerFlip, rubyMenuTriggerShift, rubyMenuTriggerModal, rubyMenuTriggerScrollBehavior, rubyMenuTriggerCooldown, rubyMenuTriggerOpenTriggers, rubyMenuTriggerShowDelay, rubyMenuTriggerHideDelay |
| `[rubySubmenuTrigger]` (RubySubmenuTrigger) | `rubySubmenuTriggerPlacement: NgpPlacement = 'right-start'`<br>from primitive: rubySubmenuTrigger |
| `ruby-menu` (RubyMenu) | – |
| `[rubyMenuItem]` (RubyMenuItem) | `danger: boolean = false`<br>`disabled: boolean = false`<br>`closeOnSelect: boolean = false for dialog triggers, true otherwise` |
| `[rubyMenuItemCheckbox]` (RubyMenuItemCheckbox) | from primitive: checked, disabled<br>`(checkedChange): boolean` |
| `[rubyMenuItemRadioGroup]` (RubyMenuItemRadioGroup) | from primitive: value<br>`(valueChange): string` |
| `[rubyMenuItemRadio]` (RubyMenuItemRadio) | from primitive: value, disabled |
<!-- api:end -->

## Options

| Element or input | Values | Use it for |
| --- | --- | --- |
| `rubyMenuItem` | `closeOnSelect` (false for dialog triggers, true otherwise), `disabled` | A command. `closeOnSelect="false"` keeps the menu open after it runs |
| `rubyMenuItemCheckbox` `[(checked)]` | boolean | A toggle row. The menu stays open |
| `rubyMenuItemRadioGroup` `[(value)]` with `rubyMenuItemRadio value="…"` | any value | One choice among several |
| `rubySubmenuTrigger` `[rubySubmenuTrigger]="sub"` | `rubySubmenuTriggerPlacement`: default `right-start`; `left-start` in the showcase | A row that opens a nested list |
| `danger` (attribute, not an input) | none | Red text for a destructive row |
| `rubyMenuLabel` (attribute on a `div`) | none | A group heading inside the menu |

## Patterns

```ts
import { rubyFolder, rubyChevronRight } from '@reazndev/ruby-ui/icons';

// In the component
protected readonly folder = rubyFolder;
protected readonly chevronRight = rubyChevronRight;
```

Put `[rubyDialogTrigger]="confirm"` on a menu item to keep the menu behind the scrim while the dialog
is open. The menu ignores clicks until the dialog closes. Escape returns focus to the item. Press Escape again to return to the menu trigger.
To close the menu first, open the dialog from a persistent trigger outside the menu.

On short screens the menu shifts to fit. Long menus scroll to keep keyboard focus in view.

```html
<!-- Groups with headings, a radio group and a checkable row -->
<ng-template #view>
  <ruby-menu>
    <div rubyMenuGroup>
      <div rubyMenuLabel>Sort by</div>
      <div rubyMenuItemRadioGroup [(value)]="sort">
        <button rubyMenuItemRadio value="updated">Updated</button>
        <button rubyMenuItemRadio value="created">Created</button>
      </div>
    </div>
    <hr />
    <button rubyMenuItemCheckbox [(checked)]="starred">Starred</button>
  </ruby-menu>
</ng-template>

<!-- Submenu: the trigger sits on the same rubyMenuItem row -->
<button rubyMenuItem [rubySubmenuTrigger]="moveTo"><ruby-icon [icon]="folder" />Move to<ruby-icon [icon]="chevronRight" /></button>

<ng-template #moveTo>
  <ruby-menu>
    <button rubyMenuItem><ruby-icon [icon]="folder" />Pesto</button>
    <button rubyMenuItem><ruby-icon [icon]="folder" />Billing</button>
  </ruby-menu>
</ng-template>
```

## Design advice

- Group related rows with `<hr />` or a `rubyMenuLabel`. Don't add a label to a group of one.
- Put the destructive row last with `danger`, and confirm it in a [dialog](dialog-and-alert-dialog.md).
- Icon first, shortcut last, so the rows line up. Show `ruby-kbd` only for shortcuts that work.

## Accessibility and motion

- The menu keeps its rows on one layer as it glides between triggers.
- Arrow keys, Enter, Escape and ARIA come from ng-primitives. Label icon-only triggers with `aria-label`.
- One highlight pill slides between rows. The nearest row is always hovered, so gaps between
  rows are never dead. Keyboard focus moves the highlight too, at once, so a held arrow key does
  not trail. Pressing a row deepens the highlight.
- A radio group has no mark: the picked row's label is bold, and the highlight starts on it when
  the menu opens. Screen readers hear the checked state from `aria-checked`.
- A submenu opens on hover intent, ArrowRight or Enter. Below the `mobile` breakpoint (640px) it
  opens inline under its row instead.
- The menu grows from behind its trigger and shrinks back behind it faster. The trigger stays
  visible and clickable throughout. The fill starts solid in the
  button’s shade and blends into the menu color as it grows. The rows stay in place.
  The nearest rows appear first and disappear last. A submenu grows out of its row
  and joins the menu's outline.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-menu-min-width` | Narrowest the surface gets; `0` fits it to its rows | 224px |
| `--ruby-menu-padding` | Padding around the rows | 4px |
| `--ruby-menu-radius` | Corner radius of the surface; the G2 shape follows it | `--r-float` (14px) |
| `--ruby-menu-row-height` | Height of a row | `--h-row` (32px) |
| `--ruby-menu-row-radius` | Corner radius of the rows and the highlight | `--row-r` (10px) |

Set them on the `ruby-menu` element or on `:root`. It opens in an overlay, so a container around the
trigger does not reach it. The context menu reads the same variables. See
[Restyling](../restyling.md).

## Gotchas

- Set `#trigger="rubyMenuTrigger"` on the trigger. Call `trigger.show()` or `trigger.hide()` and
  listen to `(rubyMenuTriggerOpenChange)` for changes.

- Set `danger` on a destructive `rubyMenuItem`. A `rubyMenuGroup` uses its `rubyMenuLabel` as the accessible name.
- Wrap adjacent triggers in `<ruby-menubar>` and set `[rubyMenuTriggerOpenTriggers]="['click', 'hover']"` on each button to switch menus as the pointer moves between them. Sibling tracking keeps the current menu open when the pointer crosses another button on its way to the panel.
- `rubyMenuTriggerModal` controls interaction outside the menu. Set `rubyMenuTriggerOpenTriggers` to choose how it opens. Use `rubyMenuTriggerShowDelay`, `rubyMenuTriggerHideDelay` and `rubyMenuTriggerCooldown` to tune the timing.
- Escape in a submenu closes the whole menu. Use Left Arrow to return to the parent menu.
- Put `[rubySubmenuTrigger]` on the `rubyMenuItem` row itself, as the showcase does. A submenu that
  has no room beside the menu floats as its own card instead of fusing.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyMenuImports } from '@reazndev/ruby-ui/overlays';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import {
  RubyIcon,
  rubyChevronDown,
  rubyChevronRight,
  rubyCopy,
  rubyFolder,
  rubyPencil,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';
import { RubyKbd } from '@reazndev/ruby-ui/fields';

@Component({
  selector: 'app-example',
  imports: [RubyMenuImports, RubyButtonImports, RubyIcon, RubyKbd],
  templateUrl: './example.html',
})
export class Example {
  protected readonly starred = signal(true);
  protected readonly pinned = signal(false);
  protected readonly chevronDown = rubyChevronDown;
  protected readonly chevronRight = rubyChevronRight;
  protected readonly pencil = rubyPencil;
  protected readonly copy = rubyCopy;
  protected readonly folder = rubyFolder;
  protected readonly trash = rubyTrash2;
}
```

```html
<button
  rubyButton
  [iconEnd]="chevronDown"
  [rubyMenuTrigger]="actions"
  >Actions</button
>

<ng-template #actions>
  <ruby-menu>
    <button rubyMenuItem><ruby-icon [icon]="pencil" />Rename<ruby-kbd keys="r" /></button>
    <button rubyMenuItem><ruby-icon [icon]="copy" />Duplicate<ruby-kbd keys="mod+d" /></button>
    <button
      rubyMenuItem
      [rubySubmenuTrigger]="moveTo"
      ><ruby-icon [icon]="folder" />Move to<ruby-icon [icon]="chevronRight"
    /></button>
    <hr />
    <button
      rubyMenuItemCheckbox
      [(checked)]="starred"
      >Starred</button
    >
    <button
      rubyMenuItemCheckbox
      [(checked)]="pinned"
      >Pinned</button
    >
    <hr />
    <button
      rubyMenuItem
      danger
      ><ruby-icon [icon]="trash" />Delete<ruby-kbd keys="mod+backspace"
    /></button>
  </ruby-menu>
</ng-template>

<ng-template #moveTo>
  <ruby-menu>
    <button rubyMenuItem><ruby-icon [icon]="folder" />Pesto</button>
    <button rubyMenuItem><ruby-icon [icon]="folder" />Billing</button>
    <button rubyMenuItem><ruby-icon [icon]="folder" />Design system</button>
  </ruby-menu>
</ng-template>
```
