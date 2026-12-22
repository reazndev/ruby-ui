---
name: Save bar
group: Page-level patterns
classes: [RubySaveBar]
selectors: [ruby-save-bar]
showcase: /save-bar
summary: A floating pill that rises while a form has unsaved changes, with Discard and Save and the keys ⌘S and Escape; reach for it on settings or edit pages that save in one step
layer: +1 pill
related: [settings, button, hotkey]
---

# Save bar

A floating pill at the bottom of a scroll container that shows while there are unsaved changes. It has a note, Discard and Save, and answers ⌘S and Escape.

## Use it when / not when

- A long form or settings page where several changes are saved together.
- Controls that save as soon as they change (each switch saves itself): no bar.
- On a short page, put a single Save button beside the heading.
- A standing warning about something elsewhere: [banner](banner.md).

## Quick start

```ts
import { computed, signal } from '@angular/core';
import { RubySaveBar } from '@reazndev/ruby-ui/save-bar';
import { RubySettingsImports } from '@reazndev/ruby-ui/settings';
import { RubySwitch } from '@reazndev/ruby-ui/switch';
// imports: [RubySaveBar, RubySettingsImports, RubySwitch]

private readonly saved = signal(false);
protected readonly digest = signal(false);
protected readonly dirty = computed(() => this.digest() !== this.saved());
protected readonly saving = signal(false); // true while your request runs

protected save(): void {
  this.saved.set(this.digest());
}
protected reset(): void {
  this.digest.set(this.saved());
}
```

```html
<!-- The bar goes after the form, inside the same scroll container -->
<ruby-settings-section heading="Workspace">
  <ruby-settings-row label="Email digest">
    <ruby-switch [(checked)]="digest" aria-label="Email digest" />
  </ruby-settings-row>
</ruby-settings-section>

<ruby-save-bar [dirty]="dirty()" [saving]="saving()" (save)="save()" (discard)="reset()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-save-bar` | `dirty: boolean = false`<br>`saving: boolean = false`<br>`failed: boolean = false`<br>`note: string = 'Unsaved changes'`<br>`confirmDiscard: boolean = true`<br>`saveDisabled: boolean = false`<br>`shortcutScope = RUBY_GLOBAL_SCOPE`<br>`saveLabel: string = 'Save'`<br>`discardLabel: string = 'Discard'`<br>`(save): void`<br>`(discard): void` |
<!-- api:end -->

## Options

| Input | Meaning |
|---|---|
| `dirty` | Shows the bar while true. It rises from the bottom edge |
| `saving` | Save shows a spinner; Discard is disabled; the shortcuts stop working |
| `failed` | The note says "Save failed" in the danger colour while true. Set it when a save fails and clear it on the next save. The bar stays up, because the changes are still unsaved |
| `note` | The text on the left. Default "Unsaved changes" |
| `confirmDiscard` | On by default. The first Escape asks "Discard changes?"; a second Escape within four seconds discards. Off: the first Escape discards |
| `saveDisabled` | Save is disabled and ⌘S does nothing, for example while a field is invalid. ⌘S still stays with the bar, so the browser's Save page dialog does not open. Discard keeps working |
| `shortcutScope` | The [hotkey](hotkey.md) scope for ⌘S and Escape. Default `global`. Use a dialog's `rubyHotkeyScope` name for a bar inside the dialog |
| `saveLabel`, `discardLabel` | Button text. Defaults "Save" and "Discard" from the labels |
| `[rubySaveBarAction]` | Extra buttons, placed before Discard |
| `(save)` | Save pressed, by the button or ⌘S / Ctrl+S |
| `(discard)` | Discard pressed, by the button, or Escape once confirmed |

## Patterns

### A save that can fail

```html
<ruby-save-bar
  [dirty]="dirty()"
  [saving]="saving()"
  [failed]="failed()"
  (save)="save()"
  (discard)="reset()"
/>
```

