---
name: Toolbar
group: Actions
classes: [RubyToolbar, RubyToolbarItem]
selectors: [ruby-toolbar, [rubyToolbarItem]]
showcase: /toolbar
summary: A row or column of controls with arrow-key focus, where selected toggles side by side fuse into one shape, for editor and format bars
layer: −1 (well, default) or none
related: [icon-button, toggle-button, button, button-group, toggle-group]
---

# Toolbar

A well of controls with one tab stop and arrow-key movement. Adjacent selected toggles fuse into
one shape. A separator or a gap ends the run.

## Use it when / not when

- A group of tools for one editor or view: Bold, Italic, Link; Align left, center, right.
- For message actions, add `tooltips`. The tooltip follows the hovered or focused button.
- Joined buttons that are not a keyboard tool row: [button-group](button-group.md).
- A list of commands: [menu](menu.md).
- One choice from several: [segmented-control](segmented-control.md).

## Quick start

```ts
import { RubyButtonImports, RubyToggleButton, RubyToolbarImports } from '@reazndev/ruby-ui/actions';
import { rubyBold, rubyItalic, rubyLink } from '@reazndev/ruby-ui/icons';
import { RubySeparator } from '@reazndev/ruby-ui/layout';
// imports: [RubyToolbarImports, RubySeparator, RubyButtonImports, RubyToggleButton]
// in the class: protected readonly bold = rubyBold; italic = rubyItalic; link = rubyLink; isBold = signal(false);
```

```html
<ruby-toolbar aria-label="Format">
  <button rubyToggleButton rubyToolbarItem iconOnly [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
  <button rubyToggleButton rubyToolbarItem iconOnly [icon]="italic" aria-label="Italic"></button>
  <ruby-separator orientation="vertical" />
  <button rubyIconButton rubyToolbarItem [icon]="link" aria-label="Link"></button>
</ruby-toolbar>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-toolbar` (RubyToolbar) | `surface: 'well' \| 'none' = 'well'`<br>`tooltips: boolean = false`<br>from primitive: orientation |
| `[rubyToolbarItem]` (RubyToolbarItem) | from primitive: rubyToolbarItemDisabled |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `surface` | `well` (default), `none` | `well`: a −1 tray behind the row. `none`: a bare row on a surface that already has its own tray |
| `orientation` | `horizontal` (default), `vertical` | A vertical rail of tools |
| `tooltips` | `false` (default), `true` | Slide one tooltip between labeled controls on hover or keyboard focus. |

- Every control in the bar gets `rubyToolbarItem`.
- Import [RubySeparator](separator.md) for a divider. Use a vertical divider in a row and a horizontal divider in a column. It ends a fused run.
- `rubyToolbarItemDisabled` takes an item out of the arrow-key ring. Also set `disabled` so it looks
  disabled.

## Patterns

```html
<!-- Vertical rail of toggles -->
<ruby-toolbar tooltips orientation="vertical" aria-label="Tools">
  <button rubyToggleButton rubyToolbarItem iconOnly [(selected)]="showList" [icon]="list" aria-label="List"></button>
  <button rubyToggleButton rubyToolbarItem iconOnly [(selected)]="showCode" [icon]="code" aria-label="Code"></button>
</ruby-toolbar>

<!-- Bare row of text and toggle actions inside a card -->
<ruby-toolbar surface="none" aria-label="Selection">
  <button rubyButton rubyToolbarItem variant="ghost" size="sm">Comment</button>
  <ruby-separator orientation="vertical" />
  <button rubyToggleButton rubyToolbarItem iconOnly size="sm" [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
</ruby-toolbar>

<!-- Selected toggles side by side fuse into one shape -->
<ruby-toolbar aria-label="Style">
  <button rubyToggleButton rubyToolbarItem iconOnly [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
  <button rubyToggleButton rubyToolbarItem iconOnly [(selected)]="isItalic" [icon]="italic" aria-label="Italic"></button>
</ruby-toolbar>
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

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-toolbar-padding` | Space between the tray edge and its items | 4px |
| `--ruby-toolbar-radius` | Corner radius of the tray; the G2 shape follows it | `--r` + 4px (pill) |
| `--ruby-toolbar-tip-height` | Height of the sliding tooltip (`tooltips`) | 26px |
| `--ruby-toolbar-tip-radius` | Corner radius of the tooltip | 9px |
| `--ruby-toolbar-tip-font-size` | Tooltip text size | 12px |

Set them on one element, a container or `:root`. The items are buttons, so the [Button](button.md)
variables size them. See [Restyling](../restyling.md).

## Gotchas

- The bar sets `gap: 0` so items touch. A CSS gap between items ends every fused run.
- Two selected toggles with a separator between them do not fuse.
- With `tooltips`, label each icon button with `aria-label`. Add `aria-keyshortcuts` to show a shortcut. Leave space above a row or to the right of a column.
