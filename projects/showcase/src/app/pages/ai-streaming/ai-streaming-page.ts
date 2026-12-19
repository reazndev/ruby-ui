import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyStreamingText } from '@reazndev/ruby-ui/ai';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import {
  AI_IMPORTS,
  DEMO_ANSWER,
  type FakeStream,
  fakeStream,
  streamsOfPage,
} from '@showcase/pages/ai-shared/ai';

@Component({
  selector: 'sc-ai-streaming-page',
  imports: [AI_IMPORTS, RubyStreamingText, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Streaming text"
      lede="New words come in from a soft blur, one by one; words on screen never move or re-render."
    >
      <sc-section title="Streaming">
        <div class="lane grows">
          <ruby-streaming-text
            [text]="text()"
            [streaming]="streaming()"
          />
          <div
            ><button
              rubyButton
              variant="primary"
              [icon]="replay"
              (click)="play()"
              >Replay</button
            ></div
          >
        </div>
      </sc-section>

      <sc-section title="Already there">
        <ng-container *rubyLazy>
          <div class="lane">
            <ruby-streaming-text [text]="answer" />
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ running: running() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="running">Streaming</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-streaming-text
            text="New words come in from a soft blur, one by one."
            [streaming]="running()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .lane {
      display: flex;
      flex-direction: column;
      gap: 16px;
      width: 100%;
      max-width: 640px;
    }
    .grows {
      min-height: 360px;
      justify-content: space-between;
    }
  `,
})
export class AiStreamingPage {
  protected readonly replay = rubyRotateCcw;
  protected readonly answer = DEMO_ANSWER;
  protected readonly text = signal('');
  protected readonly streaming = signal(false);
  protected readonly running = signal(false);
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
    s.done.then(() => this.live === s && this.streaming.set(false)).catch(reportError);
  }
}
