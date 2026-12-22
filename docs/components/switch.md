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

An on/off switch whose knob holds an icon that morphs from a cross to a check, with an accent track
when on. The text is the label, placed before the track.

## Use it when / not when

- A setting that applies when flipped: notifications, auto-deploy, sync. Settings rows fit
  [settings](settings.md).
- Agreement or a form value that is submitted later: [checkbox](checkbox.md).
- Picking one of a few modes: [radio-group](radio-group.md) or [segmented-control](segmented-control.md).
- An on/off button in a toolbar: [toggle-button](toggle-button.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/switch';
// imports: [RubySwitch]

protected readonly autoDeploy = signal(true);
```

```html
<ruby-switch [(checked)]="autoDeploy">Auto-deploy</ruby-switch>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-switch` | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`[(checked)]: boolean = false`<br>`required: boolean = false` |
<!-- api:end -->

## Options

| Input or model | Use |
|---|---|
| `[(checked)]` | On or off. Works with signals, reactive forms and template forms |
| `disabled` | Locks the switch. A form that disables the control locks it too |
| `readonly` | Shows the value and keeps it in the form, but the user cannot change it. It stays focusable and announces read-only. Signal forms set it from the field's `readonly` state |
| `required` | Announces the requirement. Use `Validators.requiredTrue` from `@angular/forms` to reject an unchecked value. |
| Text content | The label, before the track. No text: set `aria-label` |

## Patterns

```html
<!-- Reactive form -->
<ruby-switch formControlName="sync">Sync</ruby-switch>

<!-- No visible label: the setting is named by its row -->
<ruby-switch [(checked)]="sync" aria-label="Sync" />

<!-- Long label wraps; the track stays level with its first line -->
<ruby-switch [(checked)]="deploy">Deploy every push to the main branch after checks pass</ruby-switch>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-switch name="sync" [(ngModel)]="sync">Sync</ruby-switch>
```

### Failed save

A switch that applies at once should flip back and say why when the request fails.

```ts
import { inject, signal } from '@angular/core';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';

protected readonly sync = signal(false);
private readonly toaster = inject(RubyToaster);

protected async setSync(on: boolean): Promise<void> {
  this.sync.set(on);
  try {
    await this.api.setSync(on); // your request
  } catch {
    this.sync.set(!on);
    this.toaster.show({ title: "Couldn't change sync", status: 'danger' });
  }
}
```

```html
<ruby-switch [checked]="sync()" (checkedChange)="setSync($event)">Sync</ruby-switch>
```

## Design advice

- Name the setting by what is on when it is on: "Auto-deploy", not "Deploy mode".
- On a settings page, a switch is fine, whether it applies at once or with the
  [save bar](save-bar.md).
- Keep the switch on the trailing side of a settings row, with the label on the other side.
- In a form the user submits, use a [checkbox](checkbox.md).

## Accessibility and motion

- In forced colors the knob stays visible and the track uses the system highlight color when on.
- The switch role, Space and Enter, and the checked state come from ng-primitives.
- The text is the accessible name. Without text, set `aria-label`.
- The knob's icon morphs from cross to check with ease-out. The knob stretches while pressed.
- The track turns ruby when on. The icon stays gray and only brightens, so the track alone carries the color.
- In a right-to-left page the switch mirrors: on is at the left.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-switch-width` | Width of the track | 46px |
| `--ruby-switch-height` | Height of the track; the knob follows it | 26px |
| `--ruby-switch-padding` | Space between track and knob | 3px |
| `--ruby-switch-radius` | CSS radius of track and knob, up to half their height | Pill in [Base](../terms.md#base-and-ruby), `--r` in Ruby |
| `--ruby-switch-gap` | Space between label and track | 12px |
| `--ruby-switch-font-size` | Label size | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Don't add a `rubyLabel`; the text content is the label.
