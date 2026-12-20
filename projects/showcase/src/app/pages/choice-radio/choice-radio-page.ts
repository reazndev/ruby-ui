import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RubyRadio, RubyRadioGroup, RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { ScReadout } from '@showcase/pages/choice-shared/readout';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-choice-radio-page',
  imports: [SC_KIT, RubyRadioGroup, RubyRadio, RubySwitch, RubySelect, FormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Radio group"
      lede="Use the arrow keys to change the selection."
    >
      <sc-section title="Vertical">
        <ruby-radio-group
          value="week"
          aria-label="Digest"
        >
          @for (o of digests; track o.value) {
            <ruby-radio
              [value]="o.value"
              [disabled]="!!o.off"
              >{{ o.label }}</ruby-radio
            >
          }
        </ruby-radio-group>
      </sc-section>

      <sc-section title="Horizontal">
        <ng-container *rubyLazy>
          <ruby-radio-group
            value="week"
            orientation="horizontal"
            aria-label="Digest"
          >
            @for (o of digests; track o.value) {
              <ruby-radio
                [value]="o.value"
                [disabled]="!!o.off"
                >{{ o.label }}</ruby-radio
              >
            }
          </ruby-radio-group>
        </ng-container>
      </sc-section>

      <sc-section title="Long labels">
        <ng-container *rubyLazy>
          <ruby-radio-group
            value="week"
            aria-label="Digest"
          >
            @for (o of digests; track o.value) {
              <ruby-radio
                [value]="o.value"
                [disabled]="!!o.off"
                >{{ o.label }}, sent at 9:00 in your time zone</ruby-radio
              >
            }
          </ruby-radio-group>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled group">
        <ng-container *rubyLazy>
          <ruby-radio-group
            value="day"
            disabled
            aria-label="Digest"
          >
            @for (o of digests; track o.value) {
              <ruby-radio [value]="o.value">{{ o.label }}</ruby-radio>
            }
          </ruby-radio-group>
        </ng-container>
      </sc-section>

      <sc-section title="Horizontal, template form (ngModel)">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-radio-group
              orientation="horizontal"
              [(ngModel)]="size"
              name="size"
              aria-label="Size"
            >
              <ruby-radio value="s">Small</ruby-radio>
              <ruby-radio value="m">Medium</ruby-radio>
              <ruby-radio value="l">Large</ruby-radio>
            </ruby-radio-group>
            <sc-readout [value]="size()" />
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ orientation: orientation(), readonly: readonly(), off: off() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Orientation
            <ruby-select
              [options]="orientationOptions"
              [value]="orientation()"
              (valueChange)="orientation.set($event ?? 'vertical')"
              aria-label="Orientation"
          /></label>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="off">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-radio-group
            value="week"
            [orientation]="orientation()"
            [readonly]="readonly()"
            [disabled]="off()"
            aria-label="Digest"
          >
            <ruby-radio value="day">Daily</ruby-radio>
            <ruby-radio value="week">Weekly</ruby-radio>
            <ruby-radio value="month">Monthly</ruby-radio>
          </ruby-radio-group>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceRadioPage {
  protected readonly digests = [
    { value: 'day', label: 'Daily' },
    { value: 'week', label: 'Weekly' },
    { value: 'month', label: 'Monthly' },
    { value: 'never', label: 'Never', off: true },
  ];
  protected readonly size = signal('m');
  protected readonly orientation = signal<'vertical' | 'horizontal'>('vertical');
  protected readonly readonly = signal(false);
  protected readonly off = signal(false);
  protected readonly orientationOptions = pickOptions<'vertical' | 'horizontal'>([
    'vertical',
    'horizontal',
  ]);
}
