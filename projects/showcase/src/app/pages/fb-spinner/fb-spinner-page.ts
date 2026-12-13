import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySlider } from '@reazndev/ruby-ui/choice';
import { RubySpinner } from '@reazndev/ruby-ui/feedback';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-fb-spinner-page',
  imports: [SC_KIT, RubySpinner, RubyButton, RubySlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Spinner" lede="A running arc for buttons, fields and toasts. Still dots at Instant.">
      <sc-section title="Sizes">
        <div class="sizes">
          <ruby-spinner [size]="16" />
          <ruby-spinner [size]="24" />
          <ruby-spinner [size]="36" class="accent" />
        </div>
      </sc-section>

      <sc-section title="Live size">
        <div class="live">
          <div class="preview"><ruby-spinner [size]="size()" class="accent" /></div>
          <ruby-slider class="slider" [min]="12" [max]="48" [step]="2" [(value)]="size" label="Spinner size" />
          <span class="px">{{ size() }} px</span>
        </div>
      </sc-section>

      <sc-section title="In context">
        <span class="chip"><ruby-spinner [size]="14" />Saving</span>
        <button rubyButton variant="primary" loading>Deploy</button>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .sizes { display: flex; align-items: center; gap: 28px; color: var(--fg-2); }
    .accent { color: var(--accent-fg); }
    .live { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; width: 100%; }
    .preview { width: 56px; height: 56px; display: grid; place-items: center; }
    .slider { width: min(220px, 100%); }
    .px { font-size: 13px; color: var(--fg-3); font-variant-numeric: tabular-nums; }
    .chip {
      display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 14px 0 10px;
      border-radius: var(--r); background: var(--hover-fill); color: var(--fg-2); font-size: 13px;
    }
  `,
})
export class FbSpinnerPage {
  protected readonly size = signal(24);
}
