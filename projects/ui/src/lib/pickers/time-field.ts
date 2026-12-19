import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  ViewEncapsulation,
} from '@angular/core';

import { RubySegments, type RubySegmentSpec } from './segments';
import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { RubyField } from '../fields/field';
import { type RubyLabels } from '../foundations/config/labels';
import { RUBY_CONFIG } from '../foundations/config/tokens';
import { nonZeroOr } from '../foundations/numeric';
import { RubyIcon } from '../icons/icon';
import { rubyClock } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

/** Hour and minute segments, and AM/PM with `hour12`. */
function timeSpecs(labels: RubyLabels, hour12: boolean): RubySegmentSpec[] {
  const hours: RubySegmentSpec = {
    key: 'h',
    label: labels.hours,
    min: hour12 ? 1 : 0,
    max: hour12 ? 12 : 23,
    digits: 2,
    placeholder: '––',
    separator: ':',
  };
  const minutes: RubySegmentSpec = {
    key: 'm',
    label: labels.minutes,
    min: 0,
    max: 59,
    digits: 2,
    placeholder: '––',
  };
  const period: RubySegmentSpec = {
    key: 'p',
    label: labels.dayPeriod,
    min: 0,
    max: 1,
    digits: 2,
    names: ['AM', 'PM'],
    placeholder: '––',
  };
  return hour12 ? [hours, minutes, period] : [hours, minutes];
}

/** "HH:mm" (24 h) from the segment values, or null while any part is empty. */
function toValue([h, m, p]: Array<number | null>, hour12: boolean): string | null {
  if (h === null || m === null || (hour12 && p === null)) {
    return null;
  }
  const hours = hour12 ? (h % 12) + (p === 1 ? 12 : 0) : h;
  return `${String(hours).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function toSegments(value: string | null, hour12: boolean): Array<number | null> {
  const match = /^([01]?\d|2[0-3]):([0-5]?\d)$/.exec(value ?? '');
  if (!match) {
    return hour12 ? [null, null, null] : [null, null];
  }
  const [h, m] = [+match[1], +match[2]];
  return hour12 ? [nonZeroOr(h % 12, 12), m, h >= 12 ? 1 : 0] : [h, m];
}

/**
 * A time input made of hour and minute segments (and AM/PM with `hour12`). Each segment is a spin
 * button: arrows step and wrap, digits type and move on, Backspace clears. `value` is "HH:mm" in
 * 24-hour time, or null while incomplete.
 *
 *   <ruby-time-field [(value)]="start" aria-label="Start time" />
 *   <ruby-time-field hour12 [(value)]="start" />
 *   <ruby-time-field formControlName="start" />              reactive and template forms
 */
@Component({
  selector: 'ruby-time-field',
  imports: [RubyField, RubyIcon, RubySegments],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyTimeField)],
  host: { class: 'ruby-time-field', role: 'group', '[attr.aria-label]': 'label()' },
  template: `
    <ruby-field (click)="segments.focusAt($event)">
      <ruby-icon [icon]="clock" />
      <ruby-segments
        #segments
        dir="ltr"
        [specs]="specs()"
        [values]="parts()"
        (valuesChange)="change($event)"
        look="thumb"
        [disabled]="isDisabled()"
      />
    </ruby-field>
  `,
  styles: `
    .ruby-time-field {
      display: inline-block;
      vertical-align: top;
    }
    .ruby-time-field > .ruby-field {
      gap: 6px;
      padding-left: 12px;
      padding-right: 5px;
      cursor: default;
    }
  `,
})
export class RubyTimeField extends RubyFormControl<string | null> {
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly value = model<string | null>(null);
  /** 12-hour clock with AM/PM. Defaults to `provideRuby({ dates: { hour12 } })`, else 24-hour. */
  readonly hour12 = input(inject(RUBY_CONFIG).dates?.hour12 ?? false, {
    transform: booleanAttribute,
  });

  protected readonly clock = rubyClock;
  private readonly labels = injectRubyLabels();
  protected readonly specs = computed(() => timeSpecs(this.labels, this.hour12()));
  /** The segments keep partial input (an hour without minutes) that `value` cannot hold. */
  protected readonly parts = linkedSignal(() => toSegments(this.value(), this.hour12()));

  protected readonly control = this.value;
  protected readonly empty = null;

  override writeValue(value: string | null | undefined): void {
    super.writeValue(value);
    this.parts.set(toSegments(this.value(), this.hour12()));
  }

  protected change(parts: Array<number | null>): void {
    const value = toValue(parts, this.hour12());
    // Partial input keeps a null value; only tell the form when the value itself changed.
    if (value !== this.value()) {
      this.commit(value);
    }
    this.parts.set(parts);
  }
}
