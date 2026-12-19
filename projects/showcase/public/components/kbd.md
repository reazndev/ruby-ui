---
name: Kbd
group: Foundations
classes: [RubyKbd]
selectors: [ruby-kbd]
showcase: /kbd
summary: A keyboard shortcut hint of quiet keycaps that shows Cmd on Apple and Ctrl elsewhere, and lights a key while it is held
layer: +1 (flat keycaps, quiet paint)
related: [hotkey, menu, command-menu, button]
---

# Kbd

## Example structure

```text
div
  ruby-kbd
```

A keyboard shortcut hint drawn as one flat keycap per key, with corners concentric to the field or row it sits in. Inside a menu row it drops the caps and reads as quiet text. Backspace draws the icon set's delete icon instead of the ⌫ glyph. `mod` shows ⌘ on Apple platforms and
Ctrl elsewhere, and a key pushes in while the user holds it.

## Use it when / not when

- Use it to show a shortcut next to its action: in a button, a menu item, a tooltip or a field hint.
- Binding the shortcut: [hotkey](hotkey.md). Kbd only shows the keys.
- Menu items with a trailing shortcut: [menu](menu.md).
- A list of commands and their keys: [command-menu](command-menu.md).

## Quick start

```ts
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyKbd } from '@reazndev/ruby-ui/fields';
// imports: [RubyButton, RubyKbd]
```

```html
<button rubyButton>Search<ruby-kbd keys="mod+k" /></button>
<button rubyButton variant="ghost">Copy link<ruby-kbd keys="mod+shift+c" /></button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-kbd` | `keys: string = required`<br>`platform: 'auto' \| 'apple' \| 'other' = 'auto'` |
<!-- api:end -->

## Options

| `platform` | `mod` shows | Use it for |
|---|---|---|
| `auto` (default) | ⌘ on Apple devices, Ctrl elsewhere | Almost everything |
| `apple` | Always ⌘ | Copy that describes Mac shortcuts |
| `other` | Always Ctrl | Screens that only describe Windows or Linux |

Key tokens in `keys`, joined with `+`:

- `mod` ⌘ / Ctrl, `ctrl` ⌃ / Ctrl, `alt` ⌥ / Alt, `shift` ⇧ / Shift.
- `enter` ↵ / Enter, `esc` Esc, `tab`, `backspace`, `up`, `down`, `left`, `right`, `space`.
- Letters and digits show in upper case. Any other token shows upper-cased as typed.

## Patterns

```ts
import { RubyMenuItem } from '@reazndev/ruby-ui/overlays';
// imports: [RubyMenuItem]
```

Key hints in the same app share the document keyboard listeners.

```html
<!-- Trailing shortcut in a menu item -->
<button rubyMenuItem>Rename<ruby-kbd keys="r" /></button>

<!-- A shortcut list driven by the registered hotkeys (see hotkey) -->
@for (b of hotkeys.active(); track b.shortcut) {
  <div class="key"><ruby-kbd [keys]="b.shortcut" />{{ b.label }}</div>
}
```

## Design advice

- Put the Kbd at the trailing end of its item, and keep it quiet.
- Show only shortcuts that really work, written with the same string that binds them.
- One shortcut per hint. Don't line up several Kbd to show a sequence.
- Use `platform="apple"` only where the copy is about Mac shortcuts.

## Accessibility and motion

- The keycaps are `aria-hidden`. A visually hidden span reads the shortcut as words: "Command K" on
  Apple, "Control K" elsewhere.
- Holding a key shrinks its keycap and label together. Releasing the key restores both.
- Keys react to any key press on the page, so the hint answers the keyboard even when focus is
  elsewhere.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-kbd-height` | Height and minimum width of each key | 22px |
| `--ruby-kbd-padding` | Left and right padding of each key | 5px |
| `--ruby-kbd-gap` | Space between keys | 3px |
| `--ruby-kbd-radius` | CSS radius of each key | concentric with a `--h-md` field, at least 4px |
| `--ruby-kbd-font-size` | Key label size | 11px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Kbd does not bind anything. Pair it with [hotkey](hotkey.md) or your own handler.
- It listens for keys on the whole document, so a held key lights up even when focus is in a field.
- `keys` is case-insensitive, but keep the lower-case form used in the showcase.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyKbd } from '@reazndev/ruby-ui/fields';

@Component({
  selector: 'app-example',
  imports: [RubyKbd],
  templateUrl: './example.html',
})
export class Example {
  protected readonly platforms = [
    { title: 'This device', platform: 'auto' },
    { title: 'Apple', platform: 'apple' },
    { title: 'Windows and Linux', platform: 'other' },
  ] as const;
  protected readonly shortcuts = ['mod+k', 'shift+enter', 'mod+shift+p', 'esc', 'alt+up'];
}
```

```html
@for (p of platforms; track p.platform) {
  <div class="keys">
    @for (k of shortcuts; track k) {
      <ruby-kbd
        [keys]="k"
        [platform]="p.platform"
      />
    }
  </div>
}
```
