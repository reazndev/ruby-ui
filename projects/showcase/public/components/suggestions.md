---
name: Suggestions
group: AI
classes: [RubySuggestions, RubySuggestion]
selectors: [ruby-suggestions, button[rubySuggestion]]
showcase: /suggestions
summary: Starter prompt pills for an empty or early chat, placed above the composer; reach for them when a new chat needs a first step
layer: −1 pills
related: [prompt-composer, thread, button, chip]
---

# Suggestions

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

A wrapping row of starter-prompt pills that stagger in. Picking one fills the thread's composer with the full prompt and focuses it, so the user can edit it before sending.

## Use it when / not when

- Use it in an empty or early chat, above the composer, with a few starter prompts.
- Navigation or actions on the page: [button](button.md) or [menu](menu.md).
- A choice that sets a value: [segmented-control](segmented-control.md) or [select](select.md).
- A chip showing a tag or filter: [chip](chip.md).

## Quick start

```ts
import { RubySuggestionsImports } from '@reazndev/ruby-ui/ai';
import { RubyIcon, rubyCode, rubyPaperclip } from '@reazndev/ruby-ui/icons';
// imports: [RubySuggestionsImports, RubyIcon]

protected readonly rubyCode = rubyCode;
protected readonly rubyPaperclip = rubyPaperclip;
```

```html
<ruby-suggestions aria-label="Starter prompts">
  <button rubySuggestion="How should the composer handle attachments?"><ruby-icon [icon]="rubyPaperclip" />Attachments</button>
  <button rubySuggestion="Show the composer API in Angular."><ruby-icon [icon]="rubyCode" />API</button>
</ruby-suggestions>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-suggestions` (RubySuggestions) | from primitive: step |
| `button[rubySuggestion]` (RubySuggestion) | from primitive: rubySuggestion |
<!-- api:end -->

## Options

There are no look options; the pills are always −1.

- The label is what the user sees (`<button>` content). Keep it to a word or two.
- `rubySuggestion="…"` is the full prompt that goes into the composer.
- An optional leading `<ruby-icon>` lines up with the label and takes the accent colour on hover and focus.

## Patterns

Additional imports for these examples

```ts
import { RubyThread, RubyMessageImports, RubyPromptComposerImports } from '@reazndev/ruby-ui/ai';
// imports: [RubyThread, RubyMessageImports, RubyPromptComposerImports]
```

```html
<!-- Empty chat: starters above the composer, gone once the chat has started -->
<ruby-thread>
  @for (m of messages(); track m.id) {
    <ruby-message [from]="m.from">{{ m.text }}</ruby-message>
  }
  <div rubyThreadFooter class="foot">
    @if (!messages().length) {
      <ruby-suggestions aria-label="Starter prompts">
        <button rubySuggestion="Summarize this thread in five bullets">Summarize</button>
        <button rubySuggestion="Draft a reply to the last message">Reply</button>
      </ruby-suggestions>
    }
    <ruby-prompt-composer (send)="ask($event)" />
  </div>
</ruby-thread>
```

## Design advice

- Keep the label short and the prompt complete. The user reads the label; the model gets the prompt.
- Offer two to four suggestions. A longer list reads as a menu.
- Write prompts in the words a user would type.
- Hide the group once the conversation has started.
- A pick does not send. If you want a one-click send, handle that in your own code.

## Accessibility and motion

- Each pill is a real button. Tab reaches it, and Enter or Space picks it, with a focus ring.
- `ruby-suggestions` is a group with no name by default. Give it an `aria-label` such as "Starter prompts".
- Picking a suggestion moves focus to the composer's text box, so typing continues the prompt.
- The pills appear in sequence the first time the group comes into view. At Instant they appear
  together. The icon and label scale with the pill on hover and press.
- A label too long for its pill fades out at the edge.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-suggestions-height` | Height of each suggestion | `--h-md` (34px) |
| `--ruby-suggestions-padding` | Left and right padding; 3px less on the icon side | 14px |
| `--ruby-suggestions-radius` | Corner radius; the G2 shape follows it | `--r` (pill) |
| `--ruby-suggestions-gap` | Space between suggestions | 8px |
| `--ruby-suggestions-font-size` | Label size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- A pick fills the composer of the `ruby-thread` it sits in. Put suggestions inside a thread with a composer, or they have nothing to fill.
- Do not wrap the pills in a button group. The group already spaces them 8px apart.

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
  template: '<sc-demo-chat\n  class="demo"\n  suggestions\n  [history]="[]"\n/>',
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
