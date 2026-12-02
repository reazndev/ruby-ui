---
name: Prompt composer
group: AI
classes: [RuPromptComposer, RuAttachment]
selectors: [ru-prompt-composer, ru-attachment]
showcase: /ai-composer
summary: The chat prompt box with attachments, a tools slot and a send button that turns into stop while streaming; reach for it as the input of any AI chat
layer: −2 tray holding a +1 card (tray look); +1 pill (pill look)
related: [thread, message, suggestions, streaming-text]
---

# Prompt composer

A growing prompt box on the ng-primitives prompt composer: a text area, a row of attachments above it, a tools slot and a notched send button.

## Use it when / not when

- Use it as the input of a chat, usually as the `ruThreadFooter` of a [thread](thread.md).
- Answers and replies are [message](message.md) and [streaming-text](streaming-text.md), not this.
- A one-line search box: [search-field](search-field.md).
- A form field with a label and help text: [form-field](form-field.md) with [field](field.md).

## Quick start

```ts
import { RuAttachment, RuIconButton, RuPromptComposer, ruPaperclip } from '@reazndev/ruby-ui';
// imports: [RuPromptComposer, RuAttachment, RuIconButton]
```

```html
<ru-prompt-composer #composer [streaming]="busy()" (send)="ask($event)" (stop)="cancel()">
  @for (f of files(); track f) {
    <ru-attachment [name]="f" (removed)="drop(f)" />
  }
  <button ruIconButton round [icon]="ruPaperclip" aria-label="Attach a file" (click)="pick()"></button>
</ru-prompt-composer>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-prompt-composer` as ruPromptComposer (RuPromptComposer) | `look: 'tray' \| 'pill' \| 'auto' = 'auto'`<br>`streaming: boolean = false`<br>`placeholder: string = 'Ask anything'`<br>`label: string = 'Prompt'`<br>`(stop): void`<br>`(attach): File[]`<br>outputs from primitive: (send) |
| `ru-attachment` (RuAttachment) | `name: string = required`<br>`(removed): void` |
<!-- api:end -->

## Options

| `look` | Looks like | Use it for |
|---|---|---|
| `auto` (default) | Tray at 440px and wider, pill below | Most places: the composer follows its own width |
| `tray` | Raised card in a −2 tray, send button notched into its corner, tools along the bottom | Desktop, and when a model picker should sit beside the text |
| `pill` | One raised pill with tools, text and send in a row; grows into a 20px card as text wraps | Phones and narrow side panels |

- `streaming`: send becomes stop and Enter does nothing until the answer ends.
- `placeholder` and `label`: the empty-text hint, and the accessible name of the text box.
- `ru-attachment` (`name` required): a removable file chip. Its icon comes from the file extension.

## Patterns

```html
<!-- Model picker beside the text: only in the tray, the pill has no room for it -->
<ru-prompt-composer #composer [look]="look()" [streaming]="chat.busy()" (send)="send($event)" (stop)="chat.stop()" (attach)="chat.attach(names($event))">
  @for (f of chat.files(); track f.id) {
    <ru-attachment [name]="f.name" (removed)="chat.detach(f.id)" />
  }
  <button ruIconButton round [icon]="icons.clip" aria-label="Attach a file" (click)="chat.attach()"></button>
  @if (composer.layout() === 'tray') {
    <ru-select look="quiet" [options]="models" [(value)]="model" aria-label="Model" />
  }
</ru-prompt-composer>
```

```html
<!-- Focus the text box from outside; `composer` is the #composer ref on the same template -->
<button ruIconButton aria-label="Edit" (click)="composer.focus()"></button>
```

## Design advice

- Put the composer at the bottom of the thread (`ruThreadFooter`), never above the messages.
- Keep attach and pickers in the tools slot; the send button is built in, so do not add another submit button.
- Leave `look` on `auto` unless a parent is always narrow or always wide.
- Name the context in `placeholder` only when it helps ("Ask about this issue").
- Use one composer per chat. Two raised composers on one screen compete for focus.

## Accessibility and motion

- The text box is labelled by `label` (default "Prompt"). Set it when a page has more than one composer.
- Send is a labelled button, disabled while the text is empty. While streaming it becomes "Stop".
- Enter sends, Shift+Enter adds a line. Enter does nothing while streaming and during IME composition.
- A click on empty space in the frame focuses the text box.
- Pasted files go to `(attach)`; pasted text still pastes.
- Motion: an attachment grows in from nothing when added and shrinks away when removed; `(removed)` fires after the shrink. The send button morphs into stop. The layout switches tray and pill by width.

## Gotchas

- The component keeps no file list. Render one `ru-attachment` per file yourself; `(attach)` only reports pasted files, so the attach button needs its own file picker.
- A model picker in the pill layout is cramped. Hide it with `@if (composer.layout() === 'tray')`, as the showcase does.
- Sending clears the text box (`submitPrompt` empties it), so keep the text from `(send)` if you need it.
