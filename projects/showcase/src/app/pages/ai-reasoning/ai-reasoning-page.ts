import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyReasoning, RubyStreamingText, RubyToolCall, RubyToolStatus } from '@reazndev/ruby-ui/ai';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { AI_IMPORTS, DEMO_THOUGHTS, FakeStream, fakeStream, streamsOfPage, wait } from '../ai-shared/ai';

const TOOLS = ['Read design.md', 'Searched components', 'Ran the build'];
const METAS = ['0.9s', '4 results', '12.4s'];

@Component({
  selector: 'sc-ai-reasoning-page',
  imports: [AI_IMPORTS, RubyReasoning, RubyStreamingText, RubyToolCall],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Reasoning and tool calls" lede="A collapsible thinking section with a dot scanner, and one row per tool call.">
      <div class="ai-controls">
        <button rubyButton variant="primary" [icon]="replay" (click)="play()">Replay</button>
      </div>

      <sc-section title="Reasoning">
        <div class="lane">
          <ruby-reasoning [running]="thinking()" [open]="true">
            <ruby-streaming-text [text]="thoughts()" [streaming]="thinking()" />
          </ruby-reasoning>
        </div>
        <div class="lane">
          <ruby-reasoning [running]="false" [seconds]="4">
            <ruby-streaming-text [text]="allThoughts" />
          </ruby-reasoning>
        </div>
      </sc-section>

      <sc-section title="Tool calls">
        <div class="lane tools">
          @for (t of tools; track $index) {
            <ruby-tool-call [status]="statuses()[$index]">{{ t }} <span rubyToolMeta>{{ statuses()[$index] === 'running' ? '' : metas[$index] }}</span></ruby-tool-call>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .ai-controls { display: flex; gap: 8px; }
    .lane { width: 100%; max-width: 520px; align-self: flex-start; }
    .tools { display: flex; flex-direction: column; gap: 2px; }
  `,
})
export class AiReasoningPage {
  protected readonly replay = rubyRotateCcw;
  protected readonly tools = TOOLS;
  protected readonly metas = METAS;
  protected readonly allThoughts = DEMO_THOUGHTS;
  protected readonly thinking = signal(false);
  protected readonly thoughts = signal('');
  protected readonly statuses = signal<RubyToolStatus[]>(TOOLS.map(() => 'running'));
  private readonly track = streamsOfPage();
  private stream?: FakeStream;
  private run = 0;

  constructor() {
    this.play();
  }

  protected async play(): Promise<void> {
    const run = ++this.run;
    this.stream?.stop();
    this.thoughts.set('');
    this.thinking.set(true);
    this.statuses.set(TOOLS.map(() => 'running'));
    this.stream = this.track(fakeStream(DEMO_THOUGHTS, (t) => this.thoughts.set(t), 2.2));
    for (const [i, ms] of [1400, 2600, 3800].entries()) {
      wait(ms).then(() => run === this.run && this.statuses.update((s) => s.map((x, j) => (j === i ? (i === 2 ? 'error' : 'done') : x))));
    }
    await this.stream.done;
    if (run === this.run) this.thinking.set(false);
  }
}
