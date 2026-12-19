---
name: Theme toggle
group: Page-level patterns
classes: [RubyThemeToggle]
selectors: [button[rubyThemeToggle]]
showcase: /theme-toggle
summary: A sun and moon button that switches the app between light and dark
layer: −1 field
related: [switch, toggle-button, icon-button, segmented-control]
---

# Theme toggle

## Example structure

```text
button rubyThemeToggle
ruby-switch
```

The button shows a sun in light mode and a moon in dark mode. Click it to change the theme
for the whole app.

## Use it when / not when

- A sidebar footer, a toolbar or a site header, where the theme needs one small control.
- For a settings row, bind a [switch](switch.md) to the same theme.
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

- A click changes `RubyTheme.mode`. Set `disabled` to prevent changes.
- `toggle()` flips the theme from code, for a shortcut or a command menu entry.

## Patterns

For a settings row, inject `RubyTheme` from `@reazndev/ruby-ui` as `theme` and import
`RubySwitch` from `@reazndev/ruby-ui/choice`.

```html
<ruby-switch
  aria-label="Dark mode"
  [checked]="theme.mode() === 'dark'"
  (checkedChange)="theme.mode.set($event ? 'dark' : 'light')" />
```

To use the button in a sidebar or header, add these imports.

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

- Use one theme control per screen.
- Keep it at the end of a row of controls. It is a square, so it sits well beside a full-width
  field of the same height.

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
import { Component, inject } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyThemeToggle } from '@reazndev/ruby-ui/patterns';
import { RubyTheme } from '@reazndev/ruby-ui';

@Component({
  selector: 'app-example',
  imports: [RubySwitch, RubyThemeToggle],
  templateUrl: './example.html',
})
export class Example {
  protected readonly theme = inject(RubyTheme);
}
```

```html
<button rubyThemeToggle></button>
<ruby-switch
  aria-label="Dark mode"
  [checked]="theme.mode() === 'dark'"
  (checkedChange)="theme.mode.set($event ? 'dark' : 'light')"
/>
```
