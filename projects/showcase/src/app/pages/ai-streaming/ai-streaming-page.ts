import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuRevealVariant, RuStreamingText, ruRotateCcw } from '@ruby/ui';
import { AI_IMPORTS, DEMO_ANSWER, FakeStream, fakeStream, streamsOfPage } from '../ai-shared/ai';

interface Lane {
  readonly reveal: RuRevealVariant;
  readonly text: ReturnType<typeof signal<string>>;
  readonly streaming: ReturnType<typeof signal<boolean>>;
}

@Component({
  selector: 'sc-ai-streaming-page',
  imports: [AI_IMPORTS, RuStreamingText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Streaming text" lede="New words reveal one by one; words on screen never move or re-render.">
      <div class="ai-controls">
        <button ruButton variant="primary" [icon]="replay" (click)="play()">Replay</button>
      </div>
      <sc-versions>
        @for (lane of lanes; track lane.reveal) {
          <sc-version [name]="names[$index]" [label]="labels[$index]">
            <div class="lane">
              <ru-streaming-text [text]="lane.text()" [streaming]="lane.streaming()" [reveal]="lane.reveal" />
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .lane { width: 100%; min-height: 360px; align-self: flex-start; }
  `,
})
export class AiStreamingPage {
  protected readonly replay = ruRotateCcw;
  protected readonly names = ['A', 'B', 'C'];
  protected readonly labels = ['Word fade', 'Soft blur', 'Drying ink'];
  protected readonly lanes: Lane[] = (['fade', 'blur', 'ink'] as const).map((reveal) => ({
    reveal,
    text: signal(''),
    streaming: signal(false),
  }));
  private readonly track = streamsOfPage();
  private live: FakeStream[] = [];

  constructor() {
    this.play();
  }

  protected play(): void {
    this.live.forEach((s) => s.stop());
    this.live = this.lanes.map((lane) => {
      lane.text.set('');
      lane.streaming.set(true);
      const s = this.track(fakeStream(DEMO_ANSWER, (t) => lane.text.set(t)));
      s.done.then(() => lane.streaming.set(false));
      return s;
    });
  }
}
