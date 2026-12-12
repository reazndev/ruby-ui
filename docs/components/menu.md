---
name: Menu
group: Overlays
classes: [RuMenuTrigger, RuSubmenuTrigger, RuMenu, RuMenuItem, RuMenuItemCheckbox, RuMenuItemRadioGroup, RuMenuItemRadio]
selectors: [[ruMenuTrigger], [ruSubmenuTrigger], ru-menu, [ruMenuItem], [ruMenuItemCheckbox], [ruMenuItemRadioGroup], [ruMenuItemRadio]]
showcase: /ovl-menu
summary: A dropdown list of commands with icons, shortcuts, checkable rows and submenus; reach for it when a button opens a list of actions
layer: +1
related: [context-menu, popover, split-button, select, command-menu, button, icon-button]
---

# Menu

A +1 dropdown of actions with one sliding highlight, icons, shortcuts, checkable rows and
submenus that grow out of the same surface. An `ru-kbd` in a row shows as quiet text, not keycaps.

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
import { RU_MENU, RuButton, RuIcon, RuKbd, ruChevronDown, ruCopy, ruPencil, ruTrash2 } from '@reazndev/ruby-ui';
// imports: [RU_MENU, RuButton, RuIcon, RuKbd]
```

```html
<button ruButton [iconEnd]="chevronDown" [ruMenuTrigger]="actions">Actions</button>

<ng-template #actions>
  <ru-menu>
    <button ruMenuItem><ru-icon [icon]="pencil" />Rename<ru-kbd keys="r" /></button>
    <button ruMenuItem><ru-icon [icon]="copy" />Duplicate<ru-kbd keys="mod+d" /></button>
    <hr />
    <button ruMenuItem danger><ru-icon [icon]="trash" />Delete<ru-kbd keys="mod+backspace" /></button>
  </ru-menu>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruMenuTrigger]` as ruMenuTrigger (RuMenuTrigger) | from primitive: ruMenuTrigger, ruMenuTriggerPlacement, ruMenuTriggerOffset, ruMenuTriggerDisabled, ruMenuTriggerContext |
| `[ruSubmenuTrigger]` (RuSubmenuTrigger) | `ruSubmenuTriggerPlacement: NgpPlacement = 'right-start'`<br>from primitive: ruSubmenuTrigger |
| `ru-menu` (RuMenu) | – |
| `[ruMenuItem]` (RuMenuItem) | from primitive: disabled, closeOnSelect |
| `[ruMenuItemCheckbox]` (RuMenuItemCheckbox) | from primitive: checked, disabled<br>outputs from primitive: (checkedChange) |
| `[ruMenuItemRadioGroup]` (RuMenuItemRadioGroup) | from primitive: value<br>outputs from primitive: (valueChange) |
| `[ruMenuItemRadio]` (RuMenuItemRadio) | from primitive: value, disabled |
<!-- api:end -->

## Options

| Element or input | Values | Use it for |
| --- | --- | --- |
| `ruMenuItem` | `closeOnSelect` (default true), `disabled` | A command. `closeOnSelect="false"` keeps the menu open after it runs |
| `ruMenuItemCheckbox` `[(checked)]` | boolean | A toggle row. The menu stays open |
| `ruMenuItemRadioGroup` `[(value)]` with `ruMenuItemRadio value="…"` | any value | One choice among several |
| `ruSubmenuTrigger` `[ruSubmenuTrigger]="sub"` | `ruSubmenuTriggerPlacement`: default `right-start`; `left-start` in the showcase | A row that opens a nested list |
| `danger` (attribute, not an input) | none | Red text for a destructive row |
| `ruMenuLabel` (attribute on a `div`) | none | A group heading inside the menu |

## Patterns

```html
<!-- Groups with headings, a radio group and a checkable row -->
<ng-template #view>
  <ru-menu>
    <div ruMenuLabel>Sort by</div>
    <div ruMenuItemRadioGroup [(value)]="sort">
      <button ruMenuItemRadio value="updated">Updated</button>
      <button ruMenuItemRadio value="created">Created</button>
    </div>
    <hr />
    <button ruMenuItemCheckbox [(checked)]="starred">Starred</button>
  </ru-menu>
</ng-template>

<!-- Submenu: the trigger sits on the same ruMenuItem row -->
<button ruMenuItem [ruSubmenuTrigger]="moveTo"><ru-icon [icon]="folder" />Move to<ru-icon [icon]="chevronRight" /></button>

<ng-template #moveTo>
  <ru-menu>
    <button ruMenuItem><ru-icon [icon]="folder" />Aurora</button>
    <button ruMenuItem><ru-icon [icon]="folder" />Billing</button>
  </ru-menu>
</ng-template>
```

## Design advice

- Group related rows with `<hr />` or a `ruMenuLabel`. Don't add a label to a group of one.
- Put the destructive row last with `danger`, and confirm it in a [dialog](dialog-and-alert-dialog.md).
- Icon first, shortcut last, so the rows line up. Show `ru-kbd` only for shortcuts that work.

## Accessibility and motion

- Arrow keys, Enter, Escape and ARIA come from ng-primitives. Label icon-only triggers with `aria-label`.
- One highlight pill slides between rows. The nearest row is always hovered, so gaps between
  rows are never dead. Keyboard focus moves the highlight too, at once, so a held arrow key does
  not trail. Pressing a row deepens the highlight.
- A submenu opens on hover intent, ArrowRight or Enter. Below the `mobile` breakpoint (640px) it
  opens inline under its row instead.
- Motion: the menu grows from its trigger. An open submenu grows out of its row and joins the
  menu's outline; its rows arrive one after another.

## Gotchas

- `danger` and `ruMenuLabel` are plain attributes. They are styling hooks, not inputs, so they take
  no binding.
- Put `[ruSubmenuTrigger]` on the `ruMenuItem` row itself, as the showcase does. A submenu that
  has no room beside the menu floats as its own card instead of fusing.
