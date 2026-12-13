---
name: Toolbar
group: Actions
classes: [RuToolbar, RuToolbarItem, RuToolbarSeparator, RuToolbarGroup, RuToolbarToggle]
selectors: [ru-toolbar, [ruToolbarItem], ru-toolbar-separator, ru-toolbar-group, button[ruToolbarToggle]]
showcase: /act-toolbar
summary: A row or column of controls with arrow-key focus, where selected toggles side by side fuse into one shape and groups pick one or many, for editor and format bars
layer: −1 (well, default) or none
related: [action-bar, icon-button, toggle-button, button, button-group, toggle-group]
---

# Toolbar

A well of controls with one tab stop and arrow-key movement. Adjacent selected toggles fuse into
one shape. A separator or a gap ends the run. A `ru-toolbar-group` gives a set of toggles one
value: pick one (alignment) or any number (marks).

## Use it when / not when

- A group of tools for one editor or view: Bold, Italic, Link; Align left, center, right.
- Item actions that need a sliding tooltip: [action-bar](action-bar.md).
- Joined buttons that are not a keyboard tool row: [button-group](button-group.md).
- A list of commands: [menu](menu.md).
- One choice from several inside the bar, such as alignment: a `single` group.
- One choice from several outside a toolbar: [segmented-control](segmented-control.md).

## Quick start

```ts
import { RuIconButton, RuToggleButton, RuToolbar, RuToolbarGroup, RuToolbarItem, RuToolbarSeparator, RuToolbarToggle } from '@reazndev/ruby-ui';
// imports: [RuToolbar, RuToolbarItem, RuToolbarSeparator, RuToolbarGroup, RuToolbarToggle, RuIconButton, RuToggleButton]
// in the class: isBold = signal(false); align = signal(['left']); plus the icons (ruBold, ruAlignLeft, …)
```

```html
<ru-toolbar aria-label="Format">
  <button ruToggleButton ruToolbarItem iconOnly [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
  <button ruToggleButton ruToolbarItem iconOnly [icon]="italic" aria-label="Italic"></button>
  <ru-toolbar-separator />
  <ru-toolbar-group type="single" [(value)]="align" aria-label="Align">
    <button ruToolbarToggle="left" iconOnly [icon]="alignLeft" aria-label="Align left"></button>
    <button ruToolbarToggle="center" iconOnly [icon]="alignCenter" aria-label="Align center"></button>
    <button ruToolbarToggle="right" iconOnly [icon]="alignRight" aria-label="Align right"></button>
  </ru-toolbar-group>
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
| `ru-toolbar-group` (RuToolbarGroup) | `type: 'single' \| 'multiple' = 'single'`<br>`[(value)]: T[] = []`<br>`disabled: boolean = false` |
| `button[ruToolbarToggle]` as ruToolbarToggle (RuToolbarToggle) | `icon: RuIconData \| null = null`<br>`iconOn: RuIconData \| null = null`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`iconOnly: boolean = false`<br>from primitive: ruToolbarToggle, disabled |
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

| `ru-toolbar-group` input | Values | Use it for |
|---|---|---|
| `type` | `single` (default), `multiple` | `single`: one item on, like radio buttons; a picked item stays on when pressed again. `multiple`: any number on, each press turns one on or off |
| `value` | an array of item values | The items that are on. A `single` group holds at most one, so read `value()[0]` |
| `disabled` | boolean | Locks every item in the group |

- Items in a group are `button[ruToolbarToggle]="value"`. They take the same `icon`, `iconOn`,
  `size` and `iconOnly` inputs as `ruToggleButton` and look the same.
- The group draws nothing. Put a separator on each side of it when it sits between other items.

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

<!-- Marks as one value: any number on -->
<ru-toolbar-group type="multiple" [(value)]="marks" aria-label="Marks">
  <button ruToolbarToggle="bold" iconOnly [icon]="bold" aria-label="Bold"></button>
  <button ruToolbarToggle="italic" iconOnly [icon]="italic" aria-label="Italic"></button>
</ru-toolbar-group>

<!-- Selected toggles side by side fuse into one shape -->
<ru-toolbar aria-label="Style">
  <button ruToggleButton ruToolbarItem iconOnly [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
  <button ruToggleButton ruToolbarItem iconOnly [(selected)]="isItalic" [icon]="italic" aria-label="Italic"></button>
</ru-toolbar>
```

## Design advice

- One toolbar per editor or section. Group related items with separators.
- Use ghost buttons and toggles. Selected toggles side by side fuse into one shape.
- Options that exclude each other, such as alignment or list style, go in a `single` group, so the
  bar never shows two of them on.
- The tray's corners follow its icon items (`--r-icon` plus the padding), so the bar reads as a
  rounded square, not a pill. Lower `--r` and both follow, with the same gap to the edge.
- Keep one size inside a toolbar.
- Mark every item. An unmarked button is outside the hover zone and the focus ring.

## Accessibility and motion

- One tab stop for the whole bar. Arrow keys move between items (ng-primitives toolbar), across
  group edges too: a group joins the bar's arrow-key ring instead of starting its own.
- A `single` group reads as radio buttons (`role="radio"`, `aria-checked`); a `multiple` group as
  pressed buttons (`aria-pressed`). Focus moves without picking; Enter or Space picks.
- Give each group an `aria-label`.
- Icon-only items need an `aria-label`.
- The item nearest the pointer is hot, and keyboard focus moves the hot item too.
- Motion: fused runs change shape as items turn on, off, reorder or leave. Each item follows the Button
  and Toggle rules, except that toggles do not push on hover or press, on or off: they tint. The
  fused surface stays still, and a toggle that pushed while off would jump as it joins a run.

## Gotchas

- The bar sets `gap: 0` so items touch. A CSS gap between items ends every fused run.
- Two selected toggles with a separator between them do not fuse.
- Do not add `ruToolbarItem` to a `ruToolbarToggle`. It is already an item, and a second marker
  registers it twice in the arrow-key ring.
- A `ruToolbarToggle` outside a `ru-toolbar-group` throws: it has no group to hold its value. Use
  `ruToggleButton` for a lone toggle.
- The toolbar has no tooltips. Use [action-bar](action-bar.md) when items need them.
