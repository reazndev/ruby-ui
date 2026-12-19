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
        [values]="{
          value: value(),
          min: min(),
          max: max(),
          variant: variant(),
          size: size(),
          showValue: showValue(),
        }"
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
            >Min
            <ruby-select
              [options]="minOptions"
              [value]="min()"
              (valueChange)="min.set($event ?? 0)"
              aria-label="Min"
          /></label>
          <label class="ctrl"
            >Max
            <ruby-select
              [options]="maxOptions"
              [value]="max()"
              (valueChange)="max.set($event ?? 100)"
              aria-label="Max"
          /></label>
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'bar')"
              aria-label="Variant"
          /></label>
          @if (variant() === 'ring') {
            <label class="ctrl"
              >Size
              <ruby-select
                [options]="sizeOptions"
                [value]="size()"
                (valueChange)="size.set($event ?? 48)"
                aria-label="Size"
            /></label>
          }
          <ruby-switch [(checked)]="showValue">Show value</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-progress
              [value]="value()"
              [min]="min()"
              [max]="max()"
              [variant]="variant()"
              [size]="size()"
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
  protected readonly min = signal(0);
  protected readonly max = signal(100);
  protected readonly variant = signal<RubyProgressVariant>('bar');
  protected readonly size = signal(48);
  protected readonly showValue = signal(false);
  protected readonly valueOptions = [0, 25, 45, 75, 100].map((value) => ({
    value,
    label: String(value),
  }));
  protected readonly minOptions = [0, 20, 40].map((value) => ({ value, label: String(value) }));
  protected readonly maxOptions = [50, 100, 200].map((value) => ({ value, label: String(value) }));
  protected readonly sizeOptions = [28, 48, 72].map((value) => ({ value, label: String(value) }));
  protected readonly variantOptions = pickOptions<RubyProgressVariant>(['bar', 'ring']);
}
