---
name: Reasoning and tool call
group: AI
classes: [RuReasoning, RuToolCall]
selectors: [ru-reasoning, ru-tool-call]
showcase: /ai-reasoning
summary: A collapsible "Thinking" block and one status row per tool call, shown above an answer while the model works; reach for them to show what the answer is doing
layer: none
related: [streaming-text, message, thread, stepper]
---

# Reasoning and tool call

The work shown before an answer: a collapsible "Thinking" block that counts its seconds, and one row per tool call that spins, then settles into a check or a cross.

## Use it when / not when

- `ru-reasoning`: the model streams reasoning text that you want to show, collapsed by default.
- `ru-tool-call`: each tool the model runs (a search, a file read), in the order it ran.
- Your own multi-step progress, such as a setup you control: [stepper](stepper.md).
- A whole-area loading state: [spinner](spinner.md) or [skeleton](skeleton.md).
- The answer text itself: [streaming-text](streaming-text.md).

## Quick start

```ts
import { RuReasoning, RuStreamingText, RuToolCall } from '@reazndev/ruby-ui';
// imports: [RuReasoning, RuStreamingText, RuToolCall]
```

```html
<ru-reasoning [running]="thinking()">
  <ru-streaming-text [text]="thoughts()" [streaming]="thinking()" />
</ru-reasoning>

<ru-tool-call [status]="searchStatus()">Searched the docs <span ruToolMeta>3 results</span></ru-tool-call>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-reasoning` (RuReasoning) | `running: boolean = false`<br>`seconds: number = –`<br>`[(open)]: boolean = false` |
| `ru-tool-call` (RuToolCall) | `status: 'running' \| 'done' \| 'error' = 'running'` |
<!-- api:end -->

## Options

`ru-reasoning`:

| Input | Meaning |
|---|---|
| `running` | On while thinking: a shimmering "Thinking". Off: "Thought for Ns" |
| `seconds` | The duration to show. Without it, the time is measured from `running` turning on to turning off |
| `[(open)]` | Expanded or collapsed. Starts collapsed |

`ru-tool-call`:

| `status` | Looks like | Use it for |
|---|---|---|
| `running` (default) | Spinning arc, shimmering label | The call is in flight |
| `done` | Check, label turns solid | The call succeeded |
| `error` | Cross, red icon | The call failed (say why in `ruToolMeta`) |

## Patterns

```html
<!-- Open while thinking, the user can close it; the label keeps the time -->
<ru-reasoning [running]="thinking()" [(open)]="showThoughts">
  <ru-streaming-text [text]="thoughts()" [streaming]="thinking()" />
</ru-reasoning>
```

```html
<!-- One row per tool call; the meta slot fills in when the call ends -->
@for (t of tools(); track t.id) {
  <ru-tool-call [status]="t.status">
    {{ t.label }}
    <span ruToolMeta>{{ t.status === 'running' ? '' : t.result }}</span>
  </ru-tool-call>
}
```

## Design advice

- Place reasoning and tool rows above the answer text, inside the same message, in the order they happened.
- Turn `running` off when thinking ends, not when the whole answer ends.
- Write labels as short verbs with their object: "Searched the docs", "Read issue 42".
- Keep `ruToolMeta` to a count or a short result, not a sentence.
- Leave reasoning collapsed by default; open it only when the user asks.

## Accessibility and motion

- Each tool row has `role="status"`. When it goes from running to done or error, the component announces "Done: label" or "Failed: label" politely.
- The reasoning trigger is a real button: Enter and Space toggle it, with the focus ring.
- Motion: the reasoning trigger brightens on hover and pushes in when pressed. When thinking ends the label slides up to "Thought for Ns". A finished tool spinner slows down over the rest of its turn and morphs into the check or cross. At Instant nothing spins: a running tool shows a still loader icon, and the rest is immediate.
- A tool label too long for its row fades out at the edge.

## Gotchas

- Reasoning is collapsed on first render. Pass `[(open)]` if the app controls it.
- Without `seconds`, the timer starts when `running` turns on inside this component. Mounted with `running` already off, it shows "Thought for 0s"; pass `seconds` in that case.
- `status="error"` only changes the icon and label. The reason belongs in `ruToolMeta`.
