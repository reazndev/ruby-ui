import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, booleanAttribute, inject, input, signal } from '@angular/core';
import {
  RuAttachment,
  RuComposerLayout,
  RuIcon,
  RuIconButton,
  RuMessage,
  RuMessageActions,
  RuMessageActionsLook,
  RuModelPicker,
  RuPickOption,
  RuPromptComposer,
  RuReasoning,
  RuStreamingText,
  RuSuggestion,
  RuSuggestions,
  RuThread,
  RuToolCall,
  ruCode,
  ruLayers,
  ruPaperclip,
} from '@reazndev/ruby-ui';
import { DEMO_SHORT } from './ai';
import { ChatDemo, DEMO_HISTORY, DemoMessage } from './chat-demo';

export const MODELS: RuPickOption[] = [
  { value: 'swift', label: 'Swift', hint: 'Fast' },
  { value: 'deep', label: 'Deep', hint: 'Balanced' },
  { value: 'max', label: 'Max', hint: 'Best' },
];

export const EFFORTS: RuPickOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'max', label: 'Max' },
];

/**
 * A working chat for the AI pages: a thread on a fake model stream with every AI component in it.
 * Each page varies one look through the inputs. Give it a height.
 */
@Component({
  selector: 'sc-demo-chat',
  imports: [
    RuThread,
    RuMessage,
    RuMessageActions,
    RuStreamingText,
    RuReasoning,
    RuToolCall,
    RuPromptComposer,
    RuModelPicker,
    RuAttachment,
      RuSuggestions,
    RuSuggestion,
    RuIcon,
    RuIconButton,
  ],
  providers: [ChatDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-thread>
      @for (m of chat.messages(); track m.id) {
        <ru-message [from]="m.from" [streaming]="!!m.streaming">
          @if (m.from === 'user') {
            {{ m.text }}
          } @else {
            @if (m.thoughts !== undefined) {
              <ru-reasoning [running]="!!m.thinking">
                <ru-streaming-text [text]="m.thoughts" [streaming]="!!m.thinking" />
              </ru-reasoning>
            }
            @if (m.tools?.length) {
              <div class="tools">
                @for (t of m.tools; track t.label) {
                  <ru-tool-call [status]="t.status">{{ t.label }} <span ruToolMeta>{{ t.meta }}</span></ru-tool-call>
                }
              </div>
            }
            <ru-streaming-text [text]="m.text" [streaming]="!!m.streaming && !m.thinking" />
          }
          <ru-message-actions
            [look]="actions()"
            [text]="m.text"
            [actions]="m.from === 'user' ? ['copy', 'edit'] : ['copy', 'retry', 'rate']"
            (retry)="chat.retry(m.id)"
            (edit)="composer.focus()"
          />
        </ru-message>
      }
      <div ruThreadFooter class="foot">
        @if (suggestions() && !chat.busy() && chat.messages().length < 4) {
          <ru-suggestions>
            <button ruSuggestion="How should the composer handle attachments?"><ru-icon [icon]="icons.clip" />Attachments</button>
            <button ruSuggestion="Which layer should a floating composer use?"><ru-icon [icon]="icons.layers" />Layers</button>
            <button ruSuggestion="Show the composer API in Angular."><ru-icon [icon]="icons.code" />API</button>
          </ru-suggestions>
        }
        <ru-prompt-composer #composer [look]="look()" [streaming]="chat.busy()" (send)="send($event)" (stop)="chat.stop()" (attach)="chat.attach(names($event))">
          @for (f of chat.files(); track f.id) {
            <ru-attachment [name]="f.name" (removed)="chat.detach(f.id)" />
          }
          <button ruIconButton round [icon]="icons.clip" aria-label="Attach a file" (click)="chat.attach()"></button>
          @if (composer.layout() === 'tray') {
            <ru-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
          }
        </ru-prompt-composer>
      </div>
    </ru-thread>
  `,
  styles: `
    :host { display: flex; flex-direction: column; width: 100%; min-width: 0; }
    ru-thread { flex: 1; min-height: 0; }
    .tools { display: flex; flex-direction: column; gap: 2px; }
    .foot { display: flex; flex-direction: column; gap: 10px; }
  `,
})
export class ScDemoChat {
  readonly look = input<RuComposerLayout | 'auto'>('auto');
  readonly actions = input<RuMessageActionsLook>('tray');
  /** Show starter prompts above the composer while the chat is short. */
  readonly suggestions = input(false, { transform: booleanAttribute });
  /** Play reasoning and tool calls before each answer. */
  readonly steps = input(false, { transform: booleanAttribute });
  readonly history = input<readonly Omit<DemoMessage, 'id'>[]>(DEMO_HISTORY);
  /** A prompt asked once, shortly after the demo appears. */
  readonly autoplay = input<string | null>(null);

  protected readonly chat = inject(ChatDemo);
  protected readonly models = MODELS;
  protected readonly model = signal('deep');
  protected readonly efforts = EFFORTS;
  protected readonly effort = signal('high');
  protected readonly icons = { clip: ruPaperclip, layers: ruLayers, code: ruCode };

  constructor() {
    let timer: ReturnType<typeof setTimeout>;
    afterNextRender(() => {
      this.chat.seed(this.history());
      const prompt = this.autoplay();
      if (prompt) timer = setTimeout(() => this.send(prompt), 700);
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }

  protected names(files: File[]): string[] {
    return files.map((f) => f.name || 'pasted.png');
  }

  protected send(prompt: string): void {
    this.chat.ask(prompt, { steps: this.steps(), answer: this.steps() ? undefined : DEMO_SHORT });
  }
}
