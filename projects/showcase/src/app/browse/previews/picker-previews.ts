import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { rubySearch } from '@reazndev/ruby-ui/icons';
import {
  RubyAutocomplete,
  RubyColorPicker,
  RubyCombobox,
  RubyDatePicker,
  RubyDateRangePicker,
  RubyListbox,
  RubyMultiSelect,
  type RubyPickOption,
  RubyTimeField,
} from '@reazndev/ruby-ui/pickers';
import { previewLoop } from '@showcase/browse/preview';
import { PEOPLE } from '@showcase/pages/pick-shared/data';

const STATUSES: RubyPickOption[] = [
  { value: 'backlog', label: 'Backlog' },
  { value: 'progress', label: 'In progress' },
  { value: 'review', label: 'In review' },
  { value: 'done', label: 'Done' },
];

const LABELS: RubyPickOption[] = [
  { value: 'bug', label: 'Bug' },
  { value: 'design', label: 'Design' },
  { value: 'docs', label: 'Docs' },
  { value: 'perf', label: 'Performance' },
];

/** Midnight `days` from today, the way the pickers' presets count. */
function fromToday(days: number): Date {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

/** The sunken pill springs from status to status inside the well. */
@Component({
  selector: 'sc-listbox-preview',
  imports: [RubyListbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-listbox
    [options]="statuses"
    [(value)]="status"
    aria-label="Status"
  />`,
  styles:
    ':host { min-width: 0; width: min(100%, 200px); font-size: 13px; } ruby-listbox { width: 100%; }',
})
export class ListboxPreview {
  protected readonly statuses = STATUSES;
  protected readonly status = signal(['progress']);

  constructor() {
    previewLoop(
      ['progress', 'review', 'done', 'backlog'].map((s) => () => this.status.set([s])),
      1600,
    );
  }
}

@Component({
  selector: 'sc-autocomplete-preview',
  imports: [RubyAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-autocomplete
    [options]="cities"
    [value]="city()"
    [icon]="search"
    placeholder="City"
    aria-label="City"
  />`,
  styles: `
    /* Reserve the tray's space so centering the preview never moves the input while typing. */
    :host {
      min-width: 0;
      width: min(100%, 220px);
      height: calc(var(--h-md) + 4 * var(--h-row));
    }
    ruby-autocomplete {
      width: 100%;
    }
  `,
})
export class AutocompletePreview {
  protected readonly cities = ['Lisbon', 'London', 'Paris', 'Tokyo'];
  protected readonly search = rubySearch;
  protected readonly city = signal('Lisbon');

  constructor() {
    previewLoop(
      ['Lisbon', 'Tokyo', 'Custom city'].map((v) => () => this.city.set(v)),
      1800,
    );
  }
}

@Component({
  selector: 'sc-combobox-preview',
  imports: [RubyCombobox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-combobox
    [options]="people"
    placeholder="Assign to"
    aria-label="Owner"
  />`,
  styles: ':host { width: min(100%, 220px); }',
})
export class ComboboxPreview {
  protected readonly people = PEOPLE;
}

/** Chips arrive and leave inside the field; the count look rolls its number. */
@Component({
  selector: 'sc-multi-select-preview',
  imports: [RubyMultiSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-multi-select
      [options]="labels"
      [(value)]="picked"
      placeholder="Labels"
      aria-label="Labels"
    />
    <ruby-multi-select
      look="count"
      [options]="labels"
      [(value)]="picked"
      placeholder="Labels"
      aria-label="Labels"
    />
  `,
  styles: ':host { display: grid; gap: 12px; min-width: 0; width: min(100%, 240px); }',
})
export class MultiSelectPreview {
  protected readonly labels = LABELS;
  protected readonly picked = signal(['bug']);

  constructor() {
    previewLoop(
      [['bug'], ['bug', 'design'], ['bug', 'design', 'docs'], ['design', 'docs'], ['docs']].map(
        (v) => () => this.picked.set(v),
      ),
      1700,
    );
  }
}

@Component({
  selector: 'sc-date-picker-preview',
  imports: [RubyDatePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-date-picker
    [date]="today"
    aria-label="Due date"
  />`,
})
export class DatePickerPreview {
  protected readonly today = fromToday(0);
}

@Component({
  selector: 'sc-date-range-preview',
  imports: [RubyDateRangePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-date-range-picker
    [start]="start"
    [end]="end"
    aria-label="Dates"
  />`,
})
export class DateRangePreview {
  protected readonly start = fromToday(-6);
  protected readonly end = fromToday(0);
}

/** The hours and minutes roll to each new time, in 24 and 12 hours. */
@Component({
  selector: 'sc-time-field-preview',
  imports: [RubyTimeField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-time-field
      [(value)]="time"
      aria-label="Start"
    />
    <ruby-time-field
      hour12
      [(value)]="time"
      aria-label="Start"
    />
  `,
  styles: ':host { display: grid; justify-items: center; gap: 12px; }',
})
export class TimeFieldPreview {
  protected readonly time = signal('09:30');

  constructor() {
    previewLoop(['09:30', '10:45', '14:00', '18:15'].map((t) => () => this.time.set(t)));
  }
}

/** The swatch trigger and the inline picker share a value: the thumbs and the hex move with it. */
@Component({
  selector: 'sc-color-preview',
  imports: [RubyColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      <ruby-color-picker [(value)]="color" />
      <ruby-color-picker
        class="inline"
        look="inline"
        [(value)]="color"
      />
    </div>
  `,
  styles: `
    :host {
      align-self: stretch;
      justify-self: stretch;
      display: grid;
      place-items: center;
      container-type: size;
    }
    .row {
      display: flex;
      align-items: flex-start;
      gap: 18px;
    }
    .inline {
      zoom: 0.6;
    }
    @container (max-width: 440px) {
      .inline {
        display: none;
      }
    }
  `,
})
export class ColorPreview {
  protected readonly color = signal('#a50f18');

  constructor() {
    previewLoop(['#a50f18', '#0d9488', '#4f46e5', '#d97706'].map((c) => () => this.color.set(c)));
  }
}
