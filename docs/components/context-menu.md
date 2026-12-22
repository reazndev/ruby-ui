---
name: Context menu
group: Overlays
classes: [RubyContextMenuTrigger, RubyContextMenu]
selectors: [[rubyContextMenuTrigger], ruby-context-menu]
showcase: /context-menu
summary: A menu that opens at the pointer on right-click or long press; reach for it for extra actions on a canvas, row or item whose main actions are visible elsewhere
layer: +1
related: [menu, command-menu, dialog-and-alert-dialog, popover]
---

# Context menu

A [+1](../terms.md#layers) menu that opens at the pointer on right-click or long press, sharing the row, shortcut and
submenu rules of [menu](menu.md).

## Use it when / not when

- Secondary actions on a surface: a canvas, a list row, a file, an image.
- A visible button that opens the same actions: [menu](menu.md).
- Actions the user must find by looking: a context menu is a shortcut, not the only path.
- Search across the whole app: [command-menu](command-menu.md).
- Text fields: leave the browser's own menu alone (see Gotchas).

## Quick start

```ts
import { RubyKbd } from '@reazndev/ruby-ui/kbd';
import { RubyIcon, rubyCopy } from '@reazndev/ruby-ui/icons';
import { RubyMenuImports } from '@reazndev/ruby-ui/menu';
// imports: [RubyMenuImports, RubyIcon, RubyKbd]
// in the class
protected readonly copy = rubyCopy;
protected grid = false;
```

```html
<div [rubyContextMenuTrigger]="canvas">Right-click or long press</div>

<ng-template #canvas>
  <ruby-context-menu>
    <button rubyMenuItem><ruby-icon [icon]="copy" />Copy<ruby-kbd keys="mod+c" /></button>
    <hr />
    <button rubyMenuItemCheckbox [(checked)]="grid">Show grid</button>
  </ruby-context-menu>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyContextMenuTrigger]` as rubyContextMenuTrigger (RubyContextMenuTrigger) | `(rubyContextMenuTriggerOpenChange): boolean`<br>from primitive: rubyContextMenuTrigger, rubyContextMenuTriggerDisabled, rubyContextMenuTriggerContext, rubyContextMenuTriggerContainer, rubyContextMenuTriggerOffset, rubyContextMenuTriggerFlip, rubyContextMenuTriggerShift, rubyContextMenuTriggerScrollBehavior |
| `ruby-context-menu` (RubyContextMenu) | – |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `rubyContextMenuTriggerDisabled` | boolean | Stops the menu on an item that has nothing to offer |
| `rubyContextMenuTriggerContext` | any (ng-primitives context) | Data for the menu template |

- Rows, checkable items, submenus and `danger` are the same as [menu](menu.md). Use that guide's
  options for them.
- The menu opens at the pointer, with a 2px offset from it.

## Patterns

```html
<!-- A submenu inside the context menu -->
<ng-template #canvas>
  <ruby-context-menu>
    <button rubyMenuItem><ruby-icon [icon]="copy" />Copy<ruby-kbd keys="mod+c" /></button>
    <button rubyMenuItem [rubySubmenuTrigger]="arrange">Arrange</button>
  </ruby-context-menu>
</ng-template>

<!-- A locked row keeps the trigger but turns the menu off -->
<div class="row" [rubyContextMenuTrigger]="rowMenu" [rubyContextMenuTriggerDisabled]="locked()">Pesto</div>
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

- Set `#trigger="rubyContextMenuTrigger"` on the trigger. Call `trigger.show()` or `trigger.hide()` and
  listen to `(rubyContextMenuTriggerOpenChange)` for changes. The menu shifts away from the viewport edge.

- Context menus close on page scroll by default. Set `provideRubyOverlays({ scrollBehavior: 'reposition' })`
  for the part of the app where they should follow the surface instead, or
  `provideRuby({ overlays: { scrollBehavior } })` for the whole app.
- Right-click replaces the browser's menu for everything under the trigger. Don't attach it to text
  inputs or to areas where the browser menu is needed.

- `rubyContextMenuTriggerScrollBehavior` controls what happens when the page scrolls.
