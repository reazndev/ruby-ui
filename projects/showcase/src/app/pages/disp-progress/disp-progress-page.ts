import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyProgress, type RubyProgressVariant } from '@reazndev/ruby-ui/display';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-disp-progress-page',
  imports: [LAY_IMPORTS, RubyProgress, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Progress"
      lede="Track −1, ruby fill. No value means indeterminate."
    >
      <sc-section title="Bar">
        <div class="col">
          <ruby-progress
            [value]="45"
            aria-label="Upload"
          />
          <ruby-progress
            [value]="45"
            aria-label="Upload"
            style="--track-h: 4px"
          />
        </div>
      </sc-section>

      <sc-section title="Ring">
        <ng-container *rubyLazy>
          <ruby-progress
            variant="ring"
            [value]="45"
            [size]="72"
            showValue
            aria-label="Upload"
          />
          <ruby-progress
            variant="ring"
            [value]="45"
            [size]="28"
            aria-label="Upload"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Indeterminate">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-progress aria-label="Upload" />
          </div>
          <ruby-progress
            variant="ring"
            [size]="28"
            aria-label="Upload"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ value: value(), variant: variant(), showValue: showValue() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Value
            <ruby-select
              [options]="valueOptions"
              [value]="value()"
              (valueChange)="value.set($event ?? 45)"
              aria-label="Value"
          /></label>
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'bar')"
              aria-label="Variant"
          /></label>
          <ruby-switch [(checked)]="showValue">Show value</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-progress
              [value]="value()"
              [variant]="variant()"
              [showValue]="showValue()"
              aria-label="Upload"
            />
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .col {
        display: grid;
        gap: 18px;
        width: 320px;
        max-width: 100%;
      }
    `,
  ],
})
export class DispProgressPage {
  protected readonly value = signal(45);
  protected readonly variant = signal<RubyProgressVariant>('bar');
  protected readonly showValue = signal(false);
  protected readonly valueOptions = [0, 25, 45, 75, 100].map((value) => ({
    value,
    label: String(value),
  }));
  protected readonly variantOptions = pickOptions<RubyProgressVariant>(['bar', 'ring']);
}
