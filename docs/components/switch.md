---
name: Switch
group: Form controls
classes: [RuSwitch]
selectors: [ru-switch]
showcase: /choice-switch
summary: An on/off toggle for a setting that takes effect as soon as it is flipped
layer: −1 (the track); the knob is +1
related: [checkbox, toggle-button, segmented-control, toggle-group, settings]
---

# Switch

An on/off switch whose knob holds an icon that morphs from a cross to a check, with a ruby track
when on. The text is the label, placed before the track.

## Use it when / not when

- A setting that applies when flipped: notifications, auto-deploy, sync. Settings rows fit
  [settings](settings.md).
- Agreement or a form value that is submitted later: [checkbox](checkbox.md).
- Picking one of a few modes: [radio-group](radio-group.md) or [segmented-control](segmented-control.md).
- An on/off button in a toolbar: [toggle-button](toggle-button.md).

## Quick start

```ts
import { RuSwitch } from '@reazndev/ruby-ui';
// imports: [RuSwitch]
```

```html
<ru-switch [(checked)]="autoDeploy">Auto-deploy</ru-switch>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-switch` | `disabled: boolean = false`<br>`[(checked)]: boolean = false`<br>`required: boolean = false` |
<!-- api:end -->

## Options

| Input or model | Use |
|---|---|
| `[(checked)]` | On or off. Works with signals, reactive forms and template forms |
| `disabled` | Locks the switch. A form that disables the control locks it too |
| `required` | Passed to ng-primitives |
| Text content | The label, before the track. No text: set `aria-label` |

## Patterns

```html
<!-- Reactive form -->
<ru-switch formControlName="sync">Sync</ru-switch>

<!-- No visible label: the setting is named by its row -->
<ru-switch [(checked)]="sync" aria-label="Sync" />

<!-- Long label wraps beside the track -->
<ru-switch [(checked)]="deploy">Deploy every push to the main branch after checks pass</ru-switch>
```

## Design advice

- Name the setting by what is on when it is on: "Auto-deploy", not "Deploy mode".
- Apply the change at once. If the change needs a Save step, use a checkbox.
- Keep the switch on the trailing side of a settings row, with the label on the other side.
- Don't use a switch for a yes/no answer that is submitted with a form; use a checkbox.

## Accessibility and motion

- The switch role, Space and Enter, and the checked state come from ng-primitives.
- The text is the accessible name. Without text, set `aria-label`.
- The knob's icon morphs from cross to check with ease-out. The knob stretches while pressed.
- The track turns ruby when on. The icon stays gray and only brightens, so the track alone carries the color.

## Gotchas

- Don't add a `ruLabel`; the text content is the label.