```ts
async save(): Promise<void> {
  this.failed.set(false);
  this.saving.set(true);
  try {
    await this.api.save(this.values());
    this.dirty.set(false);
  } catch {
    this.failed.set(true);
  } finally {
    this.saving.set(false);
  }
}
```

### Template-driven forms

Import `FormsModule` from `@angular/forms` and `RubyFieldImports` from `@reazndev/ruby-ui/fields`.
Keep a copy of the saved values in `original`. After a successful save, update that copy and call
`form.resetForm(original)` so the bar hides.

```html
<form #form="ngForm">
  <ruby-field><input rubyInput name="name" [ngModel]="original.name" aria-label="Name" /></ruby-field>
</form>
<ruby-save-bar [dirty]="!!form.dirty" (save)="save(form.value)" (discard)="form.resetForm(original)" />
```


```html
<!-- A note that names what is pending -->
<ruby-save-bar note="Unsaved workspace changes" [dirty]="dirty()" (save)="save()" (discard)="reset()" />
```

```html
<!-- Save stays off until the form is valid; a preview button sits before Discard -->
<ruby-save-bar saveLabel="Publish" [saveDisabled]="form.invalid" [dirty]="dirty()" (save)="publish()" (discard)="reset()">
  <button rubyButton rubySaveBarAction variant="ghost" (click)="preview()">Preview</button>
</ruby-save-bar>
```

```html
<!-- Inside a dialog: the dialog suspends page shortcuts, so bind them in its scope -->
<div rubyHotkeyScope="edit-profile">
  …
  <ruby-save-bar shortcutScope="edit-profile" [dirty]="dirty()" (save)="save()" (discard)="reset()" />
</div>
```

```html
<!-- Discard on the first Escape, for changes that are cheap to make again -->
<ruby-save-bar [confirmDiscard]="false" [dirty]="dirty()" (save)="save()" (discard)="reset()" />
```

## Design advice

- Put the bar after the form, in the same scroll container. It sticks to that container's bottom edge and floats over long content.
- Keep `note` short. The default is usually right.
- Add one `rubySaveBarAction` at most. More buttons crowd the pill on phones.
- With `saveDisabled`, say what blocks saving next to the field, not in the bar.
- Set `dirty` from a real comparison with the saved values, not from "the user touched a field".
- Keep `confirmDiscard` on for data that is hard to recreate.
- Do not show the bar on load. Turn it on after a real change.

## Accessibility and motion

- The bar is a region labelled "Unsaved changes". When it appears, the note is announced politely.
- `failed` announces "Save failed" politely. Say why it failed next to the field or in a [toast](toast-card.md).
- Escape with confirmation asks "Discard changes?" in the note and turns Discard into the danger style. It disarms after four seconds.
- The shortcuts are active while the bar shows: ⌘S or Ctrl+S saves, Escape discards (or asks first).
- Motion: the pill rises from the bottom edge with ease-out and sinks out when it is clean. Undoing a change while it rises turns it around where it is. "Discard changes?" cross-fades with the note, and a note too long for the pill fades out at the edge. At [Instant](../terms.md#speed-and-instant), it appears at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-save-bar-radius` | Corner radius; the G2 shape follows it | `--r` (pill) |
| `--ruby-save-bar-padding` | Padding inside the bar | `6px 6px 6px 18px` |
| `--ruby-save-bar-gap` | Space between the note and the buttons | 6px |
| `--ruby-save-bar-font-size` | Size of the note | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Escape closes an open popup without asking to discard or counting as confirmation. The shortcuts apply across the page. While it shows, ⌘S saves and Escape discards even when focus is in another field.
- The component does not reset your data. `(discard)` only reports the press: set your values back, then set `dirty` to false.
- `dirty` is an input, so the bar stays up until you change it. Saving alone does not hide it.

- Save and Discard move focus back to the last control outside the bar when possible. The bar announces the result when it closes.
