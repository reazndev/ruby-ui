---
name: Suggestions
group: AI
classes: [RuSuggestions, RuSuggestion]
selectors: [ru-suggestions, button[ruSuggestion]]
showcase: /ai-suggestions
summary: Starter prompt pills for an empty or early chat, placed above the composer; reach for them when a new chat needs a first step
layer: −1 pills
related: [prompt-composer, thread, button, chip]
---

# Suggestions

A wrapping row of starter-prompt pills that stagger in. Picking one fills the thread's composer with the full prompt and focuses it, so the user can edit it before sending.

## Use it when / not when

- Use it in an empty or early chat, above the composer, with a few starter prompts.
- Navigation or actions on the page: [button](button.md) or [menu](menu.md).
- A choice that sets a value: [segmented-control](segmented-control.md) or [select](select.md).
- A chip showing a tag or filter: [chip](chip.md).

## Quick start

```ts
import { RuIcon, RuSuggestion, RuSuggestions, ruCode, ruPaperclip } from '@reazndev/ruby-ui';
// imports: [RuSuggestions, RuSuggestion, RuIcon]
```

```html
<ru-suggestions aria-label="Starter prompts">
  <button ruSuggestion="How should the composer handle attachments?"><ru-icon [icon]="ruPaperclip" />Attachments</button>
  <button ruSuggestion="Show the composer API in Angular."><ru-icon [icon]="ruCode" />API</button>
</ru-suggestions>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-suggestions` (RuSuggestions) | from primitive: step |
| `button[ruSuggestion]` (RuSuggestion) | from primitive: ruSuggestion |
<!-- api:end -->

## Options

There are no look options; the pills are always −1.

- The label is what the user sees (`<button>` content). Keep it to a word or two.
- `ruSuggestion="…"` is the full prompt that goes into the composer.
- A leading `<ru-icon>` is optional; it takes the accent colour on hover and focus.

## Patterns

```html
<!-- Empty chat: starters above the composer, gone once the chat has started -->
<ru-thread>
  @for (m of messages(); track m.id) {
    <ru-message [from]="m.from">{{ m.text }}</ru-message>
  }
  <div ruThreadFooter class="foot">
    @if (!messages().length) {
      <ru-suggestions aria-label="Starter prompts">
        <button ruSuggestion="Summarize this thread in five bullets">Summarize</button>
        <button ruSuggestion="Draft a reply to the last message">Reply</button>
      </ru-suggestions>
    }
    <ru-prompt-composer (send)="ask($event)" />
  </div>
</ru-thread>
```

## Design advice

- Keep the label short and the prompt complete. The user reads the label; the model gets the prompt.
- Offer two to four suggestions. A longer list reads as a menu.
- Write prompts in the words a user would type.
- Hide the group once the conversation has started.
- A pick does not send. If you want a one-click send, handle that in your own code.

## Accessibility and motion

- Each pill is a real button. Tab reaches it, and Enter or Space picks it, with a focus ring.
- `ru-suggestions` is a group with no name by default. Give it an `aria-label` such as "Starter prompts".
- Picking a suggestion moves focus to the composer's text box, so typing continues the prompt.
- The pills appear in sequence the first time the group comes into view. At Instant they appear
  together. The icon and label scale with the pill on hover and press.

## Gotchas

- A pick fills the composer of the `ru-thread` it sits in. Put suggestions inside a thread with a composer, or they have nothing to fill.
- Do not wrap the pills in a button group. The group already spaces them 8px apart.
