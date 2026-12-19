---
name: Switch
group: Form controls
classes: [RubySwitch]
selectors: [ruby-switch]
showcase: /switch
summary: An on/off toggle for a setting that takes effect as soon as it is flipped
layer: −1 (the track); the knob is +1
related: [checkbox, toggle-button, segmented-control, toggle-group, settings]
---

# Switch

## Example structure

```text
div
  ruby-switch
  ruby-switch
  ruby-switch
  ruby-switch
```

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
import { RubySwitch } from '@reazndev/ruby-ui/choice';
// imports: [RubySwitch]
```

```html
<ruby-switch [(checked)]="autoDeploy">Auto-deploy</ruby-switch>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-switch` | `disabled: boolean = false`<br>`(touch): void`<br>`[(checked)]: boolean = false`<br>`required: boolean = false` |
<!-- api:end -->

## Options

| Input or model | Use |
|---|---|
| `[(checked)]` | On or off. Works with signals, reactive forms and template forms |
| `disabled` | Locks the switch. A form that disables the control locks it too |
| `required` | Announces the requirement. Use `Validators.requiredTrue` from `@angular/forms` to reject an unchecked value. |
| Text content | The label, before the track. No text: set `aria-label` |

## Patterns

```html
<!-- Reactive form -->
<ruby-switch formControlName="sync">Sync</ruby-switch>

<!-- No visible label: the setting is named by its row -->
<ruby-switch [(checked)]="sync" aria-label="Sync" />

<!-- Long label wraps beside the track -->
<ruby-switch [(checked)]="deploy">Deploy every push to the main branch after checks pass</ruby-switch>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-switch name="sync" [(ngModel)]="sync">Sync</ruby-switch>
```

## Design advice

- Name the setting by what is on when it is on: "Auto-deploy", not "Deploy mode".
- Apply the change at once. If the change needs a Save step, use a checkbox.
- Keep the switch on the trailing side of a settings row, with the label on the other side.
- Don't use a switch for a yes/no answer that is submitted with a form; use a checkbox.

## Accessibility and motion

- In forced colors the knob stays visible and the track uses the system highlight color when on.
- The switch role, Space and Enter, and the checked state come from ng-primitives.
- The text is the accessible name. Without text, set `aria-label`.
- The knob's icon morphs from cross to check with ease-out. The knob stretches while pressed.
- The track turns ruby when on. The icon stays gray and only brightens, so the track alone carries the color.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-switch-width` | Width of the track | 46px |
| `--ruby-switch-height` | Height of the track; the knob follows it | 26px |
| `--ruby-switch-padding` | Space between track and knob | 3px |
| `--ruby-switch-radius` | CSS radius of track and knob, up to half their height | `--r` (pill) |
| `--ruby-switch-gap` | Space between label and track | 12px |
| `--ruby-switch-font-size` | Label size | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Don't add a `rubyLabel`; the text content is the label.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';

@Component({
  selector: 'app-example',
  imports: [RubySwitch],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<div class="rows">
  <ruby-switch [checked]="true">Auto-deploy</ruby-switch>
  <ruby-switch>Preview comments</ruby-switch>
  <ruby-switch disabled>Off and locked</ruby-switch>
  <ruby-switch
    [checked]="true"
    disabled
    >On and locked</ruby-switch
  >
</div>
```
