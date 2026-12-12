---
name: Toolbar
group: Actions
classes: [RuToolbar, RuToolbarItem, RuToolbarSeparator]
selectors: [ru-toolbar, [ruToolbarItem], ru-toolbar-separator]
showcase: /act-toolbar
summary: A row or column of controls with arrow-key focus, where selected toggles side by side fuse into one shape, for editor and format bars
layer: −1 (well, default) or none
related: [action-bar, icon-button, toggle-button, button, button-group, toggle-group]
---

# Toolbar

A well of controls with one tab stop and arrow-key movement. Adjacent selected toggles fuse into
one shape. A separator or a gap ends the run.

## Use it when / not when

- A group of tools for one editor or view: Bold, Italic, Link; Align left, center, right.
- Item actions that need a sliding tooltip: [action-bar](action-bar.md).
- Joined buttons that are not a keyboard tool row: [button-group](button-group.md).
- A list of commands: [menu](menu.md).
- One choice from several: [segmented-control](segmented-control.md).

## Quick start

```ts
import { RuIconButton, RuToggleButton, RuToolbar, RuToolbarItem, RuToolbarSeparator, ruBold, ruItalic, ruLink } from '@reazndev/ruby-ui';
// imports: [RuToolbar, RuToolbarItem, RuToolbarSeparator, RuIconButton, RuToggleButton]
// in the class: protected readonly bold = ruBold; italic = ruItalic; link = ruLink; isBold = signal(false);
```

```html
<ru-toolbar aria-label="Format">
  <button ruToggleButton ruToolbarItem iconOnly [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
  <button ruToggleButton ruToolbarItem iconOnly [icon]="italic" aria-label="Italic"></button>
  <ru-toolbar-separator />
  <button ruIconButton ruToolbarItem [icon]="link" aria-label="Link"></button>
</ru-toolbar>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-toolbar` (RuToolbar) | `surface: 'well' \| 'none' = 'well'`<br>from primitive: orientation |
| `[ruToolbarItem]` (RuToolbarItem) | from primitive: ruToolbarItemDisabled |
| `ru-toolbar-separator` (RuToolbarSeparator) | – |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `surface` | `well` (default), `none` | `well`: a −1 tray behind the row. `none`: a bare row on a surface that already has its own tray |
| `orientation` | `horizontal` (default), `vertical` | A vertical rail of tools |

- Every control in the bar gets `ruToolbarItem`.
- `ru-toolbar-separator` is a 1px divider between groups. It ends a fused run.
- `ruToolbarItemDisabled` takes an item out of the arrow-key ring. Also set `disabled` so it looks
  disabled.

## Patterns

```html
<!-- Vertical rail of toggles -->
<ru-toolbar orientation="vertical" aria-label="Tools">
  <button ruToggleButton ruToolbarItem iconOnly [(selected)]="showList" [icon]="list" aria-label="List"></button>
  <button ruToggleButton ruToolbarItem iconOnly [(selected)]="showCode" [icon]="code" aria-label="Code"></button>
</ru-toolbar>

<!-- Bare row of text and toggle actions inside a card -->
<ru-toolbar surface="none" aria-label="Selection">
  <button ruButton ruToolbarItem variant="ghost" size="sm">Comment</button>
  <ru-toolbar-separator />
  <button ruToggleButton ruToolbarItem iconOnly size="sm" [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
</ru-toolbar>

<!-- Selected toggles side by side fuse into one shape -->
<ru-toolbar aria-label="Style">
  <button ruToggleButton ruToolbarItem iconOnly [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
  <button ruToggleButton ruToolbarItem iconOnly [(selected)]="isItalic" [icon]="italic" aria-label="Italic"></button>
</ru-toolbar>
```

## Design advice

- One toolbar per editor or section. Group related items with separators.
- Use ghost buttons and toggles. Selected toggles side by side fuse into one shape.
- Keep one size inside a toolbar.
- Mark every item. An unmarked button is outside the hover zone and the focus ring.

## Accessibility and motion

- One tab stop for the whole bar. Arrow keys move between items (ng-primitives toolbar).
- Icon-only items need an `aria-label`.
- The item nearest the pointer is hot, and keyboard focus moves the hot item too.
- Motion: fused runs change shape as items turn on, off, reorder or leave. Each item follows the Button
  and Toggle rules, except that a fused item does not push on hover or press: it tints its segment,
  since the shared surface stays still.

## Gotchas

- The bar sets `gap: 0` so items touch. A CSS gap between items ends every fused run.
- Two selected toggles with a separator between them do not fuse.
- The toolbar has no tooltips. Use [action-bar](action-bar.md) when items need them.
