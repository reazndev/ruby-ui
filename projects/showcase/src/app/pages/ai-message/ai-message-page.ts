import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  type RubyMessageActionsLook,
  type RubyMessageFrom,
  RubyMessageImports,
  RubyThread,
} from '@reazndev/ruby-ui/ai';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { AI_IMPORTS, DEMO_ANSWER } from '@showcase/pages/ai-shared/ai';
import { DEMO_HISTORY } from '@showcase/pages/ai-shared/chat-demo';
import { ScDemoChat } from '@showcase/pages/ai-shared/demo-chat';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const LONG = [
  ...DEMO_HISTORY,
  { from: 'user' as const, text: 'And for the composer?' },
  { from: 'assistant' as const, text: DEMO_ANSWER },
];

@Component({
  selector: 'sc-ai-message-page',
  imports: [AI_IMPORTS, ScDemoChat, RubyMessageImports, RubyThread, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Message and thread"
      lede="User bubbles sit in a card, answers sit on the ground. Actions show on hover or focus."
    >
      <sc-versions>
        <sc-version
          name="tray"
          label="Tip tray (default)"
          ><sc-demo-chat
            class="demo"
            actions="tray"
        /></sc-version>
        <sc-version
          name="quiet"
          label="Quiet row"
          ><sc-demo-chat
            class="demo"
            actions="quiet"
        /></sc-version>
      </sc-versions>

      <sc-section title="Jump to latest">
        <ng-container *rubyLazy>
          <sc-demo-chat
            class="demo fill"
            [history]="long"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ from: from(), streaming: streaming(), look: look(), rating: rating() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >From
            <ruby-select
              [options]="fromOptions"
              [value]="from()"
              (valueChange)="from.set($event ?? 'assistant')"
              aria-label="From"
          /></label>
          <label class="ctrl"
            >Actions
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'tray')"
              aria-label="Actions look"
          /></label>
          <ruby-switch [(checked)]="streaming">Streaming</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-thread class="solo">
            <ruby-message
              [from]="from()"
              [streaming]="streaming()"
            >
              Summarize the release notes.
              <ruby-message-actions
                [look]="look()"
                text="Summarize the release notes."
                [(rating)]="rating"
              />
            </ruby-message>
          </ruby-thread>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      height: 360px;
    }
    .fill {
      width: 100%;
    }
    .solo {
      width: 100%;
      height: 200px;
    }
  `,
})
export class AiMessagePage {
  protected readonly long = LONG;
  protected readonly fromOptions = pickOptions<RubyMessageFrom>(['assistant', 'user']);
  protected readonly lookOptions = pickOptions<RubyMessageActionsLook>(['tray', 'quiet']);
  protected readonly from = signal<RubyMessageFrom>('assistant');
  protected readonly look = signal<RubyMessageActionsLook>('tray');
  protected readonly streaming = signal(false);
  /** Driven by the thumbs; bound so the code follows the rating. */
  protected readonly rating = signal<'up' | 'down' | null>(null);
}
