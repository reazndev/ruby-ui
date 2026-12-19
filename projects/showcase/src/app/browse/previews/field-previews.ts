import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyField, RubyFormField, RubyInput, RubyLabel, RubyOtp } from '@reazndev/ruby-ui/fields';
import { rubyFolder, RubyIcon } from '@reazndev/ruby-ui/icons';
import { RubyCalendar, RubySelect } from '@reazndev/ruby-ui/pickers';
import { previewLoop, typing } from '@showcase/browse/preview';

const NAME = 'portfolio-v3';
const CODE = '482913';

/** A project name types itself into the well. */
@Component({
  selector: 'sc-input-preview',
  imports: [RubyFormField, RubyField, RubyInput, RubyLabel, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-form-field>
      <label rubyLabel>Project name</label>
      <ruby-field>
        <ruby-icon [icon]="folder" />
        <input
          rubyInput
          placeholder="my-project"
          [value]="name()"
        />
      </ruby-field>
    </ruby-form-field>
  `,
  styles: ':host { width: min(100%, 240px); }',
})
export class InputPreview {
  protected readonly folder = rubyFolder;
  protected readonly name = signal(NAME);

  constructor() {
    previewLoop([
      () => this.name.set(NAME),
      () => this.name.set(''),
      ...typing(NAME, (v) => this.name.set(v)),
    ]);
  }
}

/** A code clears and arrives again digit by digit. */
@Component({
  selector: 'sc-otp-preview',
  imports: [RubyOtp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-otp [(value)]="code" />`,
  styles: ':host { zoom: 0.8; }',
})
export class OtpPreview {
  protected readonly code = signal(CODE);

  constructor() {
    previewLoop([
      () => this.code.set(CODE),
      () => this.code.set(''),
      ...typing(CODE, (v) => this.code.set(v), 180),
    ]);
  }
}

/** The status trigger changes its pick. */
@Component({
  selector: 'sc-select-preview',
  imports: [RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-select
    [options]="statuses"
    [value]="status()"
    aria-label="Status"
  />`,
})
export class SelectPreview {
  protected readonly statuses = [
    { value: 'backlog', label: 'Backlog' },
    { value: 'progress', label: 'In progress' },
    { value: 'review', label: 'In review' },
    { value: 'done', label: 'Done' },
  ];
  protected readonly status = signal('progress');

  constructor() {
    previewLoop(['progress', 'review', 'done', 'backlog'].map((s) => () => this.status.set(s)));
  }
}

/** The picked day hops through a week and across a month. */
@Component({
  selector: 'sc-calendar-preview',
  imports: [RubyCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-calendar [(date)]="date" />`,
  styles: ':host { zoom: 0.78; }',
})
export class CalendarPreview {
  private readonly start = new Date(2026, 10, 12);
  protected readonly date = signal<Date | undefined>(this.start);

  constructor() {
    previewLoop([0, 2, 8, 9, 23].map((days) => () => this.date.set(new Date(2026, 10, 12 + days))));
  }
}
