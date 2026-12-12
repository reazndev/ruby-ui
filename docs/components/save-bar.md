---
name: Save bar
group: Page-level patterns
classes: [RuSaveBar]
selectors: [ru-save-bar]
showcase: /pat-save-bar
summary: A floating pill that rises while a form has unsaved changes, with Discard and Save and the keys ⌘S and Escape; reach for it on settings or edit pages that save in one step
layer: +1 pill
related: [settings, button, hotkey, page-header]
---

# Save bar

A floating pill at the bottom of a scroll container that shows while there are unsaved changes. It has a note, Discard and Save, and answers ⌘S and Escape.

## Use it when / not when

- A long form or settings page where several changes are saved together.
- Controls that save as soon as they change (each switch saves itself): no bar.
- A save button for the page as a whole: a [page-header](page-header.md) action is enough when the page is short.
- A standing warning about something elsewhere: [banner](banner.md).

## Quick start

```ts
import { RuSaveBar, RuSettingsRow, RuSettingsSection } from '@reazndev/ruby-ui';
// imports: [RuSaveBar, RuSettingsSection, RuSettingsRow]
```

```html
<!-- The bar goes after the form, inside the same scroll container -->
<ru-settings-section heading="Workspace">
  <ru-settings-row label="Name">…</ru-settings-row>
</ru-settings-section>

<ru-save-bar [dirty]="dirty()" [saving]="saving()" (save)="save()" (discard)="reset()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-save-bar` | `dirty: boolean = false`<br>`saving: boolean = false`<br>`note: string = 'Unsaved changes'`<br>`confirmDiscard: boolean = true`<br>`(save): void`<br>`(discard): void` |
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

```html
<!-- A note that names what is pending -->
<ru-save-bar note="Unsaved workspace changes" [dirty]="dirty()" (save)="save()" (discard)="reset()" />
```

```html
<!-- Discard on the first Escape, for changes that are cheap to make again -->
<ru-save-bar [confirmDiscard]="false" [dirty]="dirty()" (save)="save()" (discard)="reset()" />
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

## Gotchas

- The shortcuts are not scoped to the bar. While it shows, ⌘S saves and Escape discards even when focus is in another field.
- The component does not reset your data. `(discard)` only reports the press: set your values back, then set `dirty` to false.
- `dirty` is an input, so the bar stays up until you change it. Saving alone does not hide it.
