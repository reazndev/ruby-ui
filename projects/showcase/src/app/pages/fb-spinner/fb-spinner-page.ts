import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuButton, RuSpinner } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-spinner-page',
  imports: [SC_KIT, RuSpinner, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Spinner" lede="A running arc for buttons, fields and toasts. Still dots at Instant.">
      <sc-section title="Sizes">
        <div class="sizes">
          <ru-spinner [size]="16" />
          <ru-spinner [size]="24" />
          <ru-spinner [size]="36" class="accent" />
        </div>
      </sc-section>
      <sc-section title="In context">
        <span class="chip"><ru-spinner [size]="14" />Saving</span>
        <button ruButton variant="primary" loading>Deploy</button>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .sizes { display: flex; align-items: center; gap: 28px; color: var(--fg-2); }
    .accent { color: var(--accent-fg); }
    .chip {
      display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 14px 0 10px;
      border-radius: var(--r); background: var(--hover-fill); color: var(--fg-2); font-size: 13px;
    }
  `,
})
export class FbSpinnerPage {}
