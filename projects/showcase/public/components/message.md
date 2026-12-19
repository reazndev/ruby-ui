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

## Example structure

```text
ruby-thread
  ruby-message
    ruby-reasoning
      ruby-streaming-text
    div
      ruby-tool-call
        span rubyToolMeta
    ruby-streaming-text
    ruby-message-actions
  div rubyThreadFooter
    ruby-suggestions
      button rubySuggestion
        ruby-icon
      button rubySuggestion
        ruby-icon
      button rubySuggestion
        ruby-icon
    ruby-prompt-composer
      ruby-attachment
      button rubyIconButton
      ruby-model-picker
```

One chat turn: a recessed bubble for the user, a full-width answer on the ground for the assistant, and an action row that appears on hover or focus.

## Use it when / not when

- Use it for each turn inside a [thread](thread.md).
- Answer text that streams: put [streaming-text](streaming-text.md) inside the message.
- A notice about the app, not the conversation: [banner](banner.md) or [inline-alert](inline-alert.md).
- `ruby-message-buttons` is the shared button list the actions use. Use `ruby-message-actions` instead.

## Quick start

```ts
import { RubyMessageImports, RubyStreamingText } from '@reazndev/ruby-ui/ai';
// imports: [RubyMessageImports, RubyStreamingText]
```

```html
<ruby-message from="user">Summarize the release notes.</ruby-message>

<ruby-message [streaming]="busy()">
  <ruby-streaming-text [text]="answer()" [streaming]="busy()" />
  <ruby-message-actions [text]="answer()" [(rating)]="rating" (retry)="ask()" />
</ruby-message>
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
| `from` | `assistant` (default), `user` | User: a −1 bubble on the right, actions beside it on hover screens. Assistant: full width on the ground |
| `look` (actions) | `tray` (default), `quiet` | Both use [Toolbar](toolbar.md). The tray adds a recessed background and a sliding tooltip. The quiet row keeps only the buttons. |
| `actions` (actions) | any of `copy`, `retry`, `rate`, `edit` | Defaults to `copy`, `retry`, `rate`. A user message usually gets `copy`, `edit` |

## Patterns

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
- Do not turn answers into bubbles. Only the user's message sits in one.

## Accessibility and motion

- Each action is a labelled button: Copy, Retry, Edit, Good answer, Bad answer. The rating buttons are toggles with a pressed state; choosing one thumb clears the other.
- The actions show on hover or keyboard focus within the message, and always show on touch screens.
- While `streaming` is on, the message is `aria-busy` and its actions are hidden (not focusable) until the answer ends.
- Motion: a message added after the thread opens rises in; a user's bubble grows from its bottom-right corner, near the composer. Messages already there when the thread opens do not animate. The actions fade in on hover; Copy shows a check after it copies. At Instant, messages appear at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-message-radius` | Corner radius of the user bubble; the G2 shape follows it | `--r-card` (20px) |
| `--ruby-message-padding` | Padding inside the user bubble | `9px 15px 10px` |
| `--ruby-message-font-size` | Text size of the user bubble | 14.5px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Set `streaming` on `ruby-message`, not only on the text: the message's streaming state is what hides its actions.
- `ruby-message-actions` must be a direct child of `ruby-message`; the hover reveal and the user-message layout select it that way.
- In the `tray` look on a user message, the actions sit beside the bubble on hover screens and below it on touch screens.

## Complete example

```ts
import {
  Component,
  afterNextRender,
  booleanAttribute,
  DestroyRef,
  inject,
  input,
  signal,
  computed,
  Injectable,
  type OnDestroy,
} from '@angular/core';
import {
  RubyMessageImports,
  RubyPromptComposerImports,
  RubySuggestionsImports,
  RubyModelPicker,
  RubyReasoning,
  RubyToolCall,
  RubyStreamingText,
  RubyThread,
  type RubyComposerLayout,
  type RubyMessageActionsLook,
  type RubyToolStatus,
} from '@reazndev/ruby-ui/ai';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyIcon, rubyCode, rubyLayers, rubyPaperclip } from '@reazndev/ruby-ui/icons';
import { type RubyPickOption } from '@reazndev/ruby-ui/pickers';

const DEMO_SHORT = `Sent. The answer streams in **word by word**, and send turns into stop until it ends.`;

interface DemoTool {
  readonly label: string;
  readonly meta: string;
  readonly status: RubyToolStatus;
}

interface DemoMessage {
  readonly id: number;
  readonly from: 'user' | 'assistant';
  readonly text: string;
  readonly streaming?: boolean;
  readonly thoughts?: string;
  readonly thinking?: boolean;
  readonly tools?: readonly DemoTool[];
}

const FILES = ['brief.pdf', 'screenshot.png', 'composer.ts', 'notes.md'];

const DEMO_ANSWER = `Ground the composer on a **−1 tray** and raise the card one step, so the send button can sit in the notch.

