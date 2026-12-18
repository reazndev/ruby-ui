---
name: Theme toggle
group: Page-level patterns
classes: [RubyThemeToggle]
selectors: [button[rubyThemeToggle]]
showcase: /appearance
summary: One small square button that flips the app between light and dark; reach for it in a sidebar footer, toolbar or site header where a two-option switch is too wide
layer: −1 field
related: [theme-and-motion-settings, toggle-button, icon-button, segmented-control]
---

# Theme toggle

## Example structure

```text
button rubyThemeToggle
```

A −1 square that flips the whole app between light and dark. It is bound to `RubyTheme`, shows
the theme in effect, and its sun and moon morph into each other.

## Use it when / not when

- A sidebar footer, a toolbar or a site header, where the theme needs one small control.
- A preferences page or a user menu that also sets the motion speed:
  [theme and motion settings](theme-and-motion-settings.md).
- Two or more modes that both need to stay visible: [segmented-control](segmented-control.md).
- Any other on/off state: [toggle-button](toggle-button.md).

## Quick start

```ts
import { RubyThemeToggle } from '@reazndev/ruby-ui/patterns';
// imports: [RubyThemeToggle]
```

```html
<button rubyThemeToggle></button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[rubyThemeToggle]` as rubyThemeToggle | from primitive: disabled |
<!-- api:end -->

## Options

- It has no inputs. A click sets `RubyTheme.mode` to the other theme, which applies to the whole
  app and is remembered, the same way [theme and motion settings](theme-and-motion-settings.md)
  does.
- `toggle()` flips the theme from code, for a shortcut or a command menu entry.

## Patterns

```ts
import { RubyShape, RubyInteractive } from '@reazndev/ruby-ui';
import { RubyTooltipTrigger } from '@reazndev/ruby-ui/overlays';
// imports: [RubyShape, RubyInteractive, RubyTooltipTrigger]
```

```html
<!-- Beside a full-width field in a sidebar footer: the field grows, the toggle keeps its size -->
<div class="row">
  <button class="field" rubyShape data-layer="-1" rubyInteractive>Try your site's colors</button>
  <button rubyThemeToggle></button>
</div>
```

```html
<!-- In a header: name it in a tooltip too -->
<button rubyThemeToggle rubyTooltip="Dark theme"></button>
```

## Design advice

- Use one theme control per screen. Do not show the toggle next to
  [theme and motion settings](theme-and-motion-settings.md).
- Keep it at the end of a row of controls. It is a square, so it sits well beside a full-width
  field of the same height.
- It shows the theme in effect, not the one a click leads to: the sun in light, the moon in dark.

## Accessibility and motion

- A toggle button named "Dark", from the labels service (`themeDark`). `aria-pressed` is true in
  the dark theme.
- The sun and moon morph on the spring. Hover brightens the icon and pushes the button back a
  little, press pushes further. At Instant the icon swaps at once.
- On touch screens the pointer target grows to 40px without changing the look.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-theme-toggle-size` | Width and height | `--h-md` |
| `--ruby-theme-toggle-radius` | Corner radius; the G2 shape follows it | `--r` (pill, so a circle) |
| `--ruby-theme-toggle-icon-size` | Size of the sun and moon | 16px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- The theme lives in the browser's localStorage, per browser, not per account.
- Picking the device's own theme goes back to following the device; there is no separate
  "System" state to toggle to.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyThemeToggle } from '@reazndev/ruby-ui/patterns';

@Component({
  selector: 'app-example',
  imports: [RubyThemeToggle],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<button rubyThemeToggle></button>
```
