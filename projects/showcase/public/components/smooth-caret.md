---
name: Smooth caret
group: Form controls
classes: [RubySmoothCaret]
selectors: [input[rubySmoothCaret]]
showcase: /smooth-caret
summary: Add a gliding caret to a text input, so the cursor smears to its new place and keeps up with typing
layer: none
related: [field, search-field, password-field]
---

# Smooth caret

## Example structure

```text
label rubyShape rubyLayer
  ruby-icon
  input rubySmoothCaret
```

A directive that hides the native caret of an `input` and draws its own, which glides, smears on
long moves and keeps up with fast typing. The input stays the real, accessible field.

## Use it when / not when

- Use it on a single-line text input where the caret's motion is visible: a search box, a value
  edited in place.
- An input inside [field](field.md), [search-field](search-field.md) or [password-field](password-field.md):
  add the directive to the `input` there.
- A textarea: the selector only matches `input`, so a textarea keeps the native caret.

## Quick start

```ts
import { RubySmoothCaret } from '@reazndev/ruby-ui/signature';
// imports: [RubySmoothCaret]
```

```html
<label class="field">
  <input rubySmoothCaret />
</label>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `input[rubySmoothCaret]` | – |
<!-- api:end -->

## Options

There are no inputs. Two things control the look, both set in CSS:

- `--caret`: the colour of the drawn caret. Default `--focus`.
- Speed: at Instant the native caret comes back, and the drawn one is off.

```html
<label class="field" [style.--caret]="'var(--accent)'">
  <input rubySmoothCaret />
</label>
```

## Patterns

```html
<!-- Search with the brand colour on the caret -->
<label class="field" [style.--caret]="'var(--accent)'">
  <input rubySmoothCaret type="search" aria-label="Search" />
</label>

<!-- Password: works the same; the drawn caret sits after each dot -->
<label class="field">
  <input rubySmoothCaret type="password" aria-label="Password" />
</label>
```

## Design advice

- Use it for inputs people type in often. On a one-off form field it adds motion without a reason.
- Set the colour with `--caret`, not `caret-color`. The directive hides the native caret, so
  `caret-color` does nothing.
- The caret sits in the input's parent, which becomes `position: relative` when it is static. If
  your layout depends on that parent's positioning, set it yourself.
- A selection shows the native highlight and hides the drawn caret. That is intended.

## Accessibility and motion

- The native input keeps focus and value, so screen readers, autofill and IME composition behave
  as they do on a plain input. The drawn caret is `aria-hidden`.
- The caret glides with ease-out. A key move takes longer the more characters it crosses, so a
  word jump takes longer than one letter. A typed letter lands within about two frames.
- Long key moves (more than three characters) smear the caret toward the new place. Pointer
  placement is always a full move.
- After the caret rests for half a second it blinks. It never blinks while moving.
- Reduced motion, and the Instant speed, give back the native caret.

## Gotchas

- Inputs without text selection, including email and number fields, keep the native caret.

- Only `input` elements match. A textarea or a contenteditable keeps the native caret.
- The drawn caret is positioned inside the input's parent. Put the input directly inside the
  element that frames it (a `label` or a wrapper) so the caret lines up.
- The component adds one shared style sheet on first use. You don't need to import anything else.

Ruby text fields, password fields, number fields and comboboxes include this
behavior. Use the directive on a plain input. To turn it off across the app,
set `preferences: { smoothCaret: false }` in `provideRuby`. The native caret
stays visible at Instant speed and in forced colors.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubySmoothCaret } from '@reazndev/ruby-ui/signature';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyIcon, rubyAtSign } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubySmoothCaret, RubyLayer, RubyShape, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rubyAtSign = rubyAtSign;
  protected readonly sizes = [15, 24];
}
```

```html
@for (size of sizes; track size) {
  <label
    class="sig-field sized"
    rubyShape
    rubyLayer="-1"
    [style.--size.px]="size"
  >
    <ruby-icon [icon]="rubyAtSign" />
    <input
      rubySmoothCaret
      value="smooth caret"
      [attr.aria-label]="'Size ' + size"
    />
  </label>
}
```