- The text box grows with each line, up to about ten lines.
- Enter sends, \`Shift+Enter\` starts a new line.
- While an answer streams, send turns into stop.

\`\`\`html
<ruby-prompt-composer [streaming]="busy()" (send)="ask($event)" (stop)="cancel()" />
\`\`\`

That keeps one primary action on screen at all times.`;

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

const wait = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));

@Injectable()
export class ChatDemo implements OnDestroy {
  readonly messages = signal<readonly DemoMessage[]>([]);
  readonly files = signal<ReadonlyArray<{ id: number; name: string }>>([]);
  readonly busy = computed(() => this.messages().some((m) => m.streaming === true));
  private id = 0;
  private stream?: FakeStream;
  private run = 0;

  seed(history: ReadonlyArray<Omit<DemoMessage, 'id'>>): this {
    this.messages.set(history.map((m) => ({ ...m, id: this.id++ })));
    return this;
  }

  /** Attaches the named files, or a sample file when none are given. */
  attach(names: readonly string[] = [FILES[this.id % FILES.length]]): void {
    this.files.update((f) => [...f, ...names.map((name) => ({ id: this.id++, name }))]);
  }

  detach(id: number): void {
    this.files.update((f) => f.filter((x) => x.id !== id));
  }

  /** Plays a full answer to `prompt`. `steps: false` skips reasoning and tools. */
  async ask(prompt: string, { steps = true, answer = DEMO_ANSWER } = {}): Promise<void> {
    const run = ++this.run;
    const live = () => run === this.run;
    this.files.set([]);
    const id = this.id + 1;
    this.messages.update((list) => [
      ...list,
      { id: this.id++, from: 'user', text: prompt },
      {
        id: this.id++,
        from: 'assistant',
        text: '',
        streaming: true,
        ...(steps && { thoughts: '', thinking: true, tools: [] }),
      },
    ]);
    const patch = (p: Partial<DemoMessage>) =>
      this.messages.update((list) => list.map((m) => (m.id === id ? { ...m, ...p } : m)));

    if (steps) {
      this.stream = fakeStream(DEMO_THOUGHTS, (t) => patch({ thoughts: t }), 1.3);
      await this.stream.done;
      if (!live()) {
        return;
      }
      patch({ thinking: false });
      for (const [label, meta, ms] of [
        ['Read design.md', '0.9s', 900],
        ['Searched components', '4 results', 1200],
      ] as const) {
        const tools = this.messages().find((m) => m.id === id)?.tools ?? [];
        patch({ tools: [...tools, { label, meta: '', status: 'running' }] });
        await wait(ms);
        if (!live()) {
          return;
        }
        patch({ tools: tools.concat({ label, meta, status: 'done' }) });
      }
    }
    this.stream = fakeStream(answer, (t) => patch({ text: t }));
    await this.stream.done;
    if (live()) {
      patch({ streaming: false });
    }
  }

  /** Stops whatever is streaming and keeps what arrived. */
  stop(): void {
    this.run++;
    this.stream?.stop();
    this.messages.update((list) =>
      list.map((m) =>
        m.streaming === true
          ? {
              ...m,
              streaming: false,
              thinking: false,
              tools: m.tools?.map((t) =>
                t.status === 'running' ? { ...t, status: 'error' as const } : t,
              ),
            }
          : m,
      ),
    );
  }

  ngOnDestroy(): void {
    this.stop();
  }

  /** Asks the question before `id` again, replacing the answer. */
  retry(id: number): void {
    const list = this.messages();
    const at = list.findIndex((m) => m.id === id);
    if (at <= 0) {
      return;
    }
    const prompt = list[at - 1].text;
    if (prompt === '') {
      return;
    }
    this.stop();
    this.messages.set(list.slice(0, at - 1));
    this.ask(prompt).catch(reportError);
  }
}

const DEMO_HISTORY: ReadonlyArray<Omit<DemoMessage, 'id'>> = [
  { from: 'user', text: 'What makes a control feel tactile?' },
  {
    from: 'assistant',
    text: `Three things carry most of it:

1. **Depth.** A gradient cap with a top highlight, and a soft drop shadow.
2. **Response.** Hover pushes the control back a little; press pushes it further.
3. **Motion.** One speed setting controls every transition.

Keep borders for when spacing and type can't do the job.`,
  },
];

export const MODELS: RubyPickOption[] = [
  { value: 'swift', label: 'Swift', hint: 'Fast' },
  { value: 'deep', label: 'Deep', hint: 'Balanced' },
  { value: 'max', label: 'Max', hint: 'Best' },
];

export const EFFORTS: RubyPickOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'max', label: 'Max' },
];

