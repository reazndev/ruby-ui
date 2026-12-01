---
name: Thread
group: AI
classes: [RuThread]
selectors: [ru-thread]
showcase: /ai-message
summary: A chat's scrolling list of messages that follows a streaming answer, with a footer for the composer
layer: 0, jump pill +2
related: [message, prompt-composer, message-scroller, streaming-text]
---

# Thread

A chat: messages (`ru-message`) in a list that sticks to the bottom while an answer streams, and a
footer slot for the composer. Scrolling up lets go of the bottom; a floating round arrow brings the
reader back, and messages that arrive meanwhile stretch it into a pill that counts them ("↓ 2 new").

## Use it when / not when

- An assistant chat or any back-and-forth conversation.
- A log or a feed that isn't a chat: [message scroller](message-scroller.md), the same scroller on its own.

## Quick start

```ts
import { RuThread, RuMessage, RuPromptComposer } from '@reazndev/ruby-ui';
// imports: [RuThread, RuMessage, RuPromptComposer]
```

```html
<ru-thread style="height: 480px">
  @for (m of messages(); track m.id) { <ru-message [from]="m.from">{{ m.text }}</ru-message> }
  <ru-prompt-composer ruThreadFooter (send)="ask($event)" />
</ru-thread>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-thread` as ruThread | `newLabel: string = 'new'` |
<!-- api:end -->

## Options

- `newLabel` ("new"): the word after the count on the jump pill.
- `toLatest()`: scrolls to the newest message; the thread follows the stream again.

## Accessibility and motion

- The list is a `log` that is not live, so streamed tokens aren't read one by one; messages expose
  their own content. The jump pill's label includes the count ("2 new, jump to latest"), and after a
  jump focus moves to the list rather than the page.
- Motion: following scrolls smoothly (instantly at Instant); the pill grows out of the arrow on the
  spring and its count rolls.

## Gotchas

- Give the thread a height; it scrolls inside itself.
- Only `ru-message` children count as new messages.
