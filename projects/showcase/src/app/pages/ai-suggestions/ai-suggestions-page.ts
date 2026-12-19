import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AI_IMPORTS } from '@showcase/pages/ai-shared/ai';
import { ScDemoChat } from '@showcase/pages/ai-shared/demo-chat';

@Component({
  selector: 'sc-ai-suggestions-page',
  imports: [AI_IMPORTS, ScDemoChat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Suggestions"
      lede="Pill chips stagger in; picking one fills the composer."
    >
      <sc-section title="Empty chat">
        <sc-demo-chat
          class="demo"
          suggestions
          [history]="[]"
        />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      height: 380px;
      max-width: 640px;
    }
  `,
})
export class AiSuggestionsPage {}
