---
name: Reasoning and tool call
group: AI
classes: [RubyReasoning, RubyToolCall]
selectors: [ruby-reasoning, ruby-tool-call]
showcase: /reasoning
summary: A collapsible "Thinking" block and one status row per tool call, shown above an answer while the model works; reach for them to show what the answer is doing
layer: none
related: [streaming-text, message, thread, stepper]
---

# Reasoning and tool call

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

The work shown before an answer: a collapsible "Thinking" block that counts its seconds, and one row per tool call that spins, then settles into a check or a cross.

## Use it when / not when

- `ruby-reasoning`: the model streams reasoning text that you want to show, collapsed by default.
- `ruby-tool-call`: each tool the model runs (a search, a file read), in the order it ran.
- Your own multi-step progress, such as a setup you control: [stepper](stepper.md).
- A whole-area loading state: [spinner](spinner.md) or [skeleton](skeleton.md).
- The answer text itself: [streaming-text](streaming-text.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyReasoning } from '@reazndev/ruby-ui/reasoning';
import { RubyStreamingText } from '@reazndev/ruby-ui/streaming-text';
import { RubyToolCall } from '@reazndev/ruby-ui/tool-call';
// imports: [RubyReasoning, RubyStreamingText, RubyToolCall]
protected readonly thinking = signal(true);
protected readonly thoughts = signal('Reading the release notes.');
protected readonly searchStatus = signal<'running' | 'done' | 'error'>('done');
```

```html
<ruby-reasoning [running]="thinking()">
  <ruby-streaming-text [text]="thoughts()" [streaming]="thinking()" />
</ruby-reasoning>

<ruby-tool-call [status]="searchStatus()">Searched the docs <span rubyToolMeta>3 results</span></ruby-tool-call>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-reasoning` (RubyReasoning) | `running: boolean = false`<br>`seconds: number = –`<br>`[(open)]: boolean = false` |
| `ruby-tool-call` (RubyToolCall) | `status: 'running' \| 'done' \| 'error' = 'running'` |
<!-- api:end -->

## Options

`ruby-reasoning`:

| Input | Meaning |
|---|---|
| `running` | On while thinking: a shimmering "Thinking". Off: "Thought for Ns" |
| `seconds` | The duration to show. Without it, the time is measured from `running` turning on to turning off |
| `[(open)]` | Expanded or collapsed. Starts collapsed |

`ruby-tool-call`:

| `status` | Looks like | Use it for |
|---|---|---|
| `running` (default) | Spinning arc, shimmering label | The call is in flight |
| `done` | Check, label turns solid | The call succeeded |
| `error` | Cross, red icon | The call failed (say why in `rubyToolMeta`) |

## Patterns

For a saved answer, store elapsed seconds with the text. Pass the duration to the
finished reasoning block when you reopen the conversation.

```ts
readonly message = { seconds: 4, notes: 'Checked the build and unit tests.' };
```

```html
<ruby-reasoning [running]="false" [seconds]="message.seconds">
  {{ message.notes }}
</ruby-reasoning>
```

```html
<!-- Open while thinking, the user can close it; the label keeps the time -->
<ruby-reasoning [running]="thinking()" [(open)]="showThoughts">
  <ruby-streaming-text [text]="thoughts()" [streaming]="thinking()" />
</ruby-reasoning>
```

```html
<!-- One row per tool call; the meta slot fills in when the call ends -->
@for (t of tools(); track t.id) {
  <ruby-tool-call [status]="t.status">
    {{ t.label }}
    <span rubyToolMeta>{{ t.status === 'running' ? '' : t.result }}</span>
  </ruby-tool-call>
}
```

## Design advice

- Place reasoning and tool rows above the answer text, inside the same message, in the order they happened.
- Turn `running` off when thinking ends, not when the whole answer ends.
- Write labels as short verbs with their object: "Searched the docs", "Read issue 42".
- Keep `rubyToolMeta` to a count or a short result, not a sentence.
- Leave reasoning collapsed by default; open it only when the user asks.

## Accessibility and motion

- Each tool row has `role="status"`. When it goes from running to done or error, the component announces "Done: label" or "Failed: label" politely.
- The reasoning trigger is a real button: Enter and Space toggle it, with the focus ring.
- Motion: the reasoning trigger brightens on hover and pushes in when pressed. When thinking ends the label slides up to "Thought for Ns". A finished tool spinner slows down over the rest of its turn and morphs into the check or cross. At [Instant](../terms.md#speed-and-instant) nothing spins: a running tool shows a still loader icon, and the rest is immediate.
- A tool label too long for its row fades out at the edge.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-reasoning-and-tool-call-height` | Height of the reasoning trigger and minimum height of a tool call | 28px |
| `--ruby-reasoning-and-tool-call-radius` | Corner radius of the reasoning trigger | `--r` (pill) |
| `--ruby-reasoning-and-tool-call-gap` | Space between icon and label | 8px (reasoning), 10px (tool call) |
| `--ruby-reasoning-and-tool-call-font-size` | Text size of the trigger, the reasoning text and the tool call | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Reasoning is collapsed on first render. Pass `[(open)]` if the app controls it.
- Without `seconds`, the timer starts when `running` turns on inside this component. For saved answers, bind `[seconds]="message.seconds"`. If the duration is unknown, the heading reads “Reasoning”.
- `status="error"` only changes the icon and label. The reason belongs in `rubyToolMeta`.