@Component({
  selector: 'sc-demo-chat',
  imports: [
    RubyMessageImports,
    RubyPromptComposerImports,
    RubySuggestionsImports,
    RubyButtonImports,
    RubyModelPicker,
    RubyReasoning,
    RubyToolCall,
    RubyStreamingText,
    RubyThread,
    RubyIcon,
  ],
  providers: [ChatDemo],
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      min-width: 0;
    }
    ruby-thread {
      flex: 1;
      min-height: 0;
    }
    .tools {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .foot {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
  `,
  templateUrl: './example.html',
})
export class ScDemoChat {
  readonly look = input<RubyComposerLayout | 'auto'>('auto');
  readonly actions = input<RubyMessageActionsLook>('tray');
  readonly suggestions = input(false, { transform: booleanAttribute });
  readonly steps = input(false, { transform: booleanAttribute });
  readonly history = input<ReadonlyArray<Omit<DemoMessage, 'id'>>>(DEMO_HISTORY);
  readonly autoplay = input<string | null>(null);
  protected readonly chat = inject(ChatDemo);
  protected readonly models = MODELS;
  protected readonly model = signal('deep');
  protected readonly efforts = EFFORTS;
  protected readonly effort = signal('high');
  protected readonly icons = { clip: rubyPaperclip, layers: rubyLayers, code: rubyCode };
  constructor() {
    let timer: ReturnType<typeof setTimeout>;
    afterNextRender(() => {
      this.chat.seed(this.history());
      const prompt = this.autoplay();
      if (prompt !== null && prompt !== '') {
        timer = setTimeout(() => this.send(prompt), 700);
      }
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }
  protected names(files: File[]): string[] {
    return files.map((f) => (f.name === '' ? 'pasted.png' : f.name));
  }
  protected send(prompt: string): void {
    this.chat
      .ask(prompt, { steps: this.steps(), answer: this.steps() ? undefined : DEMO_SHORT })
      .catch(reportError);
  }
}

@Component({
  selector: 'app-example',
  imports: [ScDemoChat],
  template:
    '<sc-demo-chat\n    class="demo"\n    actions="tray"\n/>\n<sc-demo-chat\n    class="demo"\n    actions="quiet"\n/>',
})
export class Example {}
```

```html
<ruby-thread>
  @for (m of chat.messages(); track m.id) {
    <ruby-message
      [from]="m.from"
      [streaming]="!!m.streaming"
    >
      @if (m.from === 'user') {
        {{ m.text }}
      } @else {
        @if (m.thoughts !== undefined) {
          <ruby-reasoning [running]="!!m.thinking">
            <ruby-streaming-text
              [text]="m.thoughts"
              [streaming]="!!m.thinking"
            />
          </ruby-reasoning>
        }
        @if (m.tools?.length) {
          <div class="tools">
            @for (t of m.tools; track t.label) {
              <ruby-tool-call [status]="t.status"
                >{{ t.label }} <span rubyToolMeta>{{ t.meta }}</span></ruby-tool-call
              >
            }
          </div>
        }
        <ruby-streaming-text
          [text]="m.text"
          [streaming]="!!m.streaming && !m.thinking"
        />
      }
      <ruby-message-actions
        [look]="actions()"
        [text]="m.text"
        [actions]="m.from === 'user' ? ['copy', 'edit'] : ['copy', 'retry', 'rate']"
        (retry)="chat.retry(m.id)"
        (edit)="composer.focus()"
      />
    </ruby-message>
  }
  <div
    rubyThreadFooter
    class="foot"
  >
    @if (suggestions() && !chat.busy() && chat.messages().length < 4) {
      <ruby-suggestions>
        <button rubySuggestion="How should the composer handle attachments?"
          ><ruby-icon [icon]="icons.clip" />Attachments</button
        >
        <button rubySuggestion="Which layer should a floating composer use?"
          ><ruby-icon [icon]="icons.layers" />Layers</button
        >
        <button rubySuggestion="Show the composer API in Angular."
          ><ruby-icon [icon]="icons.code" />API</button
        >
      </ruby-suggestions>
    }
    <ruby-prompt-composer
      #composer
      [look]="look()"
      [streaming]="chat.busy()"
      (send)="send($event)"
      (stop)="chat.stop()"
      (attach)="chat.attach(names($event))"
    >
      @for (f of chat.files(); track f.id) {
        <ruby-attachment
          [name]="f.name"
          (removed)="chat.detach(f.id)"
        />
      }
      <button
        rubyIconButton
        round
        [icon]="icons.clip"
        aria-label="Attach a file"
        (click)="chat.attach()"
      ></button>
      @if (composer.layout() === 'tray') {
        <ruby-model-picker
          [models]="models"
          [(model)]="model"
          [efforts]="efforts"
          [(effort)]="effort"
        />
      }
    </ruby-prompt-composer>
  </div>
</ruby-thread>
```
