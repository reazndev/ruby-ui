import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AI_IMPORTS } from '../ai-shared/ai';
import { ScDemoChat } from '../ai-shared/demo-chat';

@Component({
  selector: 'sc-ai-chat-page',
  imports: [AI_IMPORTS, ScDemoChat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Chat" lede="Thread, message, reasoning, tool calls and composer on a fake model stream.">
      <sc-demo-chat class="chat" steps suggestions="chips" jump="pill" reveal="blur" autoplay="And for the composer?" />
    </sc-page>
  `,
  styles: `
    .chat { height: min(720px, calc(100dvh - 180px)); min-height: 480px; max-width: 760px; }
  `,
})
export class AiChatPage {}
