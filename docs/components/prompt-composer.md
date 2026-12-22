---
name: Prompt composer
group: AI
classes: [RubyPromptComposer, RubyAttachment]
selectors: [ruby-prompt-composer, ruby-attachment]
showcase: /prompt-composer
summary: The chat prompt box with attachments, a tools slot, voice dictation and a send button that turns into stop while streaming; reach for it as the input of any AI chat
layer: −1 tray holding a −2 card (tray look); −1 pill (pill look)
related: [thread, message, suggestions, streaming-text, model-picker]
---

# Prompt composer

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

A growing prompt box on the ng-primitives prompt composer: a text area, a row of attachments above it, a tools slot, a mic for dictation and a notched send button.

## Use it when / not when

- Use it as the input of a chat, usually as the `rubyThreadFooter` of a [thread](thread.md).
- Answers and replies are [message](message.md) and [streaming-text](streaming-text.md), not this.
- A one-line search box: [search-field](search-field.md).
- A form field with a label and help text: [form-field](form-field.md) with [field](field.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { RubyPromptComposerImports } from '@reazndev/ruby-ui/prompt-composer';
import { rubyPaperclip } from '@reazndev/ruby-ui/icons';
// imports: [RubyPromptComposerImports, RubyButtonImports]

// In the component
protected readonly rubyPaperclip = rubyPaperclip;
protected readonly busy = signal(false);
protected readonly files = signal(['brief.pdf']);
protected readonly sent = signal('');
```

```html
<ruby-prompt-composer [streaming]="busy()" (send)="sent.set($event)" (stop)="busy.set(false)">
  @for (f of files(); track f) {
    <ruby-attachment [name]="f" (removed)="files.set([])" />
  }
  <button rubyIconButton round [icon]="rubyPaperclip" aria-label="Attach a file" (click)="files.set(['brief.pdf'])"></button>
</ruby-prompt-composer>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-prompt-composer` as rubyPromptComposer (RubyPromptComposer) | `look: 'tray' \| 'pill' \| 'auto' = 'auto'`<br>`streaming: boolean = false`<br>`placeholder: string = 'Ask anything'`<br>`label: string = 'Prompt'`<br>`(stop): void`<br>`[(value)]: string = ''`<br>`clearOnSend: boolean = true`<br>`submitOn: 'enter' \| 'mod-enter' = 'enter'`<br>`disabled: boolean = false`<br>`maxLength: number = –`<br>`triggers: readonly string[] = []`<br>`(trigger): RubyComposerTrigger \| null`<br>`(triggerKeydown): KeyboardEvent`<br>`dictation: boolean = true`<br>`dictationLanguage: string = –`<br>`(attach): File[]`<br>`(send): string` |
| `ruby-attachment` (RubyAttachment) | `name: string = required`<br>`thumbnail: string \| null = null`<br>`progress: number \| null = null`<br>`error: string \| null = null`<br>`retryable: boolean = false`<br>`(removed): void`<br>`(retry): void` |
<!-- api:end -->

## Options

`(send)` emits the prompt as a string. Read attachments from your own file list.

- `[(value)]` binds the draft. Typing, dictation, suggestions and sending write it back, so you can save a draft per chat and restore it.
- `clearOnSend` (default on) empties the text after a send. Turn it off to keep the text until you clear `value` yourself, for example after the server accepts the message.
- `submitOn`: `enter` (default) sends on Enter and adds a line on Shift+Enter. `mod-enter` sends on Ctrl+Enter (Cmd+Enter on a Mac) and adds a line on Enter, for long prompts.
- `disabled` locks the text, the mic and the send button. Disable your own tools as well. It also disables Stop, so leave it off while an answer streams.
- `maxLength` caps what the user can type or paste. Text you set through `value` is not cut.
- `triggers` lists the characters that start a mention or command, such as `['@', '/']`. Empty by default, which turns triggers off. See the mention pattern below.

| `look` | Looks like | Use it for |
|---|---|---|
| `auto` (default) | Tray at 440px and wider, pill below | Most places: the composer follows its own width |
| `tray` | A card one step deeper in a [−1 tray](../terms.md#layers), send button notched into its corner, tools along the bottom | Desktop, and when a model picker should sit beside the text |
| `pill` | One −1 pill with tools, text and send in a row; grows into a card as text wraps, its corners concentric with the send button | Phones and narrow side panels |

- `streaming`: send becomes stop and Enter does nothing until the answer ends.
- `placeholder` and `label`: the empty-text hint, and the accessible name of the text box.
- `dictation` (default on): a mic button that types what you say into the text, through the browser's speech recognition (ng-primitives dictation). It grows into a level meter that moves with your voice. Browsers without speech recognition (Firefox) do not show it. `dictationLanguage` sets the BCP 47 language; the page's `lang` is used when unset.
- `ruby-attachment` (`name` required): a removable file chip. Its icon comes from the file extension.
  - `thumbnail`: a preview image URL, such as an object URL you made, shown in place of the icon.
    It loads without a referrer. The chip never revokes it, so call `URL.revokeObjectURL()` when
    you remove the file.
  - `progress`: from 0 to 1 while the file uploads; a ring fills in place of the icon. `null` or 1
    means done.
  - `error`: tints the chip red and shows the message on hover.
  - `retryable`: while the chip has an `error`, its icon turns into a retry button that emits
    `(retry)`.

Set an app-wide default with `provideRuby({ defaults: { promptComposer: { dictation: false } } })`, or with `provideRubyDefaults` for one part of the app. An input on the element wins. See [component defaults](../configuration.md#component-defaults).

## Patterns

Additional imports for these examples

```ts
import { rubyPencil } from '@reazndev/ruby-ui/icons';
import { RubyModelPicker } from '@reazndev/ruby-ui/model-picker';
// imports: [RubyModelPicker]

// In the component
protected readonly rubyPencil = rubyPencil;
names = (files: File[]) => files.map(file => file.name);
```

```html
<!-- Model and effort picker beside the text: only in the tray, the pill has no room for it -->
<ruby-prompt-composer #composer [look]="look()" [streaming]="chat.busy()" (send)="send($event)" (stop)="chat.stop()" (attach)="chat.attach(names($event))">
  @for (f of chat.files(); track f.id) {
    <ruby-attachment [name]="f.name" (removed)="chat.detach(f.id)" />
  }
  <button rubyIconButton round [icon]="rubyPaperclip" aria-label="Attach a file" (click)="chat.attach()"></button>
  @if (composer.layout() === 'tray') {
    <ruby-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
  }
</ruby-prompt-composer>
```

```html
<!-- Upload state on each attachment; your code uploads and tracks progress -->
@for (f of chat.files(); track f.id) {
  <ruby-attachment [name]="f.name" [thumbnail]="f.previewUrl" [progress]="f.progress" [error]="f.error"
    retryable (retry)="chat.upload(f.id)" (removed)="chat.detach(f.id)" />
}
```

```html
<!-- Keep each chat's draft, and send on Ctrl/Cmd+Enter -->
<ruby-prompt-composer [(value)]="drafts[chatId()]" submitOn="mod-enter" [maxLength]="4000" (send)="send($event)" />
```

```html
<!-- Keep the text until the server accepts it; clear it then by setting the draft to '' -->
<ruby-prompt-composer [(value)]="draft" [clearOnSend]="false" [disabled]="offline()" (send)="post($event)" />
```

Mentions and commands. The composer finds the trigger and hands you the keys; your app filters, shows the list and inserts the pick.

```ts
import { computed, signal } from '@angular/core';
import { type RubyComposerTrigger } from '@reazndev/ruby-ui/ai';
import { type RubyPromptComposer } from '@reazndev/ruby-ui/prompt-composer';
import { RubyListbox } from '@reazndev/ruby-ui/listbox';
import { type RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubyListbox]

// In the component
readonly people: RubyPickOption[] = [
  { value: 'ada', label: 'Ada' },
  { value: 'alan', label: 'Alan' },
];
readonly mention = signal<RubyComposerTrigger | null>(null);
readonly active = signal(0);
readonly matches = computed(() => {
  const query = this.mention()?.query.toLowerCase() ?? '';
  return this.people.filter((p) => p.label.toLowerCase().startsWith(query));
});

onTrigger(trigger: RubyComposerTrigger | null): void {
  this.mention.set(trigger);
  this.active.set(0);
}

onTriggerKey(event: KeyboardEvent, composer: RubyPromptComposer): void {
  const count = this.matches().length;
  if (event.key === 'ArrowDown') {
    this.active.update((i) => (i + 1) % count);
  } else if (event.key === 'ArrowUp') {
    this.active.update((i) => (i - 1 + count) % count);
  } else if (event.key === 'Enter' || event.key === 'Tab') {
    this.insert(this.matches()[this.active()]?.value, composer);
  }
}

insert(value: string | undefined, composer: RubyPromptComposer): void {
  const person = this.people.find((p) => p.value === value);
  if (person) {
    composer.replaceTrigger(`@${person.label} `);
  }
}
```

```html
<div rubyThreadFooter class="foot">
  @if (mention() && matches().length) {
    <ruby-listbox look="pill" aria-label="People" [options]="matches()" [value]="[matches()[active()].value]"
      (valueChange)="insert($event[0], composer)" />
  }
  <ruby-prompt-composer #composer [triggers]="['@']" (trigger)="onTrigger($event)"
    (triggerKeydown)="onTriggerKey($event, composer)" (send)="send($event)" />
</div>
```

```html
<!-- Focus the text box from outside; `composer` is the #composer ref on the same template -->
<button rubyIconButton [icon]="rubyPencil" aria-label="Edit" (click)="composer.focus()"></button>
```

## Design advice

- Put the composer at the bottom of the thread (`rubyThreadFooter`), never above the messages.
- Keep attach and pickers in the tools slot; the send button is built in, so do not add another submit button.
- Leave `look` on `auto` unless a parent is always narrow or always wide.
- Name the context in `placeholder` only when it helps ("Ask about this issue").
- Use one composer per chat. Two composers on one screen compete for focus.
- Block send while an attachment uploads or has an error, or send without the failed ones and say so.
- `(attach)` passes every pasted or dropped file unchecked. Check type, size and count in your handler, and again on the server.

## Accessibility and motion

- A failed attachment's error is read out with its name. Its retry button is labelled "Retry" and
  described by the file name. An uploading attachment's ring is a progress bar named after the file.
- The microphone uses a ghost button at rest. While dictating, the level bars appear beside the icon on a quiet background.
- The text box is labelled by `label` (default "Prompt"). Set it when a page has more than one composer.
- Send is a labelled button, disabled while the text is empty. While streaming it becomes "Stop".
- Enter sends, Shift+Enter adds a line (with `submitOn="mod-enter"`, Ctrl/Cmd+Enter sends and Enter adds a line). Enter does nothing while streaming, while disabled and during IME composition.
- While a trigger is open, Arrow up, Arrow down, Enter, Tab and Escape go to `(triggerKeydown)` instead of the text: no caret move, newline or send. Escape closes the trigger until the caret leaves its word. Shift+Tab still moves focus out.
- Disabled, the text and files dim to the disabled opacity and the send and mic buttons show their disabled state.
- A click on empty space in the frame focuses the text box. The caret shows where typing will start.
- Pasted and dropped files go to `(attach)`; pasted text still pastes. While files are dragged over it the card shows its focus ring.
- The mic is a toggle button ("Dictate", then "Stop dictation", with `aria-pressed`). A second press or Escape stops. Words appear in the text as they are spoken; typing during dictation wins over the transcript.
- The level meter asks for the microphone a second time through `getUserMedia` (the browser keeps one permission per site). If that is refused, dictation still works and the bars rest at their low height.
- Motion: an attachment grows in from nothing when added and shrinks away when removed; `(removed)` fires after the shrink. An attachment you drop from your list (after sending, for example) shrinks away too. After a send, the box eases back to one line. The send button morphs into stop. Dictating, the mic grows into a pill with five bars in one move; their heights follow the voice every frame through CSS variables, without change detection. The layout switches tray and pill by width.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-prompt-composer-radius` | Corner radius of the card; the tray stays concentric around it | `--r-card` (20px), `--r-card` + 4px for `pill` |
| `--ruby-prompt-composer-font-size` | Size of the typed text | 15px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Revoke an object URL you passed as `thumbnail` once the attachment is gone.
- The component keeps no file list. Render one `ruby-attachment` per file yourself; `(attach)` only reports pasted and dropped files, so the attach button needs its own file picker.
- Chrome's speech recognition sends audio to a server, so it needs a network connection; turn `dictation` off where audio must stay on the device.
- A model picker in the pill layout is cramped. Hide it with `@if (composer.layout() === 'tray')`.
- Sending clears the text box unless `clearOnSend` is off, so keep the text from `(send)` if you need it.
- The composer owns Enter in the text box: a `(keydown)` listener on the element does not see it. Use `submitOn` and `(triggerKeydown)` instead.
- A trigger only starts at the beginning of the text or after a space, so `ada@example.com` opens nothing. The composer keeps no list of people or commands, and it does not close the trigger on blur, so a click in your list can still pick.
- Text inserted with `replaceTrigger` is not on the browser's undo stack.
- The types `RubyComposerTrigger`, `RubyComposerTriggerRange` and `RubyComposerSubmitOn`, and `findComposerTrigger` for your own fields, come from `@reazndev/ruby-ui/ai`.
