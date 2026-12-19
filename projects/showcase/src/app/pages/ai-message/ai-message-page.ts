import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AI_IMPORTS, DEMO_ANSWER } from '@showcase/pages/ai-shared/ai';
import { DEMO_HISTORY } from '@showcase/pages/ai-shared/chat-demo';
import { ScDemoChat } from '@showcase/pages/ai-shared/demo-chat';

const LONG = [
  ...DEMO_HISTORY,
  { from: 'user' as const, text: 'And for the composer?' },
  { from: 'assistant' as const, text: DEMO_ANSWER },
];

@Component({
  selector: 'sc-ai-message-page',
  imports: [AI_IMPORTS, ScDemoChat],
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
    </sc-page>
  `,
  styles: `
    .demo {
      height: 360px;
    }
    .fill {
      width: 100%;
    }
  `,
})
export class AiMessagePage {
  protected readonly long = LONG;
}
