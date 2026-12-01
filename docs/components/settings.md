---
name: Settings
group: Page-level patterns
classes: [RuSettingsSection, RuSettingsRow]
selectors: [ru-settings-section, ru-settings-row]
showcase: /pat-settings
summary: A titled group of settings rows, each a label, an optional description and one control, on one raised card; reach for it for any preferences page
layer: +1 card
related: [switch, segmented-control, select, save-bar, theme-and-motion-settings]
---

# Settings

A settings group: a heading and description above one raised card of rows, each row a label, an optional description and one control on the right.

## Use it when / not when

- Preference pages, one section per topic: Notifications, Workspace, Security.
- Changes saved together with a save step: add a [save-bar](save-bar.md) under the sections.
- Theme and motion: [theme-and-motion-settings](theme-and-motion-settings.md) brings its own controls.
- Rows of records or data: [list](list.md) or [table](table.md).

## Quick start

```ts
import { RuSettingsRow, RuSettingsSection, RuSegmented, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
// imports: [RuSettingsSection, RuSettingsRow, RuSwitch, RuSegmented, RuToggle]
```

```html
<ru-settings-section heading="Notifications" description="Where we reach you.">
  <ru-settings-row label="Email" description="A daily digest.">
    <ru-switch [(checked)]="mail" />
  </ru-settings-row>
  <ru-settings-row label="Density">
    <ru-segmented [(value)]="density" aria-label="Density">
      <button ruToggle="compact">Compact</button>
      <button ruToggle="comfy">Comfy</button>
    </ru-segmented>
  </ru-settings-row>
</ru-settings-section>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-settings-section` (RuSettingsSection) | `heading: string = required`<br>`description: string = –`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`loading: boolean = false` |
| `ru-settings-row` (RuSettingsRow) | `label: string = required`<br>`description: string = –` |
<!-- api:end -->

## Options

| Input | On | Meaning |
|---|---|---|
| `layout` (section) | `stacked` (default), `aside` | Stacked: heading and description above the card. Aside: heading in a left column on wide containers; stacks when narrow |
| `loading` (section) | `false` (default) | Draws the controls as skeleton bones; labels stay readable |
| `description` (row) | optional | A second line under the label |

## Patterns

```html
<!-- Loading: the controls become skeleton bones while preferences load -->
<ru-settings-section heading="Notifications" [loading]="loading()">
  <ru-settings-row label="Email" description="A daily digest."><ru-switch [(checked)]="mail" /></ru-settings-row>
</ru-settings-section>
```

```html
<!-- Aside layout on a wide page: the heading takes the left column -->
<ru-settings-section heading="Security" description="Sign-in and sessions." layout="aside">
  <ru-settings-row label="Two-step sign-in"><ru-switch [(checked)]="twoStep" /></ru-settings-row>
</ru-settings-section>
```

```html
<!-- An action as the control -->
<ru-settings-row label="Export" description="Every issue as CSV.">
  <button ruButton size="sm">Export</button>
</ru-settings-row>
```

## Design advice

- One topic per section. Name it in sentence case with a noun ("Notifications").
- One control per row. Use a switch for on or off, a segmented control for two to four options, a select for more.
- Keep descriptions to a line. Say the effect ("A daily digest"), not the feature.
- Do not put a card inside a section or a row. The section's card is the one raised layer.
- Use `aside` only where the container is wide; in a narrow container it stacks anyway.

## Accessibility and motion

- Each row is an ng-primitives form field. Its label and description name and describe the projected control, so a switch or select needs no extra label.
- Controls keep their own keys: Space on a switch, arrows in a segmented control. Nothing is added.
- Loading uses the auto skeleton: bones over the controls, then a cross-fade to the real controls.
- The section has no motion of its own.

## Gotchas

- `label` is required on every row. Without it the control has no name.
- Put `loading` on the section, not on each row. The row labels are exempt from the skeleton on purpose.
- The card is +1. A second raised wrapper inside it stacks a layer, which the one-step rule in [design.md](../design.md) forbids.
