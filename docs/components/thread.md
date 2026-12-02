---
name: Thread
group: AI
classes: [RuThread]
selectors: [ru-thread]
showcase: /ai-message
summary: A scrolling chat list that sticks to the newest message while an answer streams, with a footer slot for the composer; reach for it as the frame of any chat view
layer: +2 (jump pill only)
related: [message, prompt-composer, message-scroller, suggestions, streaming-text]
---

# Thread

A chat's message list on the ng-primitives thread: it follows the stream, lets go when the reader
scrolls up, and floats a round arrow to jump back. Messages that arrive while the reader is away
stretch the arrow into a pill that counts them ("↓ 2 new").

## Use it when / not when

- Use it as the whole chat pane. Messages go straight inside; the composer goes in the `ruThreadFooter` slot.
- A log or a feed that isn't a chat: [message scroller](message-scroller.md), the same scroller on its own.
- A single answer with no list: [streaming-text](streaming-text.md) alone.
- A static list of records or rows: [list](list.md) or [table](table.md).
- Long lists of records that need virtual scrolling: [virtual-list](virtual-list.md).

## Quick start

```ts
import { RuMessage, RuMessageActions, RuPromptComposer, RuThread } from '@reazndev/ruby-ui';
// imports: [RuThread, RuMessage, RuMessageActions, RuPromptComposer]
```

```html
<!-- The thread fills its parent: give the parent a height -->
<ru-thread class="chat">
  @for (m of messages(); track m.id) {
    <ru-message [from]="m.from" [streaming]="m.streaming">
      {{ m.text }}
      <ru-message-actions [text]="m.text" (retry)="retry(m.id)" />
    </ru-message>
  }
  <ru-prompt-composer ruThreadFooter [streaming]="busy()" (send)="ask($event)" (stop)="cancel()" />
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

The look comes from [message](message.md) and the composer.

## Patterns

```html
<!-- Empty chat: starter prompts and the composer share the footer slot -->
<ru-thread>
  @for (m of messages(); track m.id) {
    <ru-message [from]="m.from">{{ m.text }}</ru-message>
  }
  <div ruThreadFooter class="foot">
    @if (!messages().length) {
      <ru-suggestions>
        <button ruSuggestion="Summarize this thread in five bullets">Summarize</button>
      </ru-suggestions>
    }
    <ru-prompt-composer (send)="ask($event)" />
  </div>
</ru-thread>
```

```css
/* The footer stacks its suggestions above the composer */
.foot { display: flex; flex-direction: column; gap: 10px; }
```

## Design advice

- One thread per view. Its height is the view's height; let the messages scroll inside it, not the page.
- Put the composer in `ruThreadFooter` so it stays under the list while messages scroll.
- Do not wrap messages in extra cards. The assistant answer sits on the ground at full width; the user bubble is the only raised shape.
- Keep the spacing between messages to the thread's own gap. Do not add dividers between turns.

## Accessibility and motion

- The list is a `log` region with `aria-live="off"`, so screen readers do not read every streamed token. Announce the finished answer with the streaming text's own "Reply ready" (it fires when `streaming` turns off).
- When the reader is scrolled up, the jump control appears. Its label includes the count ("2 new, jump to latest"). It is out of the tab order while the thread is at the bottom, and after a jump focus moves to the log rather than the page.
- Motion: the thread stays at the bottom while an answer grows. The pill grows out of the arrow on the spring and its count rolls. Jumping scrolls smoothly, or at once at Instant.

## Gotchas

- Without a height the thread grows with its content and never scrolls. Give the thread, or a parent it fills, a height.
- Anything that is not marked `ruThreadFooter` goes into the scrolling list. Mark the composer and suggestions as footer.
- Only `ru-message` children count as new messages on the pill.
- Outside a thread a `ru-message` does not keep the newest message in view; always put messages inside a thread.
