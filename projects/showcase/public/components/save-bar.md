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

## Example structure

```text
div
  ruby-settings-section
    ruby-settings-row
      ruby-field
        input rubyInput
    ruby-settings-row
      ruby-switch
    ruby-settings-row
      ruby-switch
  ruby-save-bar
```

A floating pill at the bottom of a scroll container that shows while there are unsaved changes. It has a note, Discard and Save, and answers ⌘S and Escape.

## Use it when / not when

- A long form or settings page where several changes are saved together.
- Controls that save as soon as they change (each switch saves itself): no bar.
- On a short page, put a single Save button beside the heading.
- A standing warning about something elsewhere: [banner](banner.md).

## Quick start

```ts
import { RubySaveBar, RubySettingsImports } from '@reazndev/ruby-ui/patterns';
// imports: [RubySaveBar, RubySettingsImports]
```

```html
<!-- The bar goes after the form, inside the same scroll container -->
<ruby-settings-section heading="Workspace">
  <ruby-settings-row label="Name">…</ruby-settings-row>
</ruby-settings-section>

<ruby-save-bar [dirty]="dirty()" [saving]="saving()" (save)="save()" (discard)="reset()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-save-bar` | `dirty: boolean = false`<br>`saving: boolean = false`<br>`note: string = 'Unsaved changes'`<br>`confirmDiscard: boolean = true`<br>`(save): void`<br>`(discard): void` |
<!-- api:end -->

## Options

| Input | Meaning |
|---|---|
| `dirty` | Shows the bar while true. It rises from the bottom edge |
| `saving` | Save shows a spinner; Discard is disabled; the shortcuts stop working |
| `note` | The text on the left. Default "Unsaved changes" |
| `confirmDiscard` | On by default. The first Escape asks "Discard changes?"; a second Escape within four seconds discards. Off: the first Escape discards |
| `(save)` | Save pressed, by the button or ⌘S / Ctrl+S |
| `(discard)` | Discard pressed, by the button, or Escape once confirmed |

## Patterns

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
<!-- Discard on the first Escape, for changes that are cheap to make again -->
<ruby-save-bar [confirmDiscard]="false" [dirty]="dirty()" (save)="save()" (discard)="reset()" />
```

## Design advice

- Put the bar after the form, in the same scroll container. It sticks to that container's bottom edge and floats over long content.
- Keep `note` short. The default is usually right.
- Set `dirty` from a real comparison with the saved values, not from "the user touched a field".
- Keep `confirmDiscard` on for data that is hard to recreate.
- Do not show the bar on load. Turn it on after a real change.

## Accessibility and motion

- The bar is a region labelled "Unsaved changes". When it appears, the note is announced politely.
- Escape with confirmation asks "Discard changes?" in the note and turns Discard into the danger style. It disarms after four seconds.
- The shortcuts are active while the bar shows: ⌘S or Ctrl+S saves, Escape discards (or asks first).
- Motion: the pill rises from the bottom edge with ease-out and sinks out when it is clean. It has a short motion blur on entry. Undoing a change while it rises turns it around where it is. "Discard changes?" cross-fades with the note, and a note too long for the pill fades out at the edge. At Instant, it appears at once.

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

## Complete example

```ts
import { Component, computed, inject, signal } from '@angular/core';
import { RubyFieldImports } from '@reazndev/ruby-ui/fields';
import { RubySettingsImports, RubySaveBar } from '@reazndev/ruby-ui/patterns';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';

interface Prefs {
  readonly name: string;
  readonly digest: boolean;
  readonly mentions: boolean;
}

const SAVED: Prefs = { name: 'Ruby Labs', digest: true, mentions: false };

@Component({
  selector: 'app-example',
  imports: [RubyFieldImports, RubySettingsImports, RubySwitch, RubySaveBar],
  templateUrl: './example.html',
})
export class Example {
  private readonly toaster = inject(RubyToaster);
  protected readonly saved = signal(SAVED);
  protected readonly draft = signal(SAVED);
  protected readonly saving = signal(false);
  protected readonly dirty = computed(
    () => JSON.stringify(this.saved()) !== JSON.stringify(this.draft()),
  );
  protected set<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }
  protected async save(): Promise<void> {
    this.saving.set(true);
    await new Promise((r) => setTimeout(r, 700));
    this.saved.set(this.draft());
    this.saving.set(false);
    this.toaster.show({ title: 'Saved', status: 'success' });
  }
}
```

```html
<div class="scroller">
  <ruby-settings-section heading="Workspace">
    <ruby-settings-row label="Name">
      <ruby-field class="text"
        ><input
          rubyInput
          aria-label="Name"
          [value]="draft().name"
          (input)="set('name', $any($event.target).value)"
      /></ruby-field>
    </ruby-settings-row>
    <ruby-settings-row
      label="Daily digest"
      description="Usage and spend, every morning."
    >
      <ruby-switch
        aria-label="Daily digest"
        [checked]="draft().digest"
        (checkedChange)="set('digest', $event)"
      />
    </ruby-settings-row>
    <ruby-settings-row label="Mentions">
      <ruby-switch
        aria-label="Mentions"
        [checked]="draft().mentions"
        (checkedChange)="set('mentions', $event)"
      />
    </ruby-settings-row>
  </ruby-settings-section>
  <ruby-save-bar
    [dirty]="dirty()"
    [saving]="saving()"
    (save)="save()"
    (discard)="draft.set(saved())"
  />
</div>
```
