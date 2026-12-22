---
name: Thread
group: AI
classes: [RubyThread]
selectors: [ruby-thread]
showcase: /message
summary: A scrolling chat list that sticks to the newest message while an answer streams, with a footer slot for the composer; reach for it as the frame of any chat view
layer: +1 (jump-to-latest button only)
related: [message, prompt-composer, suggestions, streaming-text]
---

# Thread

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

A chat's message list on the ng-primitives thread: it follows the stream, lets go when the reader scrolls up, and offers a jump-to-latest button.

## Use it when / not when

- Use it as the whole chat pane. Messages go straight inside; the composer goes in the `rubyThreadFooter` slot.
- A single answer with no list: [streaming-text](streaming-text.md) alone.
- A static list of records or rows: [list](list.md) or [table](table.md).
- Long lists of records that need virtual scrolling: [virtual-list](virtual-list.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyMessageImports } from '@reazndev/ruby-ui/message';
import { RubyPromptComposerImports } from '@reazndev/ruby-ui/prompt-composer';
import { RubyThread } from '@reazndev/ruby-ui/thread';
// imports: [RubyThread, RubyMessageImports, RubyPromptComposerImports]

interface Message {
  id: number;
  from: 'user' | 'assistant';
  text: string;
  streaming: boolean;
}

// In the component
protected readonly messages = signal<Message[]>([
  { id: 1, from: 'assistant', text: 'How can I help?', streaming: false },
]);
protected readonly busy = signal(false); // true while an answer streams

protected ask(text: string): void {
  this.messages.update((all) => [...all, { id: all.length + 1, from: 'user', text, streaming: false }]);
}
protected retry(id: number): void {}
protected cancel(): void {}
```

```html
<!-- The thread fills its parent: give the parent a height -->
<ruby-thread class="chat">
  @for (m of messages(); track m.id) {
    <ruby-message [from]="m.from" [streaming]="m.streaming">
      {{ m.text }}
      <ruby-message-actions [text]="m.text" (retry)="retry(m.id)" />
    </ruby-message>
  }
  <ruby-prompt-composer rubyThreadFooter [streaming]="busy()" (send)="ask($event)" (stop)="cancel()" />
</ruby-thread>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-thread` as rubyThread | `(reachedStart): void` |
<!-- api:end -->

## Options

The look comes from [message](message.md) and the composer.

- `(reachedStart)` fires when the reader scrolls to the top of the list. Load the previous page and put its messages first. It fires once each time the top is reached, so it fires again after the new messages push the reader away from the top.
- Anything you put inside that is not a message or the footer scrolls with the messages, such as an unread line between two messages.

## Patterns

`toLatest()` scrolls to the newest message and follows the stream again. If focus was on the jump
button, it moves to the message list. Call it from your own control through the `rubyThread`
export:

```html
<ruby-thread #thread="rubyThread">
  @for (m of messages(); track m.id) {
    <ruby-message [from]="m.from">{{ m.text }}</ruby-message>
  }
  <div rubyThreadFooter>
    <button type="button" (click)="thread.toLatest()">Go to latest</button>
    <ruby-prompt-composer (send)="ask($event)" />
  </div>
</ruby-thread>
```

For [saved reasoning](reasoning-and-tool-call.md#patterns), keep the elapsed seconds with each
message. Bind `[seconds]="m.seconds"` on the finished reasoning block.

```ts
import { RubySuggestionsImports } from '@reazndev/ruby-ui/suggestions';
// imports: [RubySuggestionsImports]
```

```html
<!-- Empty chat: starter prompts and the composer share the footer slot -->
<ruby-thread>
  @for (m of messages(); track m.id) {
    <ruby-message [from]="m.from">{{ m.text }}</ruby-message>
  }
  <div rubyThreadFooter class="foot">
    @if (!messages().length) {
      <ruby-suggestions>
        <button rubySuggestion="Summarize this thread in five bullets">Summarize</button>
      </ruby-suggestions>
    }
    <ruby-prompt-composer (send)="ask($event)" />
  </div>
</ruby-thread>
```

```css
/* The footer stacks its suggestions above the composer */
.foot { display: flex; flex-direction: column; gap: 10px; }
```

```html
<!-- Older history on demand, and an unread line before the first new message -->
<ruby-thread (reachedStart)="loadOlder()">
  @if (loadingOlder()) {
    <ruby-spinner class="older" label="Loading earlier messages" />
  }
  @for (m of messages(); track m.id) {
    @if (m.id === firstUnreadId()) {
      <p class="unread" role="separator">New messages</p>
    }
    <ruby-message [from]="m.from">{{ m.text }}</ruby-message>
  }
  <ruby-prompt-composer rubyThreadFooter (send)="ask($event)" />
</ruby-thread>
```

```css
.older { align-self: center; }
.unread { margin: 0; text-align: center; font: 500 12px/16px var(--font); color: var(--fg-3); }
```

```ts
import { RubySpinner } from '@reazndev/ruby-ui/spinner';
// imports: [RubySpinner]

// In the component: ignore a second call while a page loads, and stop when the history ends
loadOlder(): void {
  if (this.loadingOlder() || this.reachedEnd()) {
    return;
  }
  this.loadingOlder.set(true);
  this.chat
    .loadPage()
    .then((older) => this.messages.update((list) => [...older, ...list]))
    .catch((error: unknown) => this.chat.report(error))
    .finally(() => this.loadingOlder.set(false));
}
```

## Design advice

- One thread per view. Its height is the view's height; let the messages scroll inside it, not the page.
- Put the composer in `rubyThreadFooter` so it stays under the list while messages scroll.
- Do not wrap messages in extra cards. The assistant answer sits on the ground at full width; the user bubble is the only shape.
- Keep the spacing between messages to the thread's own gap. Do not add dividers between turns.

## Accessibility and motion

- The list is a `log` region with `aria-live="off"`, so screen readers do not read every streamed token. Announce the finished answer with the streaming text's own "Reply ready" (it fires when `streaming` turns off).
- When the reader scrolls up, even by a little, the thread stops following the answer and the jump button appears. It follows again once they scroll to the bottom, press the button or send a prompt. It is out of the tab order while the thread is at the bottom, and focus moves to the log if it was on the button.
- Older messages put before the first one keep the reader's place: the message being read does not move. They appear without motion.
- Motion: new messages rise in (see [message](message.md)). The thread stays at the bottom while an answer grows. The jump button fades and rises in with ease-out. Jumping scrolls smoothly, or at once at [Instant](../terms.md#speed-and-instant).

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-thread-gap` | Space between messages | 14px |
| `--ruby-thread-padding` | Padding around the messages | `12px 4px 16px` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Without a height the thread grows with its content and never scrolls. Give the thread, or a parent it fills, a height.
- Anything that is not marked `rubyThreadFooter` goes into the scrolling list. Mark the composer and suggestions as footer.
- `ruby-message` only works inside a `ruby-thread`: outside one it throws `NG0201`.
- `(reachedStart)` comes from scrolling only. If the first page does not fill the thread, the reader cannot scroll, so load enough messages to fill it.
- Put older messages as direct children of the thread (an `@for` straight inside it). Wrapped in an extra element, they no longer keep the reader's place.
