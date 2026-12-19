---
name: Settings
group: Page-level patterns
classes: [RubySettingsSection, RubySettingsRow]
selectors: [ruby-settings-section, ruby-settings-row]
showcase: /settings-section
summary: A titled group of settings rows, each a label, an optional description and one control, on one card; reach for it for any preferences page
layer: −1 card
related: [switch, segmented-control, select, save-bar, theme-and-motion-settings]
---

# Settings

## Example structure

```text
ruby-settings-section
  ruby-settings-row
    ruby-switch
  ruby-settings-row
    ruby-switch
  ruby-settings-row
    ruby-segmented
      button rubyToggle
      button rubyToggle
  ruby-settings-row
    button rubyButton
```

A settings group: a heading and description above one card of rows, each row a label, an optional description and one control on the right.

## Use it when / not when

- Preference pages, one section per topic: Notifications, Workspace, Security.
- Changes saved together with a save step: add a [save-bar](save-bar.md) under the sections.
- Theme and motion: [theme-and-motion-settings](theme-and-motion-settings.md) brings its own controls.
- Rows of records or data: [list](list.md) or [table](table.md).

## Quick start

```ts
import { RubySegmentedImports, RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySettingsImports } from '@reazndev/ruby-ui/patterns';
// imports: [RubySettingsImports, RubySwitch, RubySegmentedImports]
```

```html
<ruby-settings-section heading="Notifications" description="Where we reach you.">
  <ruby-settings-row label="Email" description="A daily digest.">
    <ruby-switch [(checked)]="mail" />
  </ruby-settings-row>
  <ruby-settings-row label="Density">
    <ruby-segmented [(value)]="density" aria-label="Density">
      <button rubyToggle="compact">Compact</button>
      <button rubyToggle="comfy">Comfy</button>
    </ruby-segmented>
  </ruby-settings-row>
</ruby-settings-section>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-settings-section` (RubySettingsSection) | `heading: string = required`<br>`description: string = –`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`loading: boolean = false` |
| `ruby-settings-row` (RubySettingsRow) | `label: string = required`<br>`description: string = –` |
<!-- api:end -->

## Options

| Input | On | Meaning |
|---|---|---|
| `layout` (section) | `stacked` (default), `aside` | Stacked: heading and description above the card. Aside: heading in a left column on wide containers; stacks when narrow |
| `loading` (section) | `false` (default) | Draws the controls as skeleton bones; labels stay readable |
| `description` (row) | optional | A second line under the label |

## Patterns

A row reserves 200px for its label and description. A wide control such as a segmented
control wraps below the label when the row cannot fit both plus the gap and padding.
The exact width depends on the control and the translated labels. A single switch,
checkbox or button stays beside the label.

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyAppearanceSettings } from '@reazndev/ruby-ui/patterns';
// imports: [RubyButtonImports, RubyAppearanceSettings]
```

Use the tiles inside a settings section. The compact version draws its own card and fits a menu.

```html
<ruby-settings-section heading="Appearance">
  <ruby-appearance-settings look="tiles" />
</ruby-settings-section>
```

```html
<!-- Loading: the controls become skeleton bones while preferences load -->
<ruby-settings-section heading="Notifications" [loading]="loading()">
  <ruby-settings-row label="Email" description="A daily digest."><ruby-switch [(checked)]="mail" /></ruby-settings-row>
</ruby-settings-section>
```

```html
<!-- Aside layout on a wide page: the heading takes the left column -->
<ruby-settings-section heading="Security" description="Sign-in and sessions." layout="aside">
  <ruby-settings-row label="Two-step sign-in"><ruby-switch [(checked)]="twoStep" /></ruby-settings-row>
</ruby-settings-section>
```

```html
<!-- An action as the control -->
<ruby-settings-row label="Export" description="Every issue as CSV.">
  <button rubyButton size="sm">Export</button>
</ruby-settings-row>
```

## Design advice

- One topic per section. Name it in sentence case with a noun ("Notifications").
- One control per row. Use a switch for on or off, a segmented control for two to four options, a select for more.
- Keep descriptions to a line. Say the effect ("A daily digest"), not the feature.
- Do not put a card inside a section or a row. The section's card is the one surface.
- Use `aside` only where the container is wide; in a narrow container it stacks anyway.

## Accessibility and motion

- Each row is an ng-primitives form field. Its label and description name and describe the projected control, so a switch or select needs no extra label.
- Controls keep their own keys: Space on a switch, arrows in a segmented control. Nothing is added.
- Loading uses the auto skeleton: bones over the controls, then a cross-fade to the real controls.
- The section has no motion of its own.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-settings-min-height` | Minimum height of each row | 60px |
| `--ruby-settings-padding` | Padding inside each row | `12px 18px` |
| `--ruby-settings-gap` | Space between the label and the control | `10px 20px` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `label` is required on every row. Without it the control has no name.
- Put `loading` on the section, not on each row. The row labels are exempt from the skeleton on purpose.
- The card is −1. A second wrapper inside it sinks another step to −2 and reads as a nested well.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubySegmentedImports, RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySettingsImports } from '@reazndev/ruby-ui/patterns';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';

@Component({
  selector: 'app-example',
  imports: [RubySegmentedImports, RubySettingsImports, RubyButtonImports, RubySwitch],
  templateUrl: './example.html',
})
export class Example {
  protected readonly email = signal(true);
  protected readonly desktop = signal(false);
  protected readonly density = signal<'compact' | 'comfy'>('comfy');
}
```

```html
<ruby-settings-section
  class="demo"
  heading="Notifications"
  description="Where we reach you."
  layout="stacked"
>
  <ruby-settings-row
    label="Email"
    description="A daily digest of your issues."
  >
    <ruby-switch [(checked)]="email" />
  </ruby-settings-row>
  <ruby-settings-row
    label="Desktop"
    description="Mentions and assignments."
  >
    <ruby-switch [(checked)]="desktop" />
  </ruby-settings-row>
  <ruby-settings-row label="Density">
    <ruby-segmented
      [(value)]="density"
      aria-label="Density"
    >
      <button rubyToggle="compact">Compact</button>
      <button rubyToggle="comfy">Comfy</button>
    </ruby-segmented>
  </ruby-settings-row>
  <ruby-settings-row
    label="Export"
    description="Every issue as CSV."
  >
    <button
      rubyButton
      size="sm"
      >Export</button
    >
  </ruby-settings-row>
</ruby-settings-section>
```
