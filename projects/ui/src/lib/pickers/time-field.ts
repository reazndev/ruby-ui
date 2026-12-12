import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
  model,
} from '@angular/core';
import { RubyFormControl, provideValueAccessor } from '../choice/form-control';
import { RubyField } from '../fields/field';
import { RubyIcon } from '../icons/icon';
import { rubyClock } from '../icons/icons';
import { RubySegmentSpec, RubySegments } from './segments';

const HOURS_24: RubySegmentSpec = { key: 'h', label: 'Hours', min: 0, max: 23, digits: 2, placeholder: '––', separator: ':' };
const HOURS_12: RubySegmentSpec = { ...HOURS_24, min: 1, max: 12 };
const MINUTES: RubySegmentSpec = { key: 'm', label: 'Minutes', min: 0, max: 59, digits: 2, placeholder: '––' };
const PERIOD: RubySegmentSpec = { key: 'p', label: 'AM or PM', min: 0, max: 1, digits: 2, names: ['AM', 'PM'], placeholder: '––' };

/** "HH:mm" (24 h) from the segment values, or null while any part is empty. */
function toValue([h, m, p]: (number | null)[], hour12: boolean): string | null {
  if (h === null || m === null || (hour12 && p === null)) return null;
  const hours = hour12 ? (h % 12) + (p === 1 ? 12 : 0) : h;
  return `${String(hours).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function toSegments(value: string | null, hour12: boolean): (number | null)[] {
  const match = /^(\d{1,2}):(\d{2})/.exec(value ?? '');
  if (!match) return hour12 ? [null, null, null] : [null, null];
  const [h, m] = [+match[1], +match[2]];
  return hour12 ? [h % 12 || 12, m, h >= 12 ? 1 : 0] : [h, m];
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
  host: { class: 'ruby-time-field', role: 'group' },
  template: `
    <ruby-field (click)="segments.focusFirst()">
      <ruby-icon [icon]="clock" />
      <ruby-segments #segments [specs]="specs()" [values]="parts()" (valuesChange)="change($event)" look="thumb" [disabled]="isDisabled()" />
    </ruby-field>
  `,
  styles: `
    .ruby-time-field { display: inline-block; vertical-align: top; }
    .ruby-time-field > .ruby-field { gap: 6px; padding-left: 12px; padding-right: 5px; cursor: default; }
  `,
})
export class RubyTimeField extends RubyFormControl<string | null> {
  readonly value = model<string | null>(null);
  readonly hour12 = input(false, { transform: booleanAttribute });

  protected readonly clock = rubyClock;
  protected readonly specs = computed(() => (this.hour12() ? [HOURS_12, MINUTES, PERIOD] : [HOURS_24, MINUTES]));
  /** The segments keep partial input (an hour without minutes) that `value` cannot hold. */
  protected readonly parts = linkedSignal<{ value: string | null; hour12: boolean }, (number | null)[]>({
    source: () => ({ value: this.value(), hour12: this.hour12() }),
    // A value we just emitted came from these segments; keep them, partial input included.
    computation: (src, prev) => (prev && src.value === this.emitted && src.hour12 === prev.source.hour12 ? prev.value : toSegments(src.value, src.hour12)),
  });
  private emitted: string | null | undefined;

  protected readonly control = this.value;
  protected readonly empty = null;

  protected change(parts: (number | null)[]): void {
    this.parts.set(parts);
    const value = toValue(parts, this.hour12());
    this.emitted = value;
    // Partial input keeps a null value; only tell the form when the value itself changed.
    if (value !== this.value()) this.commit(value);
  }
}
