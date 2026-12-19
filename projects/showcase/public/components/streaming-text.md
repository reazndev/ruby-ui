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

## Example structure

```text
div
  ruby-streaming-text
  div
    button rubyButton
```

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

## Complete example

```ts
import { Component, signal, DestroyRef, inject } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyStreamingText } from '@reazndev/ruby-ui/ai';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';

const DEMO_ANSWER = `Ground the composer on a **−1 tray** and raise the card one step, so the send button can sit in the notch.

- The text box grows with each line, up to about ten lines.
- Enter sends, \`Shift+Enter\` starts a new line.
- While an answer streams, send turns into stop.

\`\`\`html
<ruby-prompt-composer [streaming]="busy()" (send)="ask($event)" (stop)="cancel()" />
\`\`\`

That keeps one primary action on screen at all times.`;

interface FakeStream {
  /** Resolves when the whole text has arrived or the stream was stopped. */
  readonly done: Promise<void>;
  stop(): void;
}

function chunks(text: string): string[] {
  const tokens = text.match(/\s*[^\s]{1,5}|\s+/g) ?? [];
  const out: string[] = [];
  for (let i = 0; i < tokens.length;) {
    const n = 1 + Math.floor(Math.random() * 3);
    out.push(tokens.slice(i, i + n).join(''));
    i += n;
  }
  return out;
}

function fakeStream(text: string, onText: (soFar: string) => void, pace = 1): FakeStream {
  const parts = chunks(text);
  let soFar = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  let finish!: () => void;
  const done = new Promise<void>((resolve) => (finish = resolve));
  const next = (i: number) => {
    if (i >= parts.length) {
      finish();
      return;
    }
    soFar += parts[i];
    onText(soFar);
    const r = Math.random();
    let gap = 0;
    if (r >= 0.12) {
      gap = r > 0.95 ? 260 + Math.random() * 220 : 22 + Math.random() * 60;
    }
    timer = setTimeout(() => next(i + 1), gap * pace);
  };
  timer = setTimeout(() => next(0), 120 * pace);
  return {
    done,
    stop: () => {
      clearTimeout(timer);
      finish();
    },
  };
}

function streamsOfPage(): (s: FakeStream) => FakeStream {
  const live = new Set<FakeStream>();
  inject(DestroyRef).onDestroy(() => live.forEach((s) => s.stop()));
  return (s) => {
    live.add(s);
    s.done.then(() => live.delete(s)).catch(reportError);
    return s;
  };
}

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyStreamingText],
  templateUrl: './example.html',
})
export class Example {
  protected readonly replay = rubyRotateCcw;
  protected readonly text = signal('');
  protected readonly streaming = signal(false);
  private readonly track = streamsOfPage();
  private live?: FakeStream;
  constructor() {
    this.play();
  }
  protected play(): void {
    this.live?.stop();
    this.text.set('');
    this.streaming.set(true);
    const s = (this.live = this.track(fakeStream(DEMO_ANSWER, (t) => this.text.set(t))));
    s.done.then(() => this.live === s && this.streaming.set(false)).catch(reportError);
  }
}
```

```html
<div class="lane grows">
  <ruby-streaming-text
    [text]="text()"
    [streaming]="streaming()"
  />
  <div
    ><button
      rubyButton
      variant="primary"
      [icon]="replay"
      (click)="play()"
      >Replay</button
    ></div
  >
</div>
```
