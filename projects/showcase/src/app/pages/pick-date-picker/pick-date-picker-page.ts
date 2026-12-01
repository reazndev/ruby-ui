import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RuButton, RuDatePicker, RuDatePickerLook, RuSegmented, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

const today = new Date();

@Component({
  selector: 'sc-pick-date-picker-page',
  imports: [SC_KIT, RuDatePicker, DatePipe, RuButton, ReactiveFormsModule, ScReadout, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Date picker" lede="A field that opens a calendar. A sheet on phones.">
      <sc-versions>
        <sc-version name="presets" label="Default">
          <div class="col">
            <ru-date-picker [(date)]="a" placeholder="Due date" aria-label="Due date" />
            <p class="note">{{ (a() | date: 'mediumDate') ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version name="field" label="Field">
          <div class="col">
            <ru-date-picker look="field" [(date)]="b" aria-label="Due date" />
            <p class="note">{{ b() | date: 'mediumDate' }}</p>
          </div>
        </sc-version>
        <sc-version name="segments" label="Typed segments">
          <div class="col">
            <ru-date-picker look="segments" [(date)]="c" aria-label="Due date" />
            <p class="note">{{ (c() | date: 'mediumDate') ?? '—' }}</p>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <ru-date-picker [look]="look()" [firstDayOfWeek]="firstDay()" [disabled]="disabled()" [(date)]="tweaked" aria-label="Due date" />
          </div>
          <div class="controls">
            <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'presets')" aria-label="Look">
              <button ruToggle="presets">Presets</button>
              <button ruToggle="field">Field</button>
              <button ruToggle="segments">Segments</button>
            </ru-segmented>
            <ru-segmented [value]="firstDay()" (valueChange)="firstDay.set($event ?? 1)" aria-label="Week starts on">
              <button [ruToggle]="1">Monday</button>
              <button [ruToggle]="7">Sunday</button>
            </ru-segmented>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ru-date-picker look="segments" [formControl]="due" aria-label="Due date" />
          <sc-readout [value]="value()" />
          <button ruButton (click)="toggle()">{{ due.disabled ? 'Enable' : 'Disable' }}</button>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickDatePickerPage {
  protected readonly a = signal<Date | undefined>(undefined);
  protected readonly b = signal<Date | undefined>(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3));
  protected readonly c = signal<Date | undefined>(new Date(today.getFullYear(), today.getMonth(), today.getDate()));

  protected readonly tweaked = signal<Date | undefined>(undefined);
  protected readonly look = signal<RuDatePickerLook>('presets');
  protected readonly firstDay = signal<1 | 7>(1);
  protected readonly disabled = signal(false);

  protected readonly due = new FormControl<Date | undefined>(undefined);
  protected readonly value = toSignal(this.due.valueChanges, { initialValue: this.due.value });

  protected toggle(): void {
    if (this.due.disabled) this.due.enable();
    else this.due.disable();
  }
}
