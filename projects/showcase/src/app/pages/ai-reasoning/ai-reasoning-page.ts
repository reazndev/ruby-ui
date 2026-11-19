import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuReasoning, RuStreamingText, RuThinkingIndicator, RuToolCall, RuToolCallLook, RuToolStatus, ruRotateCcw } from '@ruby/ui';
import { AI_IMPORTS, DEMO_THOUGHTS, FakeStream, fakeStream, streamsOfPage, wait } from '../ai-shared/ai';

const TOOLS = ['Read design.md', 'Searched components', 'Ran the build'];
const METAS = ['0.9s', '4 results', '12.4s'];

@Component({
  selector: 'sc-ai-reasoning-page',
  imports: [AI_IMPORTS, RuReasoning, RuStreamingText, RuToolCall],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Reasoning and tool calls" lede="A collapsible thinking section, and one row per tool call.">
      <div class="ai-controls">
        <button ruButton variant="primary" [icon]="replay" (click)="play()">Replay</button>
      </div>
      <sc-versions>
        @for (v of indicators; track v.indicator) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="lane">
              <ru-reasoning [running]="thinking()" [indicator]="v.indicator" [open]="true">
                <ru-streaming-text [text]="thoughts()" [streaming]="thinking()" />
              </ru-reasoning>
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Tool calls">
        <sc-versions class="fill">
          @for (v of toolLooks; track v.look) {
            <sc-version [name]="v.name" [label]="v.label">
              <div class="lane tools">
                @for (t of tools; track $index) {
                  <ru-tool-call [status]="statuses()[$index]" [look]="v.look">{{ t }} <span ruToolMeta>{{ statuses()[$index] === 'running' ? '' : metas[$index] }}</span></ru-tool-call>
                }
              </div>
            </sc-version>
          }
        </sc-versions>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .lane { width: 100%; align-self: flex-start; min-height: 120px; }
    .tools { display: flex; flex-direction: column; gap: 2px; min-height: 0; }
    .fill { width: 100%; }
  `,
})
export class AiReasoningPage {
  protected readonly replay = ruRotateCcw;
  protected readonly indicators: { name: string; label: string; indicator: RuThinkingIndicator }[] = [
    { name: 'A', label: 'Text shimmer', indicator: 'shimmer' },
    { name: 'B', label: 'Dot scanner', indicator: 'dots' },
    { name: 'C', label: 'ASCII wave', indicator: 'ascii' },
  ];
  protected readonly toolLooks: { name: string; label: string; look: RuToolCallLook }[] = [
    { name: 'A', label: 'Spin to check', look: 'spinner' },
    { name: 'B', label: 'Ring to check', look: 'ring' },
    { name: 'C', label: 'Badge rail', look: 'rail' },
  ];
  protected readonly tools = TOOLS;
  protected readonly metas = METAS;
  protected readonly thinking = signal(false);
  protected readonly thoughts = signal('');
  protected readonly statuses = signal<RuToolStatus[]>(TOOLS.map(() => 'running'));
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
