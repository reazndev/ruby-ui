---
name: Streaming text
group: AI
classes: [RubyStreamingText]
selectors: [ruby-streaming-text]
showcase: /streaming-text
summary: Markdown-lite text that reveals each new word with a soft blur as a stream grows; reach for it for any answer that arrives token by token
layer: none
related: [message, thread, reasoning-and-tool-call, prompt-composer]
---

# Streaming text

Text that grows while a model answers: each new word blurs in once, words already on screen stay where they are, and paragraphs, headings, lists, bold, inline code and fenced code blocks render as they arrive.

## Use it when / not when

- Use it for model output, or any text that arrives over time.
- Static text: plain markup is simpler. Text already there when the component appears shows at once.
- Thinking shown before an answer: [reasoning-and-tool-call](reasoning-and-tool-call.md).
- The chat turn around it, with actions: [message](message.md).

## Quick start

```ts
import { RubyStreamingText } from '@reazndev/ruby-ui/ai';
// imports: [RubyStreamingText]
```

```html
<ruby-streaming-text [text]="answer()" [streaming]="busy()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-streaming-text` | `text: string = required`<br>`streaming: boolean = false` |
<!-- api:end -->

## Options

Append new text to the previous value. The renderer reuses completed blocks and reparses the unfinished part, including an open code fence.

| Input | Meaning |
|---|---|
| `text` (required) | Everything received so far. Pass the whole string on every token, not the new part |
| `streaming` | On while the stream runs: new words reveal, and empty text shows skeleton lines. Turn it off when the stream ends |

There is no look option. Code blocks inside an answer use [code-block](code-block.md) without line numbers, with a copy button once the block is closed.

## Patterns

Additional imports for these examples

```ts
import { RubyReasoning } from '@reazndev/ruby-ui/ai';
// imports: [RubyReasoning]
```

```html
<!-- Thinking first, then the answer -->
<ruby-reasoning [running]="thinking()">
  <ruby-streaming-text [text]="thoughts()" [streaming]="thinking()" />
</ruby-reasoning>
<ruby-streaming-text [text]="answer()" [streaming]="streaming() && !thinking()" />
```

```html
<!-- Stored history: no streaming, so every word shows at once -->
<ruby-streaming-text [text]="savedAnswer" />
```

## Design advice

- Feed the full text on each token. The component works out what is new.
- Do not add a typing caret. The word reveal already marks the stream's head.
- Keep answers to the markdown the parser knows: paragraphs, headings, lists, inline code, bold and fenced code. Other syntax shows as plain text.
- Turn `streaming` off as soon as the stream ends, or the skeleton and the reveal keep running.

## Accessibility and motion

- The words are plain text; the reveal changes how they appear, not what they say. Screen readers read the final text.
- The component announces "Reply ready" politely when `streaming` goes from on to off.
- While streaming with no text, skeleton lines hold the answer's place.
- Motion: each new word fades and blurs in (5px at its peak), spaced so a burst flows rather than pops. When a burst is too big to flow in, the words that wait for the queue only fade in, so dozens of blurs never run at once. Code lines fade in. At Instant, words appear at once; reduced motion starts at Instant.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-streaming-text-font-size` | Text and heading size | 15px |
| `--ruby-streaming-text-gap` | Space between paragraphs, lists and code blocks | 10px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Unknown languages render as plain text. Highlighting also turns off for blocks over 65,536 characters or lines over 4,096 characters.

- A value that does not start with the previous text is treated as a new answer: the reveal restarts from the first word.
- `streaming` with empty `text` shows skeleton lines, not an empty element.
- Text already there when the component appears shows at once, as the docs say; only words that arrive later reveal.
