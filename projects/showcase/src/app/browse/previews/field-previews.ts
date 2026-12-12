import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCalendar, RuField, RuFormField, RuIcon, RuInput, RuLabel, RuOtp, RuSelect, ruFolder } from '@reazndev/ruby-ui';
import { previewLoop, typing } from '../preview';

const NAME = 'portfolio-v3';
const CODE = '482913';

/** A project name types itself into the well. */
@Component({
  selector: 'sc-input-preview',
  imports: [RuFormField, RuField, RuInput, RuLabel, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-form-field>
      <label ruLabel>Project name</label>
      <ru-field>
        <ru-icon [icon]="folder" />
        <input ruInput placeholder="my-project" [value]="name()" />
      </ru-field>
    </ru-form-field>
  `,
  styles: ':host { width: min(100%, 240px); }',
})
export class InputPreview {
  protected readonly folder = ruFolder;
  protected readonly name = signal(NAME);

  constructor() {
    previewLoop([() => this.name.set(NAME), () => this.name.set(''), ...typing(NAME, (v) => this.name.set(v))]);
  }
}

/** A code clears and arrives again digit by digit. */
@Component({
  selector: 'sc-otp-preview',
  imports: [RuOtp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-otp [(value)]="code" />`,
  styles: ':host { zoom: 0.8; }',
})
export class OtpPreview {
  protected readonly code = signal(CODE);

  constructor() {
    previewLoop([() => this.code.set(CODE), () => this.code.set(''), ...typing(CODE, (v) => this.code.set(v), 180)]);
  }
}

/** The status trigger changes its pick. */
@Component({
  selector: 'sc-select-preview',
  imports: [RuSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-select [options]="statuses" [value]="status()" aria-label="Status" />`,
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
  imports: [RuCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-calendar [(date)]="date" />`,
  styles: ':host { zoom: 0.78; }',
})
export class CalendarPreview {
  private readonly start = new Date(2026, 10, 12);
  protected readonly date = signal<Date | undefined>(this.start);

  constructor() {
    previewLoop([0, 2, 8, 9, 23].map((days) => () => this.date.set(new Date(2026, 10, 12 + days))));
  }
}
