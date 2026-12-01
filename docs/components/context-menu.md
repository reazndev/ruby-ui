---
name: Context menu
group: Overlays
classes: [RuContextMenuTrigger, RuContextMenu]
selectors: [[ruContextMenuTrigger], ru-context-menu]
showcase: /ovl-context-menu
summary: A menu that opens at the pointer on right-click or long press; reach for it for extra actions on a canvas, row or item whose main actions are visible elsewhere
layer: +2
related: [menu, command-menu, dialog-and-alert-dialog, popover]
---

# Context menu

A +2 menu that opens at the pointer on right-click or long press, sharing the row, shortcut and
submenu rules of [menu](menu.md).

## Use it when / not when

- Secondary actions on a surface: a canvas, a list row, a file, an image.
- A visible button that opens the same actions: [menu](menu.md).
- Actions the user must find by looking: a context menu is a shortcut, not the only path.
- Search across the whole app: [command-menu](command-menu.md).
- Text fields: leave the browser's own menu alone (see Gotchas).

## Quick start

```ts
import { RU_MENU, RuIcon, RuKbd, ruCopy } from '@reazndev/ruby-ui';
// imports: [RU_MENU, RuIcon, RuKbd]
```

```html
<div [ruContextMenuTrigger]="canvas">Right-click or long press</div>

<ng-template #canvas>
  <ru-context-menu>
    <button ruMenuItem><ru-icon [icon]="copy" />Copy<ru-kbd keys="mod+c" /></button>
    <hr />
    <button ruMenuItemCheckbox [(checked)]="grid">Show grid</button>
  </ru-context-menu>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruContextMenuTrigger]` (RuContextMenuTrigger) | from primitive: ruContextMenuTrigger, ruContextMenuTriggerDisabled, ruContextMenuTriggerContext |
| `ru-context-menu` (RuContextMenu) | – |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `ruContextMenuTriggerDisabled` | boolean | Stops the menu on an item that has nothing to offer |
| `ruContextMenuTriggerContext` | any (ng-primitives context) | Data for the menu template |

- Rows, checkable items, submenus and `danger` are the same as [menu](menu.md). Use that guide's
  options for them.
- The menu opens at the pointer, with a 2px offset from it.

## Patterns

```html
<!-- A submenu inside the context menu -->
<ng-template #canvas>
  <ru-context-menu>
    <button ruMenuItem><ru-icon [icon]="copy" />Copy<ru-kbd keys="mod+c" /></button>
    <button ruMenuItem [ruSubmenuTrigger]="arrange">Arrange</button>
  </ru-context-menu>
</ng-template>

<!-- A locked row keeps the trigger but turns the menu off -->
<div class="row" [ruContextMenuTrigger]="rowMenu" [ruContextMenuTriggerDisabled]="locked()">Aurora</div>
```

## Design advice

- Show a hint next to the surface, such as "Right-click or long press", in muted text. Nothing else
  tells people the menu exists.
- Give the same items the visible menu for that object has. A different set confuses people.
- Put `danger` on the last row, and confirm the action in a dialog.
- Leave text inputs to the browser's own menu, where copy, paste and spelling live.

## Accessibility and motion

- Long press opens it on touch.
- Once open, the keyboard and ARIA behaviour is the same as [menu](menu.md), from ng-primitives.
- Motion: the menu grows from the corner floating-ui placed it at. It does not grow from a trigger's
  centre, because there is none at the pointer.

## Gotchas

- Context menus close on page scroll by default. Set `provideRuOverlays({ scrollBehavior: 'reposition' })`
  for the part of the app where they should follow the surface instead.
- Right-click replaces the browser's menu for everything under the trigger. Don't attach it to text
  inputs or to areas where the browser menu is needed.
