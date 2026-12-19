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

## Example structure

```text
div
  ruby-reasoning
    ruby-streaming-text
div
  ruby-reasoning
    ruby-streaming-text
div
  button rubyButton
```

The work shown before an answer: a collapsible "Thinking" block that counts its seconds, and one row per tool call that spins, then settles into a check or a cross.

## Use it when / not when

- `ruby-reasoning`: the model streams reasoning text that you want to show, collapsed by default.
- `ruby-tool-call`: each tool the model runs (a search, a file read), in the order it ran.
- Your own multi-step progress, such as a setup you control: [stepper](stepper.md).
- A whole-area loading state: [spinner](spinner.md) or [skeleton](skeleton.md).
- The answer text itself: [streaming-text](streaming-text.md).

## Quick start

```ts
import { RubyReasoning, RubyStreamingText, RubyToolCall } from '@reazndev/ruby-ui/ai';
// imports: [RubyReasoning, RubyStreamingText, RubyToolCall]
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
- Motion: the reasoning trigger brightens on hover and pushes in when pressed. When thinking ends the label slides up to "Thought for Ns". A finished tool spinner slows down over the rest of its turn and morphs into the check or cross. At Instant nothing spins: a running tool shows a still loader icon, and the rest is immediate.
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

## Complete example

```ts
import { Component, signal, DestroyRef, inject } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyReasoning, RubyStreamingText, type RubyToolStatus } from '@reazndev/ruby-ui/ai';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';

const DEMO_THOUGHTS =
  'The user wants the layout rules. Start with the layers, then the keyboard model, then a short code sample. The notch only reads if the tray shows through it, so mention the gap. Keep it brief.';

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

const wait = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));

const TOOLS = ['Read design.md', 'Searched components', 'Ran the build'];

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyReasoning, RubyStreamingText],
  templateUrl: './example.html',
})
export class Example {
  protected readonly replay = rubyRotateCcw;
  protected readonly allThoughts = DEMO_THOUGHTS;
  protected readonly thinking = signal(false);
  protected readonly thoughts = signal('');
  protected readonly statuses = signal<RubyToolStatus[]>(TOOLS.map(() => 'running'));
  private readonly track = streamsOfPage();
  private stream?: FakeStream;
  private run = 0;
  constructor() {
    this.play().catch(reportError);
  }
  protected async play(): Promise<void> {
    const run = ++this.run;
    this.stream?.stop();
    this.thoughts.set('');
    this.thinking.set(true);
    this.statuses.set(TOOLS.map(() => 'running'));
    this.stream = this.track(fakeStream(DEMO_THOUGHTS, (t) => this.thoughts.set(t), 2.2));
    for (const [i, ms] of [1400, 2600, 3800].entries()) {
      const next = i === 2 ? 'error' : 'done';
      wait(ms)
        .then(() => {
          if (run === this.run) {
            this.statuses.update((s) => s.map((x, j) => (j === i ? next : x)));
          }
        })
        .catch(reportError);
    }
    await this.stream.done;
    if (run === this.run) {
      this.thinking.set(false);
    }
  }
}
```

```html
<div class="lane">
  <ruby-reasoning
    [running]="thinking()"
    [open]="true"
  >
    <ruby-streaming-text
      [text]="thoughts()"
      [streaming]="thinking()"
    />
  </ruby-reasoning>
</div>
<div class="lane">
  <ruby-reasoning
    [running]="false"
    [seconds]="4"
  >
    <ruby-streaming-text [text]="allThoughts" />
  </ruby-reasoning>
</div>
<div
  ><button
    rubyButton
    variant="primary"
    [icon]="replay"
    (click)="play()"
    >Replay</button
  ></div
>
```
