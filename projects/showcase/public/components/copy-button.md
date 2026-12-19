---
name: Copy button
group: Actions
classes: [RubyCopyButton]
selectors: [button[rubyCopyButton]]
showcase: /copy-button
summary: A button that copies a fixed value to the clipboard and morphs to a check, for links, commands and tokens
layer: quiet fill with text (secondary); none as an icon-only ghost; `variant` overrides
related: [icon-button, button, code-block, toast-card]
---

# Copy button

## Example structure

```text
div rubyShape rubyLayer
  code
  button rubyCopyButton
button rubyCopyButton
```

Copies `value` with the CDK clipboard, then shows a check for about 1.6 s. The look follows the
content: an icon alone is a ghost square; with text it is a quiet button whose label swaps to
"Copied".

## Use it when / not when

- Copying a fixed value the user needs elsewhere: a link, an install command, a token, an ID.
- Copying text that is generated on click, or needs a server call first: [button](button.md) with
  your own handler and feedback.
- Navigating or sharing somewhere: [button](button.md) or [link](link.md).
- A value shown in a code block: [code-block](code-block.md).

## Quick start

```ts
import { RubyCopyButton } from '@reazndev/ruby-ui/actions';
// imports: [RubyCopyButton]
```

```html
<button rubyCopyButton [value]="installCommand" aria-label="Copy command"></button>
<button rubyCopyButton [value]="link">Copy link</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[rubyCopyButton]` as rubyCopyButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`value: string = required`<br>`variant: 'ghost' \| 'secondary' \| null = null`<br>`announce: string = 'Copied'`<br>`copiedLabel: string = 'Copied'`<br>`(copiedChange): boolean`<br>from primitive: disabled |
<!-- api:end -->

## Options

| Setup | Look |
|---|---|
| Icon only, no `variant` | Ghost square; the morphing icon is the whole feedback |
| Text, no `variant` | Quiet secondary; the label swaps to `copiedLabel` |
| `variant="ghost"` or `"secondary"` | Forces the paint, whatever the content |

- `size`: `sm`, `md` (default), `lg`.
- `announce` (default `Copied`): read aloud after a copy.
- `copiedLabel` (default `Copied`): the label shown while copied. Only shown when the button has
  text.
- `copiedChange`: emits `true` on copy and `false` when the check goes back to the icon.

## Patterns

```html
<!-- Command in a snippet box: a small quiet copy control at the end -->
<div class="snippet">
  <code>npm i @reazndev/ruby-ui</code>
  <button rubyCopyButton variant="secondary" size="sm" [value]="command" aria-label="Copy command"></button>
</div>

<!-- Labelled, with its own confirmation text -->
<button rubyCopyButton [value]="inviteUrl" copiedLabel="Link copied" announce="Invite link copied">
  Copy invite link
</button>

<!-- Track the copied state -->
<button rubyCopyButton [value]="token" (copiedChange)="justCopied.set($event)">Copy token</button>
```

## Design advice

The face and focus ring follow the button’s CSS radius in both copy states.

- Copy exactly what the user will paste. For a token or command, show the value near the button.
- Icon only in compact spots that have a tooltip. Use text when the button needs to say what it
  copies ("Copy link").
- Use "Copy" as the verb and a past-tense `copiedLabel` ("Copied", "Link copied").
- Do not add a second confirmation elsewhere. The check is the feedback.

## Accessibility and motion

- With a label, the copy icon uses the same size and left padding as a regular [button](button.md). An icon alone stays centered.
- The copy goes through the CDK `Clipboard`. If it fails, the button shows no feedback, so do not
  assume the value reached the clipboard.
- `announce` is spoken through the live announcer (polite). The check icon is not read.
- An icon-only copy button needs an `aria-label`. It has no default name.
- `disabled` comes from ng-primitives.
- With text, the icon follows the label’s font size. Both scale with the face on hover and press.
- After a copy, the icon morphs into a check and back. With text, the label slides up and
  back. The 1.6 s hold is feedback time, so it does not scale with the global speed.

## Gotchas

- `value` is required and is what gets copied, not the button's text.
- Copying again restarts the 1.6 s timer.
- `copiedLabel` is ignored on an icon-only button, because there is no label slot.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCopyButton } from '@reazndev/ruby-ui/actions';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';

@Component({
  selector: 'app-example',
  imports: [RubyCopyButton, RubyLayer, RubyShape],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<div
  class="snippet"
  rubyShape
  rubyLayer="-1"
>
  <code>npm i &#64;reazndev/ruby-ui</code>
  <button
    rubyCopyButton
    value="npm i @reazndev/ruby-ui"
    aria-label="Copy command"
  ></button>
</div>
<button
  rubyCopyButton
  value="https://ruby.dev/r/8f2a"
  >Copy link</button
>
```
