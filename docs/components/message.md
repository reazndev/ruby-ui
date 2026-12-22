---
name: Message
group: AI
classes: [RubyMessage, RubyMessageActions, RubyMessageButtons]
selectors: [ruby-message, ruby-message-actions, ruby-message-buttons]
showcase: /message
summary: One chat turn, a user bubble or a full-width answer, with copy, retry, edit and rate actions that show on hover or focus; reach for it for each turn inside a thread
layer: −1 user bubble, 0 assistant answer
related: [thread, streaming-text, reasoning-and-tool-call, prompt-composer]
---

# Message

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

One chat turn: a recessed bubble for the user, a full-width answer on the ground for the assistant, and an action row that appears on hover or focus.

## Use it when / not when

- Use it for each turn inside a [thread](thread.md). A message needs a `ruby-thread` around it, and
  throws `NG0201` without one.
- Answer text that streams: put [streaming-text](streaming-text.md) inside the message.
- A notice about the app, not the conversation: [banner](banner.md) or [inline-alert](inline-alert.md).
- `ruby-message-buttons` is the shared button list the actions use. Use `ruby-message-actions` instead.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyMessageImports } from '@reazndev/ruby-ui/message';
import { RubyStreamingText } from '@reazndev/ruby-ui/streaming-text';
import { RubyThread } from '@reazndev/ruby-ui/thread';
// imports: [RubyThread, RubyMessageImports, RubyStreamingText]

protected readonly busy = signal(false);
protected readonly answer = signal('This release adds a time field and a file upload.');
protected readonly rating = signal<'up' | 'down' | null>(null);
```

```html
<ruby-thread>
  <ruby-message from="user">Summarize the release notes.</ruby-message>

  <ruby-message [streaming]="busy()">
    <ruby-streaming-text [text]="answer()" [streaming]="busy()" />
    <ruby-message-actions [text]="answer()" [(rating)]="rating" (retry)="busy.set(true)" />
  </ruby-message>
</ruby-thread>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-message` (RubyMessage) | `from: 'user' \| 'assistant' = 'assistant'`<br>`streaming: boolean = false` |
| `ruby-message-actions` (RubyMessageActions) | `look: 'tray' \| 'quiet' = 'tray'`<br>`actions: readonly RubyMessageAction[] = ['copy', 'retry', 'rate']`<br>`text: string = ''`<br>`[(rating)]: 'up' \| 'down' \| null = null`<br>`(retry): void`<br>`(edit): void` |
| `ruby-message-buttons` (RubyMessageButtons) | – |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `from` | `assistant` (default), `user` | User: a [−1](../terms.md#layers) bubble on the right, actions beside it on hover screens. Assistant: full width on the ground |
| `look` (actions) | `tray` (default), `quiet` | Both use [Toolbar](toolbar.md). The tray adds a recessed background and a sliding tooltip. The quiet row keeps only the buttons. |
| `actions` (actions) | any of `copy`, `retry`, `rate`, `edit` | Defaults to `copy`, `retry`, `rate`. A user message usually gets `copy`, `edit` |

Two slots sit outside the body, in quiet 12px text. Both stay visible, unlike the actions.

- `[rubyMessageHeader]` goes above the body: an author name, a time, an avatar.
- `[rubyMessageFooter]` goes below it: a delivery status, a Retry button for a message that failed to send.

The message has no author or status inputs. Your data decides what goes in the slots.

## Patterns

The examples below show messages only. Put each inside a `ruby-thread`.

Keep each rating with its own reply.

```html
@for (reply of replies(); track reply.id) {
  <ruby-message>
    {{ reply.text }}
    <ruby-message-actions [text]="reply.text" [rating]="reply.rating"
      (ratingChange)="rate(reply.id, $event)" />
  </ruby-message>
}
```

```html
<!-- Answer with a two-way rating -->
<ruby-message>
  <ruby-streaming-text [text]="answer()" />
  <ruby-message-actions [text]="answer()" [(rating)]="rating" (retry)="regenerate()" />
</ruby-message>
```

```html
<!-- Group chat: who wrote it, above the answer -->
<ruby-message>
  <span rubyMessageHeader>{{ m.author }} · {{ m.time }}</span>
  {{ m.text }}
  <ruby-message-actions [text]="m.text" (retry)="regenerate(m.id)" />
</ruby-message>
```

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { rubyRefreshCw } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports]

// In the component
protected readonly rubyRefreshCw = rubyRefreshCw;
```

```html
<!-- Delivery status under a user message; Retry shows only when the send failed -->
<ruby-message from="user">
  {{ m.text }}
  @if (m.status === 'failed') {
    <span rubyMessageFooter role="status">
      Not sent
      <button rubyButton variant="ghost" size="sm" [icon]="rubyRefreshCw" (click)="resend(m.id)">Retry</button>
    </span>
  } @else if (m.status === 'sending') {
    <span rubyMessageFooter>Sending</span>
  }
</ruby-message>
```

```html
<!-- User message: edit puts the prompt back in the composer -->
<ruby-message from="user">
  {{ prompt() }}
  <ruby-message-actions look="quiet" [actions]="['copy', 'edit']" [text]="prompt()" (edit)="composer.focus()" />
</ruby-message>
```

## Design advice

- Put the actions inside the message, so they show and hide with it.
- Use the `tray` look for answers. Use `quiet` for user messages or dense views.
- Pass the full answer to `text`; Copy copies exactly that value.
- Keep `rating` in your own message data so it survives a re-render.
- Keep the header and footer to one short line. A status that needs a sentence belongs in a [toast](toast-card.md) or an [inline alert](inline-alert.md).
- Do not turn answers into bubbles. Only the user's message sits in one.

## Accessibility and motion

- Each action is a labelled button: Copy, Retry, Edit, Good answer, Bad answer. The rating buttons are toggles with a pressed state; choosing one thumb clears the other.
- The actions show on hover or keyboard focus within the message, and always show on touch screens.
- In the `tray` look a tooltip opens above the actions, or below when the thread has no room above.
- While `streaming` is on, the message is `aria-busy` and its actions are hidden (not focusable) until the answer ends.
- Motion: a message added after the thread opens rises in; a user's bubble grows from its bottom-right corner, near the composer. Messages already there when the thread opens do not animate, and neither do older messages put before them. The actions fade in on hover; Copy shows a check after it copies. At [Instant](../terms.md#speed-and-instant), messages appear at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-message-radius` | Corner radius of the user bubble; the [G2](../terms.md#g2-corners) shape follows it | `--r-card` (20px) |
| `--ruby-message-padding` | Padding inside the user bubble | `9px 15px 10px` |
| `--ruby-message-font-size` | Text size of the user bubble | 14.5px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Set `streaming` on `ruby-message`, not only on the text: the message's streaming state is what hides its actions.
- `ruby-message-actions` must be a direct child of `ruby-message`; the hover reveal and the user-message layout select it that way. The same goes for `[rubyMessageHeader]` and `[rubyMessageFooter]`.
- A Retry in `ruby-message-actions` hides until hover. For a message that failed to send, put Retry in the footer so it is always visible.
- In the `tray` look on a user message, the actions sit beside the bubble on hover screens and below it on touch screens.
