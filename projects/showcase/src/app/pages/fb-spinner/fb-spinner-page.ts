import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuSpinner, RuSpinnerVariant } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-spinner-page',
  imports: [SC_KIT, RuSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Spinner" lede="A small loading mark for buttons, fields and toasts. Still dots at Instant.">
      <sc-versions>
        @for (v of versions; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="sizes">
              <ru-spinner [variant]="v.variant" [size]="16" />
              <ru-spinner [variant]="v.variant" [size]="24" />
              <ru-spinner [variant]="v.variant" [size]="36" class="accent" />
            </div>
            <span class="chip"><ru-spinner [variant]="v.variant" [size]="14" />Saving</span>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .sizes { display: flex; align-items: center; justify-content: center; gap: 28px; width: 100%; color: var(--fg-2); }
    .accent { color: var(--accent-fg); }
    .chip {
      display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 14px 0 10px;
      border-radius: var(--r); background: var(--hover-fill); color: var(--fg-2); font-size: 13px;
    }
  `,
})
export class FbSpinnerPage {
  protected readonly versions: { name: string; label: string; variant: RuSpinnerVariant }[] = [
    { name: 'A', label: 'Running arc', variant: 'arc' },
    { name: 'B', label: 'Dot orbit', variant: 'orbit' },
    { name: 'C', label: 'Dot matrix', variant: 'matrix' },
  ];
}
