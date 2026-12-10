---
name: Menubar
group: Overlays
classes: [RuMenubar, RuMenubarItem]
selectors: [ru-menubar, "[ruMenubarItem]"]
showcase: /ovl-menubar
summary: A desktop-style File / Edit / View bar of menus; reach for it in editors and tools with many commands
layer: −2 well (or bare), menus +2
related: [menu, toolbar, navigation-menu, command-menu]
---

# Menubar

A row of top-level entries that each open an `ru-menu`. Once a menu is open, pointing at another
entry or pressing ← / → switches to it; one highlight springs between the entries and rises to a
raised cap on the open one.

## Use it when / not when

- An editor or a tool with many commands grouped by topic (File, Edit, View).
- A few actions for one object: a [menu](menu.md) on a button.
- Site navigation with links and panels: [navigation menu](navigation-menu.md).
- A row of always-visible controls: [toolbar](toolbar.md).
- Search across commands: [command menu](command-menu.md), and keep the menubar for discovery.

## Quick start

```ts
import { RU_MENU, RuMenubar, RuMenubarItem, RuKbd } from '@reazndev/ruby-ui';
// imports: [RU_MENU, RuMenubar, RuMenubarItem, RuKbd]
```

```html
<ru-menubar aria-label="Editor">
  <button [ruMenubarItem]="file">File</button>
  <button [ruMenubarItem]="edit">Edit</button>
</ru-menubar>

<ng-template #file>
  <ru-menu>
    <button ruMenuItem>New<ru-kbd keys="mod+n" /></button>
    <button ruMenuItem [ruSubmenuTrigger]="recent">Open recent</button>
  </ru-menu>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-menubar` (RuMenubar) | `surface: 'well' \| 'none' = 'well'` |
| `[ruMenubarItem]` (RuMenubarItem) | from primitive: ruMenubarItem, disabled |
<!-- api:end -->

## Options

| Element or input | Values | Use it for |
| --- | --- | --- |
| `surface` | `well` (default), `none` | A −2 tray like the toolbar, or bare for an app's title bar |
| `[ruMenubarItem]` | a `TemplateRef` with an `ru-menu` | One entry; `disabled` turns it off |

Everything inside the menus (checkable rows, radio groups, submenus, shortcuts) is [menu](menu.md).

## Patterns

```html
<!-- In a title bar -->
<header class="titlebar">
  <span class="app">Ruby Notes</span>
  <ru-menubar surface="none" aria-label="Notes">…</ru-menubar>
</header>
```

## Design advice

- Keep to a handful of entries with one-word names. Put the most-used commands first in each menu.
- Show shortcuts with `ru-kbd` in the rows; the menubar is how people learn them.
- Don't hide the only path to a command in a menubar on touch-first screens; mirror it in a toolbar
  or a [command menu](command-menu.md).

## Accessibility and motion

- `role="menubar"` with `menuitem` entries and one tab stop: ← / → move between entries
  (ng-primitives roving focus), ↓ / Enter / Space open. Inside an open menu, ← / → close it and
  open the neighbour, except → on a row with a submenu, which opens the submenu. Escape closes and
  returns focus to the entry.
- Give the bar an `aria-label`.
- Motion: one highlight springs between entries and blurs while it travels; the nearest entry is
  always hot, so the gaps between entries are never dead. Menus grow from their entry.

## Gotchas

- Entries must be direct content of `ru-menubar` (not stamped from an `ng-template` declared
  elsewhere), so they find their bar.
- Clicking the open entry closes its menu, as in desktop apps.
