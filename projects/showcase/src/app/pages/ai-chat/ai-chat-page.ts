import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AI_IMPORTS } from '@showcase/pages/ai-shared/ai';
import { ScDemoChat } from '@showcase/pages/ai-shared/demo-chat';

@Component({
  selector: 'sc-ai-chat-page',
  imports: [AI_IMPORTS, ScDemoChat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Chat"
      lede="Try a conversation with a simulated response and tool calls."
    >
      <sc-section>
        <sc-demo-chat
          class="chat"
          steps
          suggestions
          autoplay="And for the composer?"
        />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .chat {
      width: 100%;
      height: min(720px, calc(100dvh - 180px));
      min-height: 480px;
      max-width: 760px;
    }
  `,
})
export class AiChatPage {}
