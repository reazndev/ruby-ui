---
name: Interactive
group: Foundations
classes: [RubyInteractive]
selectors: [[rubyInteractive]]
showcase: /interactions
summary: Hover, press and keyboard focus states for any custom element, so it sinks, presses and rings like a built-in control
layer: none (its states change the paint of the layer it sits on)
related: [shape, layer, hover-zone, button, icon-button]
---

# Interactive

## Example structure

```text
button rubyShape rubyInteractive rubyLayer rubyPaint
button rubyShape rubyInteractive rubyLayer rubyPaint
button rubyShape rubyInteractive rubyLayer
div rubyShape rubyInteractive rubyLayer
button rubyShape rubyInteractive rubyInteractiveDisabled rubyLayer rubyPaint
```

Gives any element the shared hover, press and keyboard focus states, so a custom shaped surface
sinks, presses and rings like the built-in controls.

## Use it when / not when

- Use it on a custom element that should react like a control: a shaped chip, a card that opens
  something, a custom trigger.
- Built-in controls already have these states, such as [button](button.md) and
  [icon-button](icon-button.md). Adding it there does nothing new.
- A group of items where only the nearest one should highlight: [hover-zone](hover-zone.md).
- Decoration that cannot be clicked or focused: don't use it.

## Quick start

```ts
import { RubyInteractive, RubyLayer, RubyShape } from '@reazndev/ruby-ui';
// imports: [RubyShape, RubyLayer, RubyInteractive]
```

```html
<button class="pill" rubyShape rubyInteractive rubyLayer="1" rubyPaint="control">Save</button>
<div class="card" tabindex="0" rubyShape rubyInteractive rubyLayer="1">Open</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyInteractive]` | `rubyInteractiveDisabled: boolean = false` |
<!-- api:end -->

## Options

| State | Attribute | Motion | Look on a shaped +1 element |
|---|---|---|---|
| Hover | `data-hover` (or `data-hot` from a hover zone) | Scales to `--push-hover` | Hover paint, tighter shadow |
| Press | `data-press` | Scales to `--push` | Drop shadow goes, inner shadow appears |
| Keyboard focus | `data-focus-visible` | None | Focus ring that follows the outline |

- `rubyInteractiveDisabled`: boolean. Sets `data-disabled`, which turns hover and press off.

## Patterns

```ts
import { RubyIcon, rubyFunnel } from '@reazndev/ruby-ui/icons';
// imports: [RubyIcon]

// In the component
protected readonly filter = rubyFunnel;
```

```html
<!-- A shaped icon trigger -->
<button type="button" class="chip" rubyShape rubyInteractive rubyLayer="1" rubyPaint="control" aria-label="Filter">
  <ruby-icon [icon]="filter" />
</button>

<!-- Disabled with a reason: set the native attribute and the input -->
<button class="pill" rubyShape rubyInteractive rubyLayer="1" rubyPaint="control"
  [disabled]="!canSave()" [rubyInteractiveDisabled]="!canSave()">Save</button>

<!-- A focusable card needs a tab stop to get the focus ring -->
<div class="card" tabindex="0" rubyShape rubyInteractive rubyLayer="1">Open</div>
```

## Design advice

- Use it only on things that act. Hover on a decorative card gives a false signal.
- Make it focusable (a `button`, or `tabindex="0"`), or the focus ring never shows.
- Let hover sink, never lift. Don't add your own `translateY` on hover.
- Pair it with a layer and `rubyPaint` (`control` or `primary`) for the full look. On a plain shape
  only the sink and the ring change.

## Accessibility and motion

- Hover, press and focus come from ng-primitives interactions (touch-safe hover and press). Focus
  shows only for keyboard use.
- The element keeps its own role and name. Give icon-only elements an `aria-label`.
- Hover scales the control down slightly. Pressing scales it down further. The label scales with
  the control and keeps its alignment on release. Instant turns the easing off.

## Gotchas

- Native `disabled` alone may not turn off the hover and press styles. Set `rubyInteractiveDisabled`
  too, as the showcase does.
- If the element already has ng-primitives interactions (such as a `rubyButton`), those are reused.
- Without a focusable element there is no focus ring at all.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyInteractive, RubyLayer, RubyShape } from '@reazndev/ruby-ui';

@Component({
  selector: 'app-example',
  imports: [RubyInteractive, RubyLayer, RubyShape],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<button
  class="pill"
  rubyShape
  rubyInteractive
  rubyLayer="1"
  rubyPaint="control"
  >Save</button
>
<button
  class="pill"
  rubyShape
  rubyInteractive
  rubyLayer="1"
  rubyPaint="primary"
  >Publish</button
>
<button
  class="pill"
  rubyShape
  rubyInteractive
  rubyLayer="-1"
  >Field</button
>
<div
  class="card"
  tabindex="0"
  rubyShape
  rubyInteractive
  rubyLayer="-1"
  >Card</div
>
<button
  class="pill"
  rubyShape
  rubyInteractive
  rubyInteractiveDisabled
  rubyLayer="1"
  rubyPaint="control"
  disabled
  >Off</button
>
```
