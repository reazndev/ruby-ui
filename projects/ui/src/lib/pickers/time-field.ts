import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { NgpFormControl } from 'ng-primitives/form-field';

import { RubySegments, type RubySegmentSpec } from './segments';
import { RubyIconButton } from '../actions/button';
import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { RubyField } from '../fields/field';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { type RubyLabels } from '../foundations/config/labels';
import { injectRubyLocale, rubyDateFormat } from '../foundations/config/locale';
import { RUBY_CONFIG } from '../foundations/config/tokens';
import { nonZeroOr } from '../foundations/numeric';
import { RubyIcon } from '../icons/icon';
import { rubyClock, rubyX } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

interface TimeOptions {
  readonly hour12: boolean;
  readonly seconds: boolean;
  readonly minuteStep: number;
}

/** The locale's names for morning and afternoon on a 12-hour clock, and whether they lead. */
function dayPeriods(locale: string): {
  names: [string, string];
  first: boolean;
} {
  const format = rubyDateFormat(locale, { hour: 'numeric', hour12: true });
  const parts = (hour: number) => format.formatToParts(new Date(2026, 0, 1, hour));
  const name = (hour: number, english: string) =>
    parts(hour).find((p) => p.type === 'dayPeriod')?.value ?? english;
  const types = parts(10).map((p) => p.type);
  return {
    names: [name(10, 'AM'), name(14, 'PM')],
    first: types.indexOf('dayPeriod') >= 0 && types.indexOf('dayPeriod') < types.indexOf('hour'),
  };
}

/** Hour, minute and optional second segments, and the day period with `hour12`. */
function timeSpecs(labels: RubyLabels, locale: string, options: TimeOptions): RubySegmentSpec[] {
  const clock: RubySegmentSpec[] = [
    {
      key: 'h',
      label: labels.hours,
      min: options.hour12 ? 1 : 0,
      max: options.hour12 ? 12 : 23,
      digits: 2,
      placeholder: '––',
      separator: ':',
    },
    {
      key: 'm',
      label: labels.minutes,
      min: 0,
      max: 59,
      digits: 2,
      placeholder: '––',
      step: options.minuteStep,
      separator: options.seconds ? ':' : undefined,
    },
  ];
  if (options.seconds) {
    clock.push({
      key: 's',
      label: labels.seconds,
      min: 0,
      max: 59,
      digits: 2,
      placeholder: '––',
    });
  }
  if (!options.hour12) {
    return clock;
  }
  const periods = dayPeriods(locale);
  const period: RubySegmentSpec = {
    key: 'p',
    label: labels.dayPeriod,
    min: 0,
    max: 1,
    digits: 2,
    names: periods.names,
    placeholder: '––',
  };
  return periods.first ? [period, ...clock] : [...clock, period];
}

/**
 * Seconds since midnight of an "HH:mm" time, or null when it is not one. "HH:mm:ss" counts only
 * with `allowSeconds`, so a field without a seconds segment never drops the seconds it cannot show.
 */
function secondsOf(value: string | null | undefined, allowSeconds: boolean): number | null {
  const match = /^([01]?\d|2[0-3]):([0-5]?\d)(?::([0-5]?\d))?$/.exec(value ?? '');
  if (match === null || (!allowSeconds && match.at(3) !== undefined)) {
    return null;
  }
  return +match[1] * 3600 + +match[2] * 60 + +(match.at(3) ?? 0);
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "HH:mm" or "HH:mm:ss" (24 h) from the segment values, or null while any part is empty. */
function toValue(
  specs: readonly RubySegmentSpec[],
  parts: ReadonlyArray<number | null>,
  options: TimeOptions,
): string | null {
  const get = (key: string) => parts[specs.findIndex((s) => s.key === key)] ?? null;
  const [h, m, s, p] = [get('h'), get('m'), options.seconds ? get('s') : 0, get('p')];
  if (h === null || m === null || s === null || (options.hour12 && p === null)) {
    return null;
  }
  const hours = options.hour12 ? (h % 12) + (p === 1 ? 12 : 0) : h;
  return `${pad(hours)}:${pad(m)}` + (options.seconds ? `:${pad(s)}` : '');
}

function toSegments(
  specs: readonly RubySegmentSpec[],
  value: string | null,
  options: TimeOptions,
): Array<number | null> {
  const total = secondsOf(value, options.seconds);
  if (total === null) {
    return specs.map(() => null);
  }
  const [h, m, s] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60];
  const parts: Record<string, number> = {
    h: options.hour12 ? nonZeroOr(h % 12, 12) : h,
    m,
    s,
    p: h >= 12 ? 1 : 0,
  };
  return specs.map((spec) => parts[spec.key]);
}

