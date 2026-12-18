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

A chat's message list on the ng-primitives thread: it follows the stream, lets go when the reader scrolls up, and offers a jump-to-latest button.

## Use it when / not when

- Use it as the whole chat pane. Messages go straight inside; the composer goes in the `rubyThreadFooter` slot.
- A single answer with no list: [streaming-text](streaming-text.md) alone.
- A static list of records or rows: [list](list.md) or [table](table.md).
- Long lists of records that need virtual scrolling: [virtual-list](virtual-list.md).

## Quick start

```ts
import { RubyMessageImports, RubyPromptComposerImports, RubyThread } from '@reazndev/ruby-ui/ai';
// imports: [RubyThread, RubyMessageImports, RubyPromptComposerImports]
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
| `ruby-thread` as rubyThread | – |
<!-- api:end -->

## Options

No options. The look comes from [message](message.md) and the composer.

## Patterns

For [saved reasoning](reasoning-and-tool-call.md#patterns), keep the elapsed seconds with each
message. Bind `[seconds]="m.seconds"` on the finished reasoning block.

```ts
import { RubySuggestionsImports } from '@reazndev/ruby-ui/ai';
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

## Design advice

- One thread per view. Its height is the view's height; let the messages scroll inside it, not the page.
- Put the composer in `rubyThreadFooter` so it stays under the list while messages scroll.
- Do not wrap messages in extra cards. The assistant answer sits on the ground at full width; the user bubble is the only shape.
- Keep the spacing between messages to the thread's own gap. Do not add dividers between turns.

## Accessibility and motion

- The list is a `log` region with `aria-live="off"`, so screen readers do not read every streamed token. Announce the finished answer with the streaming text's own "Reply ready" (it fires when `streaming` turns off).
- When the reader is scrolled up, the jump button appears. It is out of the tab order while the thread is at the bottom, and focus moves to the log if it was on the button.
- Motion: new messages rise in (see [message](message.md)). The thread stays at the bottom while an answer grows. The jump button fades and rises in with ease-out. Jumping scrolls smoothly, or at once at Instant.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-thread-gap` | Space between messages | 14px |
| `--ruby-thread-padding` | Padding around the messages | `12px 4px 16px` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Without a height the thread grows with its content and never scrolls. Give the thread, or a parent it fills, a height.
- Anything that is not marked `rubyThreadFooter` goes into the scrolling list. Mark the composer and suggestions as footer.
- Outside a thread a `ruby-message` does not keep the newest message in view; always put messages inside a thread.
