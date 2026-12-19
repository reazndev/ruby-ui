---
name: Icon button
group: Actions
classes: [RubyIconButton]
selectors: [button[rubyIconButton], a[rubyIconButton]]
showcase: /icon-button
summary: A button with only an icon and a required accessible name, for familiar tools in headers, cards and toolbars
layer: +1 for primary, danger and float; secondary is a flat fill, ghost has no layer
related: [button, toolbar, copy-button, toggle-button, tooltip]
---

# Icon button

## Example structure

```text
button rubyIconButton
button rubyIconButton
button rubyIconButton
```

A button that shows only an icon, on the same ng-primitives button and shape engine as Button: a
ghost G2 square by default, or a circle with `round`.

## Use it when / not when

- Use it for a glyph most readers know at once: close, settings, more, copy, add.
- Icon plus a word: [button](button.md) with `[icon]`. A glyph that needs a word to be understood
  is not clear alone.
- On/off state (Bold, Mute): [toggle-button](toggle-button.md) with `iconOnly`.
- Copying a value, with the check feedback built in: [copy-button](copy-button.md).
- Several tools that need one tab stop and arrow keys: [toolbar](toolbar.md). Add `tooltips` to show each label on hover and focus.

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyPlus } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports]
// in the class: protected readonly plus = rubyPlus;
```

```html
<button rubyIconButton [icon]="plus" aria-label="New issue"></button>
<button rubyIconButton variant="primary" round [icon]="plus" aria-label="New issue"></button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[rubyIconButton], a[rubyIconButton]` as rubyIconButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`type: 'button' \| 'submit' \| 'reset' = 'button'`<br>`variant: 'primary' \| 'secondary' \| 'float' \| 'ghost' \| 'danger' = 'ghost'`<br>`icon: RubyIconData = required`<br>`aria-label: string = required`<br>`round: boolean = false`<br>from primitive: disabled, loading |
<!-- api:end -->

## Options

| Variant | Looks like | Use it for |
|---|---|---|
| `ghost` (default) | No fill until hover | Headers, dense rows, tools inside cards and lists |
| `secondary` | Quiet neutral fill | A control that must read as a button on a busy surface |
| `float` | +1 popup paint | Controls over photos and video, so they stay readable |
| `primary` | Ruby cap lit from the top center | The one icon action of a view, such as compose or add |
| `danger` | Red cap with the same highlight | A destructive icon inside a confirming dialog |

- `round`: a circle instead of the G2 square. Use it for a single standalone action; keep squares
  in a row.
- `size`: `sm` for dense toolbars, `md` (default), `lg` for hero areas.

## Patterns

```ts
import { RubyTooltipTrigger } from '@reazndev/ruby-ui/overlays';
import { rubyEllipsis, rubyCopy } from '@reazndev/ruby-ui/icons';
// imports: [RubyTooltipTrigger]

// In the component
protected readonly more = rubyEllipsis;
protected readonly copy = rubyCopy;
```

```html
<!-- Card header tool: ghost, with a tooltip that says the same as the label -->
<button rubyIconButton [icon]="more" aria-label="More" rubyTooltip="More actions"></button>

<!-- Round primary add button, one per view -->
<button rubyIconButton variant="primary" round [icon]="plus" aria-label="New"></button>

<!-- Busy while saving: the spinner takes the icon's place, clicks are ignored -->
<button rubyIconButton variant="secondary" [icon]="copy" aria-label="Copy" [loading]="busy()"></button>
```

`rubyTooltip` needs `RubyTooltipTrigger` in the component's imports.

## Design advice

- Pick glyphs readers already know. If a glyph needs a word to make sense, use a button with text.
- Pair it with a tooltip, and keep the tooltip text the same as `aria-label`.
- Use ghost in dense UI. Use primary only when the icon is the main action of its area.
- One `primary` icon per view.
- Keep one size per row.

## Accessibility and motion

- The icon stays centered in the square or circle. Adding a label to a copy button switches it to the spacing of a regular button.
- `aria-label` is a required input: Angular will not compile the template without it. The name is
  the only label, so it must say what the button does.
- Focus ring, pressed state and `disabled` (also `disabled="soft"`, as on Button) come from
  ng-primitives.
- `loading` sets `aria-busy`, keeps focus and ignores clicks. The spinner is the icon size, so the
  button keeps its width.
- The face, icon and focus ring scale together on hover and press. The hit area stays fixed.
  On primary and danger buttons, the highlight spreads on hover. Pressing compresses it
  and shifts the light to the lower rim.
  The icon and spinner both enter from below and exit through the top. At Instant they swap in place.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-icon-button-size` | Width and height | `--h-sm` / `--h-md` / `--h-lg` (28 / 34 / 40px) |
| `--ruby-icon-button-radius` | Corner radius of the square; `round` stays a circle | `min(--r, 10px)` |
| `--ruby-icon-button-icon-size` | Icon size | 16 / 18 / 20px |

Set them on one button, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `variant` defaults to `ghost` here, unlike Button (`secondary`).
- `icon` is required and takes icon data (`[icon]="plus"`), not an `<ruby-icon>` child.
- `type` defaults to `button`. Set `type="submit"` for a form's submit button.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import {
  rubyBell,
  rubyCopy,
  rubyHeart,
  rubyMoreHorizontal,
  rubyPlus,
} from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports],
  templateUrl: './example.html',
})
export class Example {
  protected readonly icons = [
    { icon: rubyCopy, label: 'Copy' },
    { icon: rubyHeart, label: 'Like' },
    { icon: rubyBell, label: 'Notifications' },
    { icon: rubyMoreHorizontal, label: 'More' },
  ];
  protected readonly plus = rubyPlus;
}
```

```html
@for (i of icons; track i.label) {
  <button
    rubyIconButton
    [icon]="i.icon"
    [aria-label]="i.label"
  ></button>
}

@for (i of icons; track i.label) {
  <button
    rubyIconButton
    variant="secondary"
    round
    [icon]="i.icon"
    [aria-label]="i.label"
  ></button>
}
<button
  rubyIconButton
  variant="primary"
  round
  [icon]="plus"
  aria-label="New"
></button>
```
