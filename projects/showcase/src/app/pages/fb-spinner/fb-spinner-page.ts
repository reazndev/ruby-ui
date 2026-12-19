import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySpinner } from '@reazndev/ruby-ui/feedback';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-fb-spinner-page',
  imports: [SC_KIT, RubySpinner, RubyButton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Spinner"
      lede="A running arc for buttons, fields and toasts. Still dots at Instant."
    >
      <sc-section title="Sizes">
        <div class="sizes">
          <ruby-spinner [size]="16" />
          <ruby-spinner [size]="24" />
          <ruby-spinner
            [size]="36"
            class="accent"
          />
        </div>
      </sc-section>

      <sc-section title="In context">
        <ng-container *rubyLazy>
          <span class="chip"><ruby-spinner [size]="14" />Saving</span>
          <button
            rubyButton
            variant="primary"
            loading
            >Deploy</button
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ size: size() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Size
            <ruby-select
              [options]="sizeOptions"
              [value]="size()"
              (valueChange)="size.set($event ?? 16)"
              aria-label="Size"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-spinner [size]="size()" />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .sizes {
      display: flex;
      align-items: center;
      gap: 28px;
      color: var(--fg-2);
    }
    .accent {
      color: var(--accent-fg);
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 30px;
      padding: 0 14px 0 10px;
      border-radius: var(--r);
      background: var(--hover-fill);
      color: var(--fg-2);
      font-size: 13px;
    }
  `,
})
export class FbSpinnerPage {
  protected readonly size = signal(16);
  protected readonly sizeOptions = [12, 16, 24, 36, 48].map((value) => ({
    value,
    label: `${value} px`,
  }));
}
