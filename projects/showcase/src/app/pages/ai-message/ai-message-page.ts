import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AI_IMPORTS, DEMO_ANSWER } from '../ai-shared/ai';
import { DEMO_HISTORY } from '../ai-shared/chat-demo';
import { ScDemoChat } from '../ai-shared/demo-chat';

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
    <sc-page title="Message and thread" lede="User bubbles are raised, answers sit on the ground. Actions show on hover or focus.">
      <sc-versions>
        <sc-version name="A" label="Tip tray"><sc-demo-chat class="demo" actions="tray" /></sc-version>
        <sc-version name="B" label="Quiet row"><sc-demo-chat class="demo" actions="quiet" /></sc-version>
        <sc-version name="C" label="Floating bar"><sc-demo-chat class="demo" actions="float" /></sc-version>
      </sc-versions>

      <sc-section title="Jump to latest">
        <sc-versions class="fill">
          <sc-version name="A" label="Round arrow"><sc-demo-chat class="demo" jump="round" [history]="long" /></sc-version>
          <sc-version name="B" label="Latest pill"><sc-demo-chat class="demo" jump="pill" [history]="long" /></sc-version>
        </sc-versions>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { height: 360px; }
    .fill { width: 100%; }
  `,
})
export class AiMessagePage {
  protected readonly long = LONG;
}
