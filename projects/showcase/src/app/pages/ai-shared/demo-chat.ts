import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import {
  RubyAttachment,
  type RubyComposerLayout,
  RubyMessage,
  RubyMessageActions,
  type RubyMessageActionsLook,
  RubyModelPicker,
  RubyPromptComposer,
  RubyReasoning,
  RubyStreamingText,
  RubySuggestion,
  RubySuggestions,
  RubyThread,
  RubyToolCall,
} from '@reazndev/ruby-ui/ai';
import { rubyCode, RubyIcon, rubyLayers, rubyPaperclip } from '@reazndev/ruby-ui/icons';
import { type RubyPickOption } from '@reazndev/ruby-ui/pickers';

import { DEMO_SHORT } from './ai';
import { ChatDemo, DEMO_HISTORY, type DemoMessage } from './chat-demo';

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

/**
 * A working chat for the AI pages: a thread on a fake model stream with every AI component in it.
 * Each page varies one look through the inputs. Give it a height.
 */
@Component({
  selector: 'sc-demo-chat',
  imports: [
    RubyThread,
    RubyMessage,
    RubyMessageActions,
    RubyStreamingText,
    RubyReasoning,
    RubyToolCall,
    RubyPromptComposer,
    RubyModelPicker,
    RubyAttachment,
    RubySuggestions,
    RubySuggestion,
    RubyIcon,
    RubyIconButton,
  ],
  providers: [ChatDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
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
  `,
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
})
export class ScDemoChat {
  readonly look = input<RubyComposerLayout | 'auto'>('auto');
  readonly actions = input<RubyMessageActionsLook>('tray');
  /** Show starter prompts above the composer while the chat is short. */
  readonly suggestions = input(false, { transform: booleanAttribute });
  /** Play reasoning and tool calls before each answer. */
  readonly steps = input(false, { transform: booleanAttribute });
  readonly history = input<ReadonlyArray<Omit<DemoMessage, 'id'>>>(DEMO_HISTORY);
  /** A prompt asked once, shortly after the demo appears. */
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
