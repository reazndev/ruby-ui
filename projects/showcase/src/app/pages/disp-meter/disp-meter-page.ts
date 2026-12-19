import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyMeter, type RubyMeterVariant } from '@reazndev/ruby-ui/display';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-disp-meter-page',
  imports: [LAY_IMPORTS, RubyMeter, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Meter"
      lede="A known range. The fill turns at 75% and 90%."
    >
      <sc-versions>
        <sc-version
          name="bar"
          label="Bar with ticks · default"
        >
          <div class="demo quota">
            <div class="row between"
              ><span class="m">Storage</span><span class="s">12 of 20 GB</span></div
            >
            <ruby-meter
              [value]="12"
              [max]="20"
              [warn]="15"
              [danger]="18"
              aria-label="Storage"
            />
          </div>
        </sc-version>
        <sc-version
          name="gauge"
          label="Half gauge"
        >
          <ruby-meter
            variant="gauge"
            [value]="12"
            [max]="20"
            [warn]="15"
            [danger]="18"
            [showValue]="showValue()"
            aria-label="Storage"
          />
        </sc-version>
      </sc-versions>

      <sc-section title="Warning and danger">
        <ng-container *rubyLazy>
          <ruby-meter
            class="demo"
            [value]="16"
            [max]="20"
            [warn]="15"
            [danger]="18"
            aria-label="Storage almost full"
          />
          <ruby-meter
            class="demo"
            [value]="19"
            [max]="20"
            [warn]="15"
            [danger]="18"
            aria-label="Storage full"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ variant: variant(), value: value(), min: min(), showValue: showValue() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'bar')"
              aria-label="Variant"
          /></label>
          <label class="ctrl"
            >Value
            <ruby-select
              [options]="valueOptions"
              [value]="value()"
              (valueChange)="value.set($event ?? 12)"
              aria-label="Value"
          /></label>
          <label class="ctrl"
            >Min
            <ruby-select
              [options]="minOptions"
              [value]="min()"
              (valueChange)="min.set($event ?? 0)"
              aria-label="Min"
          /></label>
          <ruby-switch [(checked)]="showValue">Show value</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-meter
            class="demo"
            [variant]="variant()"
            [value]="value()"
            [min]="min()"
            [max]="20"
            [warn]="15"
            [danger]="18"
            [showValue]="showValue()"
            aria-label="Storage"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .quota {
        display: grid;
        gap: 12px;
      }
      .between {
        justify-content: space-between;
      }
    `,
  ],
})
export class DispMeterPage {
  protected readonly variant = signal<RubyMeterVariant>('bar');
  protected readonly value = signal(12);
  protected readonly variantOptions = pickOptions<RubyMeterVariant>(['bar', 'gauge']);
  protected readonly valueOptions = [0, 6, 12, 16, 19, 20].map((value) => ({
    value,
    label: `${value}`,
  }));
  protected readonly min = signal(0);
  protected readonly minOptions = [0, 5, 10].map((value) => ({ value, label: `${value}` }));
  protected readonly showValue = signal(true);
}
