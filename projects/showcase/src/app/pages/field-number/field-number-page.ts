import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyNumberField, type RubyNumberFieldButtons } from '@reazndev/ruby-ui/fields';
import { rubyUsers } from '@reazndev/ruby-ui/icons';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { FIELD_IMPORTS, FIELD_STYLES } from '@showcase/pages/field-shared/field';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-field-number-page',
  imports: [FIELD_IMPORTS, RubyNumberField, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Number field"
      lede="Arrow keys step, Shift steps by ten. Digits roll."
    >
      <sc-versions>
        <sc-version
          name="split"
          label="Split ends, default"
        >
          <ruby-form-field class="col narrow">
            <label rubyLabel>Quantity</label>
            <ruby-number-field
              [(value)]="qty"
              [min]="0"
              [max]="99"
            />
          </ruby-form-field>
        </sc-version>
        <sc-version
          name="start"
          label="Fused at the start"
        >
          <ruby-form-field class="col">
            <label rubyLabel>Seats</label>
            <ruby-number-field
              buttons="start"
              [(value)]="seats"
              [min]="1"
              [max]="250"
            >
              <ruby-icon [icon]="rubyUsers" />
            </ruby-number-field>
          </ruby-form-field>
        </sc-version>
      </sc-versions>

      <sc-section title="Fused at the end">
        <ng-container *rubyLazy>
          <ruby-form-field class="col">
            <label rubyLabel>Opacity</label>
            <ruby-number-field
              buttons="end"
              [(value)]="opacity"
              [min]="0"
              [max]="100"
            >
              <span class="unit">%</span>
            </ruby-number-field>
          </ruby-form-field>
        </ng-container>
      </sc-section>

      <sc-section title="Currency, step 0.5">
        <ng-container *rubyLazy>
          <div class="states">
            @for (b of placements; track b) {
              <div class="state">
                <span class="cap">{{ b }}</span>
                <ruby-number-field
                  [buttons]="b"
                  [value]="12.5"
                  [step]="0.5"
                  [min]="0"
                  [format]="eur"
                  aria-label="Price"
                />
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Empty">
        <ng-container *rubyLazy>
          <div class="states">
            @for (b of placements; track b) {
              <div class="state">
                <span class="cap">{{ b }}</span>
                <ruby-number-field
                  [buttons]="b"
                  placeholder="Any amount"
                  aria-label="Amount"
                />
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="At the minimum">
        <ng-container *rubyLazy>
          <div class="states">
            @for (b of placements; track b) {
              <div class="state">
                <span class="cap">{{ b }}</span>
                <ruby-number-field
                  [buttons]="b"
                  [value]="0"
                  [min]="0"
                  aria-label="Guests"
                />
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Error (form)">
        <ng-container *rubyLazy>
          <div class="states">
            @for (b of placements; track b) {
              <div class="state">
                <span class="cap">{{ b }}</span>
                <ruby-form-field>
                  <label
                    rubyLabel
                    class="sr"
                    >Days</label
                  >
                  <ruby-number-field
                    [buttons]="b"
                    [formControl]="days"
                  />
                  <p rubyError="max">Up to 30 days.</p>
                </ruby-form-field>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <div class="states">
            @for (b of placements; track b) {
              <div class="state">
                <span class="cap">{{ b }}</span>
                <ruby-number-field
                  [buttons]="b"
                  [value]="4"
                  disabled
                  aria-label="Disabled"
                />
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          buttons: buttons(),
          step: step(),
          largeStep: largeStep(),
          max: max(),
          disabled: disabled(),
          readonly: readonly(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Buttons
            <ruby-select
              [options]="buttonOptions"
              [value]="buttons()"
              (valueChange)="buttons.set($event ?? 'split')"
              aria-label="Buttons"
          /></label>
          <label class="ctrl"
            >Step
            <ruby-select
              [options]="stepOptions"
              [value]="step()"
              (valueChange)="step.set($event ?? 1)"
              aria-label="Step"
          /></label>
          <label class="ctrl"
            >Large step
            <ruby-select
              [options]="largeStepOptions"
              [value]="largeStep()"
              (valueChange)="largeStep.set($event ?? 10)"
              aria-label="Large step"
          /></label>
          <label class="ctrl"
            >Max
            <ruby-select
              [options]="maxOptions"
              [value]="max()"
              (valueChange)="max.set($event ?? noMax)"
              aria-label="Max"
          /></label>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-number-field
            [buttons]="buttons()"
            [step]="step()"
            [largeStep]="largeStep()"
            [disabled]="disabled()"
            [readonly]="readonly()"
            [(value)]="amount"
            [min]="0"
            [max]="max()"
            aria-label="Amount"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    FIELD_STYLES,
    `
      .ctrl {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--fg-2);
      }
      .narrow {
        max-width: 180px;
      }
      .unit {
        color: var(--fg-3);
        font-size: 13px;
      }
    `,
  ],
})
export class FieldNumberPage {
  protected readonly placements: RubyNumberFieldButtons[] = ['split', 'start', 'end'];
  protected readonly buttons = signal<RubyNumberFieldButtons>('split');
  protected readonly step = signal(1);
  protected readonly disabled = signal(false);
  protected readonly readonly = signal(false);
  protected readonly largeStep = signal(10);
  protected readonly largeStepOptions: Array<RubyPickOption<number>> = [10, 25, 50].map(
    (value) => ({
      value,
      label: String(value),
    }),
  );
  protected readonly noMax = Infinity;
  protected readonly max = signal(this.noMax);
  protected readonly maxOptions: Array<RubyPickOption<number>> = [
    { value: this.noMax, label: 'None' },
    ...[10, 20].map((value) => ({ value, label: String(value) })),
  ];
  protected readonly amount = signal<number | null>(8);
  protected readonly buttonOptions = pickOptions(this.placements);
  protected readonly stepOptions: Array<RubyPickOption<number>> = [1, 5, 10].map((value) => ({
    value,
    label: String(value),
  }));
  protected readonly seats = signal<number | null>(12);
  protected readonly qty = signal<number | null>(2);
  protected readonly opacity = signal<number | null>(64);
  protected readonly days = new FormControl<number | null>(45, Validators.max(30));
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };
  protected readonly rubyUsers = rubyUsers;

  constructor() {
    this.days.markAsTouched();
  }
}
