import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import {
  rubyColumns2,
  RubyIcon,
  rubyLayoutGrid,
  rubyLayoutList,
  rubyTable,
} from '@reazndev/ruby-ui/icons';
import { RubyScrollFade } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { ScReadout } from '@showcase/pages/choice-shared/readout';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-choice-segmented-page',
  imports: [
    SC_KIT,
    RubyScrollFade,
    RubySegmented,
    RubyToggle,
    RubySwitch,
    RubySelect,
    RubyIcon,
    ReactiveFormsModule,
    ScReadout,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Segmented control"
      lede="The thumb slides to the selected option."
    >
      <sc-section title="Text">
        <ruby-segmented
          value="week"
          aria-label="Range"
        >
          @for (r of ranges; track r) {
            <button [rubyToggle]="r.toLowerCase()">{{ r }}</button>
          }
        </ruby-segmented>
      </sc-section>

      <sc-section title="Icons">
        <ng-container *rubyLazy>
          <ruby-segmented
            value="list"
            aria-label="View"
          >
            @for (v of views; track v.value) {
              <button
                [rubyToggle]="v.value"
                [attr.aria-label]="v.label"
                ><ruby-icon [icon]="v.icon"
              /></button>
            }
          </ruby-segmented>
        </ng-container>
      </sc-section>

      <sc-section title="Two options">
        <ng-container *rubyLazy>
          <ruby-segmented
            value="1"
            aria-label="Options"
          >
            @for (o of options.slice(0, 2); track o) {
              <button [rubyToggle]="o">Option {{ o }}</button>
            }
          </ruby-segmented>
        </ng-container>
      </sc-section>

      <sc-section title="Five options">
        <ng-container *rubyLazy>
          <div
            class="choices"
            rubyScrollFade
          >
            <ruby-segmented
              value="1"
              aria-label="Options"
            >
              @for (o of options; track o) {
                <button [rubyToggle]="o">Option {{ o }}</button>
              }
            </ruby-segmented>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-segmented
              value="day"
              aria-label="Range"
            >
              <button rubyToggle="day">Day</button>
              <button
                rubyToggle="week"
                disabled
                >Week</button
              >
              <button rubyToggle="month">Month</button>
            </ruby-segmented>
            <ruby-segmented
              value="month"
              disabled
              aria-label="Range"
            >
              @for (r of ranges; track r) {
                <button [rubyToggle]="r.toLowerCase()">{{ r }}</button>
              }
            </ruby-segmented>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Form control">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-segmented
              [formControl]="range"
              aria-label="Range"
            >
              @for (r of ranges; track r) {
                <button [rubyToggle]="r.toLowerCase()">{{ r }}</button>
              }
            </ruby-segmented>
            <sc-readout [value]="value()" />
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ pick: pick(), readonly: readonly(), off: off() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Value
            <ruby-select
              [options]="rangeOptions"
              [value]="pick()"
              (valueChange)="pick.set($event ?? 'week')"
              aria-label="Value"
          /></label>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="off">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-segmented
            [(value)]="pick"
            [readonly]="readonly()"
            [disabled]="off()"
            aria-label="Range"
          >
            <button rubyToggle="day">Day</button>
            <button rubyToggle="week">Week</button>
            <button rubyToggle="month">Month</button>
            <button rubyToggle="year">Year</button>
          </ruby-segmented>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .choices {
      min-width: 0;
      overflow-x: auto;
      scrollbar-width: none;
      scroll-padding-inline: 4px;
      padding: 4px;
      margin: -4px;
    }
    .choices ruby-segmented {
      min-width: max-content;
    }
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceSegmentedPage {
  protected readonly ranges = ['Day', 'Week', 'Month', 'Year'];
  protected readonly views = [
    { value: 'list', label: 'List', icon: rubyLayoutList },
    { value: 'board', label: 'Board', icon: rubyColumns2 },
    { value: 'grid', label: 'Grid', icon: rubyLayoutGrid },
    { value: 'table', label: 'Table', icon: rubyTable },
  ];

  protected readonly options = ['1', '2', '3', '4', '5'];
  protected readonly pick = signal<string | null>('week');
  protected readonly rangeOptions = pickOptions(['day', 'week', 'month', 'year']);
  protected readonly readonly = signal(false);
  protected readonly off = signal(false);

  protected readonly range = new FormControl('month');
  protected readonly value = toSignal(this.range.valueChanges, { initialValue: this.range.value });
}
