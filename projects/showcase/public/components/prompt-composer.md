---
name: Prompt composer
group: AI
classes: [RubyPromptComposer, RubyAttachment]
selectors: [ruby-prompt-composer, ruby-attachment]
showcase: /prompt-composer
summary: The chat prompt box with attachments, a tools slot, voice dictation and a send button that turns into stop while streaming; reach for it as the input of any AI chat
layer: −1 tray holding a −2 card (tray look); −1 pill (pill look)
related: [thread, message, suggestions, streaming-text, model-picker]
---

# Prompt composer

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

A growing prompt box on the ng-primitives prompt composer: a text area, a row of attachments above it, a tools slot, a mic for dictation and a notched send button.

## Use it when / not when

- Use it as the input of a chat, usually as the `rubyThreadFooter` of a [thread](thread.md).
- Answers and replies are [message](message.md) and [streaming-text](streaming-text.md), not this.
- A one-line search box: [search-field](search-field.md).
- A form field with a label and help text: [form-field](form-field.md) with [field](field.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyPromptComposerImports } from '@reazndev/ruby-ui/ai';
import { rubyPaperclip } from '@reazndev/ruby-ui/icons';
// imports: [RubyPromptComposerImports, RubyButtonImports]

// In the component
protected readonly rubyPaperclip = rubyPaperclip;
```

```html
<ruby-prompt-composer #composer [streaming]="busy()" (send)="ask($event)" (stop)="cancel()">
  @for (f of files(); track f) {
    <ruby-attachment [name]="f" (removed)="drop(f)" />
  }
  <button rubyIconButton round [icon]="rubyPaperclip" aria-label="Attach a file" (click)="pick()"></button>
</ruby-prompt-composer>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-prompt-composer` as rubyPromptComposer (RubyPromptComposer) | `look: 'tray' \| 'pill' \| 'auto' = 'auto'`<br>`streaming: boolean = false`<br>`placeholder: string = 'Ask anything'`<br>`label: string = 'Prompt'`<br>`(stop): void`<br>`dictation: boolean = true`<br>`dictationLanguage: string = –`<br>`(attach): File[]`<br>`(send): string` |
| `ruby-attachment` (RubyAttachment) | `name: string = required`<br>`(removed): void` |
<!-- api:end -->

## Options

`(send)` emits the prompt as a string. Read attachments from your own file list.

| `look` | Looks like | Use it for |
|---|---|---|
| `auto` (default) | Tray at 440px and wider, pill below | Most places: the composer follows its own width |
| `tray` | A card one step deeper in a −1 tray, send button notched into its corner, tools along the bottom | Desktop, and when a model picker should sit beside the text |
| `pill` | One −1 pill with tools, text and send in a row; grows into a card as text wraps, its corners concentric with the send button | Phones and narrow side panels |

- `streaming`: send becomes stop and Enter does nothing until the answer ends.
- `placeholder` and `label`: the empty-text hint, and the accessible name of the text box.
- `dictation` (default on): a mic button that types what you say into the text, through the browser's speech recognition (ng-primitives dictation). It grows into a level meter that moves with your voice. Browsers without speech recognition (Firefox) do not show it. `dictationLanguage` sets the BCP 47 language; the page's `lang` is used when unset.
- `ruby-attachment` (`name` required): a removable file chip. Its icon comes from the file extension.

## Patterns

Additional imports for these examples

```ts
import { rubyPencil } from '@reazndev/ruby-ui/icons';
import { RubyModelPicker } from '@reazndev/ruby-ui/ai';
// imports: [RubyModelPicker]

// In the component
protected readonly rubyPencil = rubyPencil;
names = (files: File[]) => files.map(file => file.name);
```

```html
<!-- Model and effort picker beside the text: only in the tray, the pill has no room for it -->
<ruby-prompt-composer #composer [look]="look()" [streaming]="chat.busy()" (send)="send($event)" (stop)="chat.stop()" (attach)="chat.attach(names($event))">
  @for (f of chat.files(); track f.id) {
    <ruby-attachment [name]="f.name" (removed)="chat.detach(f.id)" />
  }
  <button rubyIconButton round [icon]="rubyPaperclip" aria-label="Attach a file" (click)="chat.attach()"></button>
  @if (composer.layout() === 'tray') {
    <ruby-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
  }
</ruby-prompt-composer>
```

```html
<!-- Focus the text box from outside; `composer` is the #composer ref on the same template -->
<button rubyIconButton [icon]="rubyPencil" aria-label="Edit" (click)="composer.focus()"></button>
```

## Design advice

- Put the composer at the bottom of the thread (`rubyThreadFooter`), never above the messages.
- Keep attach and pickers in the tools slot; the send button is built in, so do not add another submit button.
- Leave `look` on `auto` unless a parent is always narrow or always wide.
- Name the context in `placeholder` only when it helps ("Ask about this issue").
- Use one composer per chat. Two composers on one screen compete for focus.

## Accessibility and motion

- The microphone uses a ghost button at rest. While dictating, the level bars appear beside the icon on a quiet background.
- The text box is labelled by `label` (default "Prompt"). Set it when a page has more than one composer.
- Send is a labelled button, disabled while the text is empty. While streaming it becomes "Stop".
- Enter sends, Shift+Enter adds a line. Enter does nothing while streaming and during IME composition.
- A click on empty space in the frame focuses the text box. The caret shows where typing will start.
- Pasted and dropped files go to `(attach)`; pasted text still pastes. While files are dragged over it the card shows its focus ring.
- The mic is a toggle button ("Dictate", then "Stop dictation", with `aria-pressed`). A second press or Escape stops. Words appear in the text as they are spoken; typing during dictation wins over the transcript.
- The level meter asks for the microphone a second time through `getUserMedia` (the browser keeps one permission per site). If that is refused, dictation still works and the bars rest at their low height.
- Motion: an attachment grows in from nothing when added and shrinks away when removed; `(removed)` fires after the shrink. An attachment you drop from your list (after sending, for example) shrinks away too. The send button morphs into stop. Dictating, the mic grows into a pill with five bars in one move; their heights follow the voice every frame through CSS variables, without change detection. The layout switches tray and pill by width.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-prompt-composer-radius` | Corner radius of the card; the tray stays concentric around it | `--r-card` (20px), `--r-card` + 4px for `pill` |
| `--ruby-prompt-composer-font-size` | Size of the typed text | 15px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- The component keeps no file list. Render one `ruby-attachment` per file yourself; `(attach)` only reports pasted and dropped files, so the attach button needs its own file picker.
- Chrome's speech recognition sends audio to a server, so it needs a network connection; turn `dictation` off where audio must stay on the device.
- A model picker in the pill layout is cramped. Hide it with `@if (composer.layout() === 'tray')`, as the showcase does.
- Sending clears the text box (`submitPrompt` empties it), so keep the text from `(send)` if you need it.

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
