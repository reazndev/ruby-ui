import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RuCalendar,
  RuColorPicker,
  RuDatePicker,
  RuDateRangePicker,
  RuField,
  RuIcon,
  RuInput,
  RuLayer,
  RuList,
  RuListItem,
  RuListbox,
  RuMultiSelect,
  RuOptionContent,
  RuOptionList,
  RuPickOption,
  RuRangeCalendar,
  RuShape,
  RuTimeField,
  rankOptions,
  ruSearch,
} from '@ruby/ui';
import { previewLoop, typing } from '../preview';

const STATUSES: RuPickOption[] = [
  { value: 'backlog', label: 'Backlog' },
  { value: 'progress', label: 'In progress' },
  { value: 'review', label: 'In review' },
  { value: 'done', label: 'Done' },
];

const LABELS: RuPickOption[] = [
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

/** The raised thumb springs from status to status inside the well. */
@Component({
  selector: 'sc-listbox-preview',
  imports: [RuListbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-listbox [options]="statuses" [value]="[status()]" aria-label="Status" />`,
  styles: ':host { min-width: 0; width: min(100%, 200px); font-size: 13px; } ru-listbox { width: 100%; }',
})
export class ListboxPreview {
  protected readonly statuses = STATUSES;
  protected readonly status = signal('progress');

  constructor() {
    previewLoop(['progress', 'review', 'done', 'backlog'].map((s) => () => this.status.set(s)), 1600);
  }
}

/**
 * A miniature of the open combobox: the query types itself and the list narrows, ranked, with the
 * matched letters in bold. The real dropdown opens on the page body, outside the card.
 */
@Component({
  selector: 'sc-combobox-preview',
  imports: [RuField, RuInput, RuIcon, RuShape, RuLayer, RuOptionList, RuOptionContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-field>
      <ru-icon [icon]="search" />
      <input ruInput [value]="query()" placeholder="Assign to" aria-label="Owner" tabindex="-1" />
    </ru-field>
    <div class="panel" ruShape ruLayer="2">
      <ru-option-list [active]="active()">
        @for (o of shown(); track o.value) {
          <div class="ru-option" role="option" [id]="'sc-combo-preview-' + o.value">
            <ru-option-content [option]="o" [query]="query()" />
          </div>
        }
      </ru-option-list>
    </div>
  `,
  styles: `
    :host { display: grid; gap: 6px; min-width: 0; width: min(100%, 220px); align-self: start; font-size: 13px; }
    .panel { padding: 4px; border-radius: var(--r-float); }
  `,
})
export class ComboboxPreview {
  private readonly people: RuPickOption[] = [
    { value: 'gh', label: 'Grace Hopper' },
    { value: 'al', label: 'Ada Lovelace' },
    { value: 'at', label: 'Alan Turing' },
  ];
  protected readonly search = ruSearch;
  protected readonly query = signal('');
  protected readonly shown = computed(() => rankOptions(this.people, this.query()));
  protected readonly active = computed(() => {
    const first = this.shown()[0];
    return this.query() && first ? `sc-combo-preview-${first.value}` : null;
  });

  constructor() {
    const set = (v: string) => this.query.set(v);
    previewLoop([() => set(''), ...typing('al', set, 500), () => set(''), ...typing('gh', set, 500)], 1600);
  }
}

/** Chips arrive and leave inside the field; the count look rolls its number. */
@Component({
  selector: 'sc-multi-select-preview',
  imports: [RuMultiSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-multi-select [options]="labels" [value]="picked()" placeholder="Labels" aria-label="Labels" />
    <ru-multi-select look="count" [options]="labels" [value]="picked()" placeholder="Labels" aria-label="Labels" />
  `,
  styles: ':host { display: grid; justify-items: center; gap: 12px; min-width: 0; width: min(100%, 240px); }',
})
export class MultiSelectPreview {
  protected readonly labels = LABELS;
  protected readonly picked = signal(['bug']);

  constructor() {
    previewLoop([['bug'], ['bug', 'design'], ['bug', 'design', 'docs'], ['design', 'docs'], ['docs']].map((v) => () => this.picked.set(v)), 1700);
  }
}

/**
 * The picker and a miniature of its open popover side by side: the presets and the calendar pick
 * together and the trigger follows. The real popover opens on the page body, outside the card.
 */
@Component({
  selector: 'sc-date-picker-preview',
  imports: [RuDatePicker, RuCalendar, RuList, RuListItem, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      <ru-date-picker class="trigger" [date]="date()" aria-label="Due date" />
      <div class="panel" ruShape ruLayer="2">
        <div class="ru-date-panel">
          <ru-list class="ru-date-presets">
            @for (p of presets; track p.label; let i = $index) {
              <button type="button" ruListItem tabindex="-1" [selected]="preset() === i">{{ p.label }}</button>
            }
          </ru-list>
          <ru-calendar bare [date]="date()" [focusedDate]="date() ?? today" />
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { align-self: stretch; justify-self: stretch; display: grid; place-items: center; container-type: size; }
    .row { display: grid; grid-template-columns: 150px auto; align-items: start; justify-items: start; gap: 18px; }
    .panel { padding: 10px; border-radius: var(--r-float); zoom: 0.52; }
    @container (max-width: 440px) {
      .row { grid-template-columns: auto; }
      .trigger { display: none; }
      .panel { zoom: 0.4; }
    }
  `,
})
export class DatePickerPreview {
  protected readonly presets = [
    { label: 'Today', days: 0 },
    { label: 'Tomorrow', days: 1 },
    { label: 'Next week', days: 7 },
    { label: 'No date', days: null },
  ];
  protected readonly today = fromToday(0);
  protected readonly preset = signal<number | null>(0);
  protected readonly date = signal<Date | undefined>(this.today);

  constructor() {
    const pick = (preset: number | null, days: number | null) => () => {
      this.preset.set(preset);
      this.date.set(days === null ? undefined : fromToday(days));
    };
    previewLoop([pick(0, 0), pick(1, 1), pick(2, 7), pick(null, 10)]);
  }
}

/** The range picker and a miniature of its popover: preset ranges stretch the pill band. */
@Component({
  selector: 'sc-date-range-preview',
  imports: [RuDateRangePicker, RuRangeCalendar, RuList, RuListItem, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      <ru-date-range-picker class="trigger" [start]="range()[0]" [end]="range()[1]" aria-label="Dates" />
      <div class="panel" ruShape ruLayer="2">
        <div class="ru-date-panel">
          <ru-list class="ru-date-presets">
            @for (p of presets; track p.label; let i = $index) {
              <button type="button" ruListItem tabindex="-1" [selected]="preset() === i">{{ p.label }}</button>
            }
          </ru-list>
          <ru-range-calendar bare [startDate]="range()[0]" [endDate]="range()[1]" [focusedDate]="range()[0]" />
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { align-self: stretch; justify-self: stretch; display: grid; place-items: center; container-type: size; }
    .row { display: grid; grid-template-columns: 150px auto; align-items: start; justify-items: start; gap: 18px; }
    .panel { padding: 10px; border-radius: var(--r-float); zoom: 0.52; }
    @container (max-width: 440px) {
      .row { grid-template-columns: auto; }
      .trigger { display: none; }
      .panel { zoom: 0.4; }
    }
  `,
})
export class DateRangePreview {
  protected readonly presets = [
    { label: 'Last 7 days', range: () => [fromToday(-6), fromToday(0)] },
    { label: 'Next 2 weeks', range: () => [fromToday(0), fromToday(13)] },
  ];
  protected readonly preset = signal<number | null>(0);
  protected readonly range = signal<[Date, Date]>([fromToday(-6), fromToday(0)]);

  constructor() {
    const pick = (preset: number | null, from: number, to: number) => () => {
      this.preset.set(preset);
      this.range.set([fromToday(from), fromToday(to)]);
    };
    previewLoop([pick(0, -6, 0), pick(1, 0, 13), pick(null, 2, 5)]);
  }
}

/** The hours and minutes roll to each new time, in 24 and 12 hours. */
@Component({
  selector: 'sc-time-field-preview',
  imports: [RuTimeField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-time-field [value]="time()" aria-label="Start" />
    <ru-time-field hour12 [value]="time()" aria-label="Start" />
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
  imports: [RuColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      <ru-color-picker [value]="color()" />
      <ru-color-picker class="inline" look="inline" [value]="color()" />
    </div>
  `,
  styles: `
    :host { align-self: stretch; justify-self: stretch; display: grid; place-items: center; container-type: size; }
    .row { display: flex; align-items: flex-start; gap: 18px; }
    .inline { zoom: 0.6; }
    @container (max-width: 440px) {
      .inline { zoom: 0.38; }
    }
  `,
})
export class ColorPreview {
  protected readonly color = signal('#a50f18');

  constructor() {
    previewLoop(['#a50f18', '#0d9488', '#4f46e5', '#d97706'].map((c) => () => this.color.set(c)));
  }
}
