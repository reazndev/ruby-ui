---
name: Message
group: AI
classes: [RuMessage, RuMessageActions, RuMessageButtons]
selectors: [ru-message, ru-message-actions, ru-message-buttons]
showcase: /ai-message
summary: One chat turn, a user bubble or a full-width answer, with copy, retry, edit and rate actions that show on hover or focus; reach for it for each turn inside a thread
layer: −1 user bubble, 0 assistant answer
related: [thread, streaming-text, reasoning-and-tool-call, prompt-composer]
---

# Message

One chat turn: a recessed bubble for the user, a full-width answer on the ground for the assistant, and an action row that appears on hover or focus.

## Use it when / not when

- Use it for each turn inside a [thread](thread.md).
- Answer text that streams: put [streaming-text](streaming-text.md) inside the message.
- A notice about the app, not the conversation: [banner](banner.md) or [inline-alert](inline-alert.md).
- `ru-message-buttons` is the shared button list the actions use. Use `ru-message-actions` instead.

## Quick start

```ts
import { RuMessage, RuMessageActions, RuStreamingText } from '@reazndev/ruby-ui';
// imports: [RuMessage, RuMessageActions, RuStreamingText]
```

```html
<ru-message from="user">Summarize the release notes.</ru-message>

<ru-message [streaming]="busy()">
  <ru-streaming-text [text]="answer()" [streaming]="busy()" />
  <ru-message-actions [text]="answer()" [(rating)]="rating" (retry)="ask()" />
</ru-message>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-message` (RuMessage) | `from: 'user' \| 'assistant' = 'assistant'`<br>`streaming: boolean = false` |
| `ru-message-actions` (RuMessageActions) | `look: 'tray' \| 'quiet' = 'tray'`<br>`actions: readonly RuMessageAction[] = ['copy', 'retry', 'rate']`<br>`text: string = ''`<br>`[(rating)]: 'up' \| 'down' \| null = null`<br>`(retry): void`<br>`(edit): void` |
| `ru-message-buttons` (RuMessageButtons) | – |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `from` | `assistant` (default), `user` | User: a −1 bubble on the right, actions beside it on hover screens. Assistant: full width on the ground |
| `look` (actions) | `tray` (default), `quiet` | Tray: icon buttons in the −1 action bar with one tooltip that slides between them. Quiet: plain ghost row for dense views |
| `actions` (actions) | any of `copy`, `retry`, `rate`, `edit` | Defaults to `copy`, `retry`, `rate`. A user message usually gets `copy`, `edit` |

## Patterns

```html
<!-- Answer with a two-way rating -->
<ru-message>
  <ru-streaming-text [text]="answer()" />
  <ru-message-actions [text]="answer()" [(rating)]="rating" (retry)="regenerate()" />
</ru-message>
```

```html
<!-- User message: edit puts the prompt back in the composer -->
<ru-message from="user">
  {{ prompt() }}
  <ru-message-actions look="quiet" [actions]="['copy', 'edit']" [text]="prompt()" (edit)="composer.focus()" />
</ru-message>
```

## Design advice

- Put the actions inside the message, so they show and hide with it.
- Use the `tray` look for answers. Use `quiet` for user messages or dense views.
- Pass the full answer to `text`; Copy copies exactly that value.
- Keep `rating` in your own message data so it survives a re-render.
- Do not turn answers into bubbles. Only the user's message sits in one.

## Accessibility and motion

- Each action is a labelled button: Copy, Retry, Edit, Good answer, Bad answer. The rating buttons are toggles with a pressed state; choosing one thumb clears the other.
- The actions show on hover or keyboard focus within the message, and always show on touch screens.
- While `streaming` is on, the message is `aria-busy` and its actions are hidden (not focusable) until the answer ends.
- Motion: a message added after the thread opens rises in; a user's bubble grows from its bottom-right corner, near the composer. Messages already there when the thread opens do not animate. The actions fade in on hover; Copy shows a check after it copies. At Instant, messages appear at once.

## Gotchas

- Set `streaming` on `ru-message`, not only on the text: the message's streaming state is what hides its actions.
- `ru-message-actions` must be a direct child of `ru-message`; the hover reveal and the user-message layout select it that way.
- In the `tray` look on a user message, the actions sit beside the bubble on hover screens and below it on touch screens.
