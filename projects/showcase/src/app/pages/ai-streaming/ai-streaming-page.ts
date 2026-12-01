import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuStreamingText, ruRotateCcw } from '@reazndev/ruby-ui';
import { AI_IMPORTS, DEMO_ANSWER, FakeStream, fakeStream, streamsOfPage } from '../ai-shared/ai';

@Component({
  selector: 'sc-ai-streaming-page',
  imports: [AI_IMPORTS, RuStreamingText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Streaming text" lede="New words come in from a soft blur, one by one; words on screen never move or re-render.">
      <sc-section title="Streaming">
        <div class="lane">
          <div class="ai-controls">
            <button ruButton variant="primary" [icon]="replay" (click)="play()">Replay</button>
          </div>
          <ru-streaming-text [text]="text()" [streaming]="streaming()" />
        </div>
      </sc-section>

      <sc-section title="Already there">
        <div class="lane">
          <ru-streaming-text [text]="answer" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .lane { display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 640px; min-height: 360px; }
    .ai-controls { display: flex; gap: 8px; }
  `,
})
export class AiStreamingPage {
  protected readonly replay = ruRotateCcw;
  protected readonly answer = DEMO_ANSWER;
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
    s.done.then(() => this.live === s && this.streaming.set(false));
  }
}
