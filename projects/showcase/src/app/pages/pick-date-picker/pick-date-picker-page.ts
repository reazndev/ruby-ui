import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyDatePicker,
  type RubyDatePickerLook,
  type RubyPickOption,
  RubySelect,
} from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import {
  ALIGN_OPTIONS,
  placementOf,
  type ScAlign,
  type ScSide,
  SIDE_OPTIONS,
} from '@showcase/kit/placement';
import { ScReadout } from '@showcase/pages/choice-shared/readout';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const today = new Date();

@Component({
  selector: 'sc-pick-date-picker-page',
  imports: [
    SC_KIT,
    RubyDatePicker,
    DatePipe,
    RubyButton,
    ReactiveFormsModule,
    ScReadout,
    RubySwitch,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Date picker"
      lede="A field that opens a calendar. A sheet on phones."
    >
      <sc-versions>
        <sc-version
          name="presets"
          label="Default"
        >
          <div class="col">
            <ruby-date-picker
              [(date)]="a"
              placeholder="Due date"
              aria-label="Due date"
            />
            <p class="note">{{ (a() | date: 'mediumDate') ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version
          name="field"
          label="Field"
        >
          <div class="col">
            <ruby-date-picker
              look="field"
              [(date)]="b"
              aria-label="Due date"
            />
            <p class="note">{{ b() | date: 'mediumDate' }}</p>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Typed segments">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-date-picker
              look="segments"
              [(date)]="c"
              aria-label="Due date"
            />
            <p class="note">{{ (c() | date: 'mediumDate') ?? '—' }}</p>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-date-picker
            disabled
            [date]="b()"
            aria-label="Due date"
          />
          <ruby-date-picker
            look="field"
            disabled
            [date]="b()"
            aria-label="Due date"
          />
          <ruby-date-picker
            look="segments"
            disabled
            [date]="c()"
            aria-label="Due date"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Form control">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-date-picker
              look="segments"
              [formControl]="due"
              aria-label="Due date"
            />
            <sc-readout [value]="value()" />
            <button
              rubyButton
              (click)="toggle()"
              >{{ due.disabled ? 'Enable' : 'Disable' }}</button
            >
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          placement: placement(),
          look: look(),
          firstDay: firstDay(),
          disabled: disabled(),
          readonly: readonly(),
          clearable: clearable(),
          jumps: jumps(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Side
            <ruby-select
              [options]="sides"
              [value]="side()"
              (valueChange)="side.set($event ?? 'bottom')"
              aria-label="Side"
          /></label>
          <label class="ctrl"
            >Align
            <ruby-select
              [options]="aligns"
              [value]="align()"
              (valueChange)="align.set($event ?? 'start')"
              aria-label="Align"
          /></label>
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'presets')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >First day
            <ruby-select
              [options]="dayOptions"
              [value]="firstDay()"
              (valueChange)="firstDay.set($event ?? 1)"
              aria-label="Week starts on"
          /></label>
          <ruby-switch [(checked)]="jumps">Month and year navigation</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          @if (!disabled() && !readonly()) {
            <ruby-switch [(checked)]="clearable">Clearable</ruby-switch>
          }
        </div>
        <ng-container *rubyLazy>
          <ruby-date-picker
            [placement]="placement()"
            [look]="look()"
            [firstDayOfWeek]="firstDay()"
            [disabled]="disabled()"
            [readonly]="readonly()"
            [clearable]="clearable()"
            [jumps]="jumps()"
            [(date)]="tweaked"
            placeholder="Due date"
            aria-label="Due date"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickDatePickerPage {
  protected readonly sides = SIDE_OPTIONS;
  protected readonly side = signal<ScSide>('bottom');
  protected readonly aligns = ALIGN_OPTIONS;
  protected readonly align = signal<ScAlign>('start');
  protected readonly placement = computed(() => placementOf(this.side(), this.align()));
  protected readonly a = signal<Date | undefined>(undefined);
  protected readonly b = signal<Date | undefined>(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3),
  );
  protected readonly c = signal<Date | undefined>(
    new Date(today.getFullYear(), today.getMonth(), today.getDate()),
  );

  protected readonly lookOptions = pickOptions<RubyDatePickerLook>([
    'presets',
    'field',
    'segments',
  ]);
  protected readonly dayOptions: Array<RubyPickOption<1 | 7>> = [
    { value: 1, label: 'Monday' },
    { value: 7, label: 'Sunday' },
  ];
  protected readonly tweaked = signal<Date | undefined>(undefined);
  protected readonly look = signal<RubyDatePickerLook>('presets');
  protected readonly firstDay = signal<1 | 7>(1);
  protected readonly disabled = signal(false);
  protected readonly readonly = signal(false);
  protected readonly clearable = signal(false);
  protected readonly jumps = signal(false);

  protected readonly due = new FormControl<Date | undefined>(undefined);
  protected readonly value = toSignal(this.due.valueChanges, { initialValue: this.due.value });

  protected toggle(): void {
    if (this.due.disabled) {
      this.due.enable();
    } else {
      this.due.disable();
    }
  }
}
