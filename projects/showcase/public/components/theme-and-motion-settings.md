---
name: Theme and motion settings
group: Page-level patterns
classes: [RubyAppearanceSettings]
selectors: [ruby-appearance-settings]
showcase: /appearance
summary: Theme (light, dark) and motion speed controls bound to the app's theme and motion services; reach for it on a preferences page or in a user menu
layer: −1 panel (compact look); tiles sit on the ground
related: [settings, theme-toggle, segmented-control, slider, toggle-button, popover]
---

# Theme and motion settings

## Example structure

```text
ruby-appearance-settings
```

The app's appearance controls. They are wired to the theme and motion services, so a change applies to the whole app at once and is remembered in the browser.

## Use it when / not when

- A preferences page: the default `tiles` look.
- A user menu or popover: the `compact` look.
- One small control for the theme alone, in a sidebar or header: [theme toggle](theme-toggle.md).
- Preferences of your own app, such as notification or density settings: [settings](settings.md) rows.
- Theming one part of the page differently: set `data-theme` on that subtree instead; the roles follow it (see [design.md](../design.md)).

## Quick start

```ts
import { RubyAppearanceSettings } from '@reazndev/ruby-ui/patterns';
// imports: [RubyAppearanceSettings]
```

```html
<ruby-appearance-settings />
<ruby-appearance-settings look="compact" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-appearance-settings` | `look: 'tiles' \| 'compact' = 'tiles'` |
<!-- api:end -->

## Options

| `look` | Looks like | Use it for |
|---|---|---|
| `tiles` (default) | Two theme previews, each drawn in its own theme, a sliding ring on the picked one, and a motion segmented control with a slider | Preferences pages |
| `compact` | A small −1 panel: an icon theme switch and a speed slider | Menus and popovers |

Under the hood: `RubyTheme` holds the theme (`light` or `dark`). It starts from the device setting and follows it until the user picks the other theme, which it stores under `ru-theme`. There is no separate "System" choice: picking the device's own theme goes back to following the device. `RubyMotion` holds the speed index and stores it under `ru-speed`.

The app picks the starting theme and speed in `provideRuby({ theme, motion })`. A configured `light`
or `dark` mode no longer follows the device, and a stored user pick still wins over it.
`persist: false` neither reads nor writes the stored picks. See [configuration.md](../configuration.md).

## Paint the saved theme before Angular starts

When the app follows the device and remembers a user's choice, put this script in the head
before the stylesheet. Give it a nonce or hash if your content security policy requires one.
Skip the script if you set `persist: false`.

```html
<script>
  try {
    const theme = localStorage.getItem('ru-theme');
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  } catch {}
</script>
```

If the first frame still flashes light in system dark mode, set
`optimization.styles.inlineCritical` to `false` in the production build options in `angular.json`.
The browser then waits for the full theme stylesheet, including the dark media query, before it paints.

## Patterns

```ts
import { inject } from '@angular/core';
import { RubyMotion, RubyTheme } from '@reazndev/ruby-ui';

// In your component
readonly theme = inject(RubyTheme);
readonly motion = inject(RubyMotion);

goDark() {
  this.theme.mode.set('dark');
}

setInstant() {
  this.motion.setSpeed(0); // index into RUBY_SPEEDS: 0 is Instant
}
```

```html
<!-- Compact look inside a popover opened from the user's avatar -->
<ruby-appearance-settings look="compact" />
```

## Design advice

- Use `tiles` on a settings page and `compact` in a menu. Do not show both on one screen.
- Keep one source of truth: do not add a second theme switch that writes elsewhere.
- Keep Instant as a choice. It is the default under reduced-motion preferences.
- Do not put the compact panel on a card; it is already a −1 panel.

## Accessibility and motion

- The theme tiles are radio buttons in a group labelled "Theme", each named by its theme.
- In the tiles look, the speed is a segmented control labelled "Motion speed", and a slider labelled "Motion speed" shows the speed name as its value text.
- Motion: the ring slides between the theme tiles. A tile brightens on hover and pushes in a little when pressed. The speed name cross-fades when it changes. At Instant nothing moves.
- Reduced motion starts at Instant until the user picks a speed in the session.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-theme-and-motion-settings-radius` | Corner radius of the compact panel; the G2 shape follows it | `--r-card` (20px) |
| `--ruby-theme-and-motion-settings-padding` | Padding inside the compact panel | `16px 16px 20px` |
| `--ruby-theme-and-motion-settings-gap` | Space between rows in the compact panel | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Changes apply at once and need no save step.
- Both settings live in the browser's localStorage. They are per browser, not per account; store them yourself if they must follow the user.
- The speed is an index into the four speeds (Instant, Swift, Default, Calm), not a number of milliseconds. See [motion.md](../motion.md).

## App preferences

Both layouts include Smooth caret, Increase contrast and Reduce transparency.
Use `provideRuby({ preferences: { smoothCaret: false, persist: false } })` to
change the initial state and keep changes in memory. The default stores choices
in local storage. Use `inject(RubyPreferences)` from `@reazndev/ruby-ui` to read
or set the `smoothCaret`, `moreContrast` and `reduceTransparency` signals.
System requests for higher contrast or reduced transparency still apply.
Instant speed and forced colors keep the native caret.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyAppearanceSettings, type RubyAppearanceLook } from '@reazndev/ruby-ui/patterns';

@Component({
  selector: 'app-example',
  imports: [RubyAppearanceSettings],
  templateUrl: './example.html',
})
export class Example {
  protected readonly looks: Array<{ look: RubyAppearanceLook; label: string }> = [
    { look: 'tiles', label: 'Preview tiles, default' },
    { look: 'compact', label: 'Compact panel' },
  ];
}
```

```html
@for (v of looks; track v.look) {

    <ruby-appearance-settings [look]="v.look" />

}
```
