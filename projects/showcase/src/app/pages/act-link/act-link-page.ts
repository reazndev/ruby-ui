import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuLink } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-link-page',
  imports: [SC_KIT, RuLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Link" lede="Inline and standalone text links.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="col" [class]="v.look">
              <p>Read the <a ruLink href="#" (click)="$event.preventDefault()">changelog</a> before you update.</p>
              <a ruLink href="https://angular.dev" external>Angular docs</a>
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .col { display: flex; flex-direction: column; align-items: center; gap: 14px; }
    p { margin: 0; font-size: 14px; color: var(--fg-2); text-align: center; }
  `,
})
export class ActLinkPage {
  protected readonly versions = [
    { name: 'A', label: 'Drawn underline', look: '' },
    { name: 'B', label: 'Faint underline', look: 'ru-link-fade' },
    { name: 'C', label: 'Ruby nudge', look: 'ru-link-nudge' },
  ];
}
