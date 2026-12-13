import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyDatePicker, RubyDatePickerLook } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

const today = new Date();

@Component({
  selector: 'sc-pick-date-picker-page',
  imports: [SC_KIT, RubyDatePicker, DatePipe, RubyButton, ReactiveFormsModule, ScReadout, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Date picker" lede="A field that opens a calendar. A sheet on phones.">
      <sc-versions>
        <sc-version name="presets" label="Default">
          <div class="col">
            <ruby-date-picker [(date)]="a" placeholder="Due date" aria-label="Due date" />
            <p class="note">{{ (a() | date: 'mediumDate') ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version name="field" label="Field">
          <div class="col">
            <ruby-date-picker look="field" [(date)]="b" aria-label="Due date" />
            <p class="note">{{ b() | date: 'mediumDate' }}</p>
          </div>
        </sc-version>
        <sc-version name="segments" label="Typed segments">
          <div class="col">
            <ruby-date-picker look="segments" [(date)]="c" aria-label="Due date" />
            <p class="note">{{ (c() | date: 'mediumDate') ?? '—' }}</p>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="look()" (valueChange)="look.set($event ?? 'presets')" aria-label="Look">
            <button rubyToggle="presets">Presets</button>
            <button rubyToggle="field">Field</button>
            <button rubyToggle="segments">Segments</button>
          </ruby-segmented>
          <ruby-segmented [value]="firstDay()" (valueChange)="firstDay.set($event ?? 1)" aria-label="Week starts on">
            <button [rubyToggle]="1">Monday</button>
            <button [rubyToggle]="7">Sunday</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            <ruby-date-picker [look]="look()" [firstDayOfWeek]="firstDay()" [disabled]="disabled()" [(date)]="tweaked" aria-label="Due date" />
          </div>
        </div>
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ruby-date-picker look="segments" [formControl]="due" aria-label="Due date" />
          <sc-readout [value]="value()" />
          <button rubyButton (click)="toggle()">{{ due.disabled ? 'Enable' : 'Disable' }}</button>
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
  protected readonly look = signal<RubyDatePickerLook>('presets');
  protected readonly firstDay = signal<1 | 7>(1);
  protected readonly disabled = signal(false);

  protected readonly due = new FormControl<Date | undefined>(undefined);
  protected readonly value = toSignal(this.due.valueChanges, { initialValue: this.due.value });

  protected toggle(): void {
    if (this.due.disabled) this.due.enable();
    else this.due.disable();
  }
}
