import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AI_IMPORTS } from '../ai-shared/ai';
import { ScDemoChat } from '../ai-shared/demo-chat';

@Component({
  selector: 'sc-ai-suggestions-page',
  imports: [AI_IMPORTS, ScDemoChat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Suggestions" lede="Starter prompts stagger in; picking one fills the composer.">
      <sc-versions>
        <sc-version name="A" label="Pill chips"><sc-demo-chat class="demo" look="pill" suggestions="chips" [history]="[]" /></sc-version>
        <sc-version name="B" label="Small cards"><sc-demo-chat class="demo" look="pill" suggestions="cards" [history]="[]" /></sc-version>
        <sc-version name="C" label="Quiet list"><sc-demo-chat class="demo" look="pill" suggestions="list" [history]="[]" /></sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .demo { height: 380px; }
  `,
})
export class AiSuggestionsPage {}