/**
 * A time input made of hour and minute segments (seconds with `seconds`, the day period with
 * `hour12`). Each segment is a spin button: arrows step and wrap, digits type and move on,
 * Backspace clears. `value` is "HH:mm" (or "HH:mm:ss") in 24-hour time, or null while incomplete
 * or outside `min` and `max`.
 *
 *   <ruby-time-field [(value)]="start" aria-label="Start time" />
 *   <ruby-time-field hour12 [(value)]="start" />
 *   <ruby-time-field min="09:00" max="17:30" minuteStep="15" [(value)]="slot" />
 *   <ruby-time-field formControlName="start" />              reactive and template forms
 */
@Component({
  selector: 'ruby-time-field',
  imports: [RubyField, RubyIcon, RubyIconButton, RubySegments],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyTimeField)],
  hostDirectives: [{ directive: NgpFormControl, inputs: ['id'] }],
  host: {
    class: 'ruby-time-field',
    role: 'group',
    '[attr.aria-label]': 'label()',
  },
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
        [readonly]="readonly()"
      />
      @if (showClear()) {
        <button
          rubyIconButton
          type="button"
          size="sm"
          round
          class="ruby-time-clear"
          [icon]="clearIcon"
          [attr.data-empty]="hasValue() ? null : ''"
          [attr.tabindex]="hasValue() ? 0 : -1"
          [attr.aria-hidden]="!hasValue() || null"
          [aria-label]="labels.clear"
          (click)="clear($event)"
        ></button>
      }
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
    .ruby-time-clear[data-size] {
      --h: calc(22px * var(--density));
      flex: none;
      margin-left: auto;
      transition:
        opacity var(--t-hover) var(--ease-out),
        transform var(--t-hover) var(--ease-spring);
    }
    .ruby-time-clear[data-empty] {
      opacity: 0;
      transform: scale(0.85);
      pointer-events: none;
    }
  `,
})
export class RubyTimeField extends RubyFormControl<string | null> {
  readonly label = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly value = model<string | null>(null);
  /** 12-hour clock with a day period. Defaults to `provideRuby({ dates: { hour12 } })`, else 24-hour. */
  readonly hour12 = input(inject(RUBY_CONFIG).dates?.hour12 ?? false, {
    transform: booleanAttribute,
  });
  /** A seconds segment; the value becomes "HH:mm:ss". */
  readonly seconds = input(false, { transform: booleanAttribute });
  /** The earliest time, "HH:mm" or "HH:mm:ss". An earlier time leaves the value null. */
  readonly min = input<string>();
  /** The latest time, "HH:mm" or "HH:mm:ss". A later time leaves the value null. */
  readonly max = input<string>();
  /** What the arrow keys step the minutes by, landing on its multiples. Typed minutes stay exact. */
  readonly minuteStep = input(injectRubyDefaults('timeField').minuteStep ?? 1, {
    transform: numberAttribute,
  });
  /** A button at the end of the field that empties the time. */
  readonly clearable = input(false, { transform: booleanAttribute });

  protected readonly clock = rubyClock;
  protected readonly clearIcon = rubyX;
  protected readonly labels = injectRubyLabels();
  private readonly locale = injectRubyLocale();
  private readonly options = computed((): TimeOptions => ({
    hour12: this.hour12(),
    seconds: this.seconds(),
    minuteStep: Number.isFinite(this.minuteStep()) ? Math.max(1, Math.round(this.minuteStep())) : 1,
  }));
  protected readonly specs = computed(() => timeSpecs(this.labels, this.locale(), this.options()));
  /** The segments keep partial input (an hour without minutes) that `value` cannot hold. */
  protected readonly parts = linkedSignal(() =>
    toSegments(this.specs(), this.value(), this.options()),
  );
  protected readonly hasValue = computed(() => this.parts().some((p) => p !== null));
  protected readonly showClear = computed(
    () => this.clearable() && !this.isDisabled() && !this.readonly(),
  );

  protected readonly control = this.value;
  protected readonly empty = null;

  override writeValue(value: string | null | undefined): void {
    super.writeValue(value);
    this.parts.set(toSegments(this.specs(), this.value(), this.options()));
  }

  protected change(parts: Array<number | null>): void {
    const typed = toValue(this.specs(), parts, this.options());
    const value = this.inRange(typed) ? typed : null;
    // Partial input keeps a null value; only tell the form when the value itself changed.
    if (value !== this.value()) {
      this.commit(value);
    }
    this.parts.set(parts);
  }

  /** Empties every segment and focuses the first one again. */
  protected clear(event: MouseEvent): void {
    // The field's own click would focus the segment under the pointer instead.
    event.stopPropagation();
    this.change(this.parts().map(() => null));
    this.focus();
  }

  private inRange(value: string | null): boolean {
    const time = secondsOf(value, true);
    if (time === null) {
      return false;
    }
    const [min, max] = [secondsOf(this.min(), true), secondsOf(this.max(), true)];
    return (min === null || time >= min) && (max === null || time <= max);
  }
}
