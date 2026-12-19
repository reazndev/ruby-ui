---
name: Model picker
group: AI
classes: [RubyModelPicker]
selectors: [ruby-model-picker]
showcase: /prompt-composer
summary: One quiet trigger that picks a chat's model and its effort level; reach for it in the prompt composer's tools
layer: ghost trigger; +1 popover holding the model list and an effort segmented control
related: [prompt-composer, listbox, segmented-control, popover]
---

# Model picker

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

A quiet text trigger, "Deep" plus a small gauge that fills one bar per effort level, opening a popover with the model list and an effort row.

On short screens the list and effort controls scroll inside the popover.

## Use it when / not when

- Use it in the tools slot of a [prompt composer](prompt-composer.md) to choose the model and how hard it thinks.
- A plain choice of one value from a list, outside a chat: [select](select.md).
- A setting that is always visible, not tucked in a popover: [segmented control](segmented-control.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyModelPicker } from '@reazndev/ruby-ui/ai';
import { RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubyModelPicker]

models: RubyPickOption[] = [
  { value: 'swift', label: 'Swift', hint: 'Fast' },
  { value: 'deep', label: 'Deep', hint: 'Balanced' },
];
efforts: RubyPickOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'high', label: 'High' },
];
model = signal('deep');
effort = signal('high');
```

```html
<ruby-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-model-picker` | `models: ReadonlyArray<RubyPickOption<M>> = required`<br>`[(model)]: M \| null = null`<br>`efforts: ReadonlyArray<RubyPickOption<E>> = []`<br>`[(effort)]: E \| null = null`<br>`label: string = 'Model'`<br>`placeholder: string = 'Model'`<br>`placement: NgpPlacement = 'top-start'` |
<!-- api:end -->

## Options

- `models` (required): the models, as `RubyPickOption`s. `hint` shows as quiet trailing text, a short tag such as "Fast".
- `efforts`: effort levels, lowest first. Leave it empty for models without an effort setting; the gauge and the effort row then do not show.
- `label` (default "Model"): accessible name of the trigger and the list. `placeholder` shows while no model is picked.
- `placement` sets where the list opens: `top`, `bottom`, `left` or `right`, plus `-start` or `-end` to align it on that side (centred without). Default `top-start`, above a composer.

## Patterns

```html
<!-- Efforts depend on the model: pass none for a model that has no effort setting -->
<ruby-model-picker [models]="models" [(model)]="model" [efforts]="model() === 'swift' ? [] : efforts" [(effort)]="effort" />
```

## Design advice

- Keep model names short; the trigger sits among tool buttons.
- Use `hint` for one or two words that tell models apart. Longer descriptions belong in your docs, not the panel.
- Three to five effort levels read well in the gauge. More than five make the bars too thin to tell apart.

## Accessibility and motion

- The trigger reads "Model: Deep, High effort".
- The popover opens with focus on the model list (arrow keys, Enter). Tab moves to the effort row, a radio group where arrow keys pick.
- Without efforts, picking a model closes the panel. With efforts it stays open so both can be set; Escape or a click outside closes it.
- The popover grows from the trigger, as every float does. A new model's name cross-fades into the trigger, and the trigger's width follows.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-model-picker-width` | Minimum width of the panel | 240px |
| `--ruby-model-picker-padding` | Padding inside the panel | 6px |
| `--ruby-model-picker-gap` | Space between the model list and the effort row | 8px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `model` and `effort` are plain values, not arrays, though the list inside is a listbox.
- The panel opens upward (`top-start`) because the composer sits at the bottom of the screen; floating-ui flips it when there is no room.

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
    '<div class="auto">\n  <sc-demo-chat\n    class="demo resizes"\n    style="width: 640px"\n  />\n</div>',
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
