---
name: Toolbar
group: Actions
classes: [RubyToolbar, RubyToolbarItem, RubyToolbarGroup, RubyToolbarToggle]
selectors: [ruby-toolbar, [rubyToolbarItem], ruby-toolbar-group, button[rubyToolbarToggle]]
showcase: /toolbar
summary: A row or column with arrow-key navigation. A highlight slides between single-choice buttons. Adjacent selections in a multiple-choice group share one shape.
layer: −1 (well, default) or none
related: [icon-button, toggle-button, button, button-group, toggle-group]
---

# Toolbar

A [well](../terms.md#well) of controls with one tab stop and arrow-key movement. Adjacent selected toggles [fuse](../terms.md#fused-shapes) into
one shape. A separator or a gap ends the run. A `ruby-toolbar-group` gives a set of toggles one
value: pick one (alignment), shown by one highlight that slides to the pick, or any number (marks).

## Use it when / not when

- A group of tools for one editor or view: Bold, Italic, Link; Align left, center, right.
- For message actions, add `tooltips`. The tooltip follows the hovered or focused button and opens
  in place. With the pointer it then slides between buttons and swaps the label in the direction
  of travel. With the keyboard it jumps to the focused button, so held arrow keys never lag.
- Joined buttons that are not a keyboard tool row: [button-group](button-group.md).
- A list of commands: [menu](menu.md).
- One choice from several inside the bar, such as alignment: a `single` group.
- One choice from several outside a toolbar: [segmented-control](segmented-control.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { RubyToggleButton } from '@reazndev/ruby-ui/toggle-button';
import { RubyToolbarImports } from '@reazndev/ruby-ui/toolbar';
import { rubyBold, rubyItalic, rubyLink } from '@reazndev/ruby-ui/icons';
import { RubySeparator } from '@reazndev/ruby-ui/separator';
// imports: [RubyToolbarImports, RubySeparator, RubyButtonImports, RubyToggleButton]

protected readonly bold = rubyBold;
protected readonly italic = rubyItalic;
protected readonly link = rubyLink;
protected readonly isBold = signal(false);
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
| `ruby-toolbar-group` (RubyToolbarGroup) | `type: 'single' \| 'multiple' = 'single'`<br>`[(value)]: T[] = []`<br>`disabled: boolean = false` |
| `button[rubyToolbarToggle]` as rubyToolbarToggle (RubyToolbarToggle) | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`icon: RubyIconData \| null = null`<br>`iconOn: RubyIconData \| null = null`<br>`iconOnly: boolean = false`<br>from primitive: rubyToolbarToggle, disabled |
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

| `ruby-toolbar-group` input | Values | Use it for |
|---|---|---|
| `type` | `single` (default), `multiple` | `single`: one item on, like radio buttons; a picked item stays on when pressed again. `multiple`: any number on, each press turns one on or off |
| `value` | an array of item values | The items that are on. A `single` group holds at most one, so read `value()[0]` |
| `disabled` | boolean | Locks every item in the group |

- Items in a group are `button[rubyToolbarToggle]="value"`. They take the same `icon`, `iconOn`,
  `size` and `iconOnly` inputs as `rubyToggleButton` and look the same.
- A `multiple` group draws nothing: its items fuse like other toggles. A `single` group draws one
  highlight under its pick, with the picked button's corner, and its items never fuse.
- Put a separator on each side of a group when it sits between other items.

Set an app-wide default with `provideRuby({ defaults: { toolbar: { tooltips: true } } })`, or with `provideRubyDefaults` for one part of the app. An input on the element wins. See [component defaults](../configuration.md#component-defaults).

## Patterns

```ts
import { rubyList, rubyCode } from '@reazndev/ruby-ui/icons';

// In the component
protected readonly list = rubyList;
protected readonly code = rubyCode;
```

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

<!-- Marks as one value: any number on -->
<ruby-toolbar-group type="multiple" [(value)]="marks" aria-label="Marks">
  <button rubyToolbarToggle="bold" iconOnly [icon]="bold" aria-label="Bold"></button>
  <button rubyToolbarToggle="italic" iconOnly [icon]="italic" aria-label="Italic"></button>
</ruby-toolbar-group>

<!-- Selected toggles side by side fuse into one shape -->
<ruby-toolbar aria-label="Style">
  <button rubyToggleButton rubyToolbarItem iconOnly [(selected)]="isBold" [icon]="bold" aria-label="Bold"></button>
  <button rubyToggleButton rubyToolbarItem iconOnly [(selected)]="isItalic" [icon]="italic" aria-label="Italic"></button>
</ruby-toolbar>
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
- With `tooltips`, a row's tooltip stays at least 8px inside the viewport's sides and inside
  the container the bar scrolls in. It opens above the bar, or below when that container or the
  window has no room above. If a button's
  `aria-label` changes while its tooltip is open, the tooltip changes with it.
- Motion: in a `single` group the highlight slides to the new pick at full size, along the row or
  column, and blurs while it travels. It snaps when the keyboard picks and at [Instant](../terms.md#speed-and-instant) speed. A new
  pick during a slide turns the highlight around from where it is.
- Fused runs change shape as items turn on, off, reorder or leave. Each item follows the Button
  and Toggle rules, except that toggles do not push on hover or press, on or off: they tint. The
  fused surface stays still, and a toggle that pushed while off would jump as it joins a run.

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
- The pick of a `single` group does not fuse with a selected toggle next to the group. Put a
  separator between them.
- With `tooltips`, label each icon button with `aria-label`. Add `aria-keyshortcuts` to show a shortcut. Leave space above a row or to the right of a column.
- Do not add `rubyToolbarItem` to a `rubyToolbarToggle`. It is already an item, and a second marker
  registers it twice in the arrow-key ring.
- A `rubyToolbarToggle` outside a `ruby-toolbar-group` throws: it has no group to hold its value. Use
  `rubyToggleButton` for a lone toggle.
