import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuLink } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-link-page',
  imports: [SC_KIT, RuLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Link" lede="Inline and standalone text links.">
      <sc-section title="Inline">
        <p>Read the <a ruLink href="#" (click)="$event.preventDefault()">changelog</a> before you update.</p>
      </sc-section>
      <sc-section title="External">
        <a ruLink href="https://angular.dev" external>Angular docs</a>
      </sc-section>
    </sc-page>
  `,
  styles: `
    p { margin: 0; font-size: 14px; color: var(--fg-2); }
  `,
})
export class ActLinkPage {}
