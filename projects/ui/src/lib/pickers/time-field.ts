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
import { RuFormControl, provideValueAccessor } from '../choice/form-control';
import { RuField } from '../fields/field';
import { RuIcon } from '../icons/icon';
import { ruClock } from '../icons/icons';
import { RuSegmentSpec, RuSegments, RuSegmentsLook } from './segments';

const HOURS_24: RuSegmentSpec = { key: 'h', label: 'Hours', min: 0, max: 23, digits: 2, placeholder: '––', separator: ':' };
const HOURS_12: RuSegmentSpec = { ...HOURS_24, min: 1, max: 12 };
const MINUTES: RuSegmentSpec = { key: 'm', label: 'Minutes', min: 0, max: 59, digits: 2, placeholder: '––' };
const PERIOD: RuSegmentSpec = { key: 'p', label: 'AM or PM', min: 0, max: 1, digits: 2, names: ['AM', 'PM'], placeholder: '––' };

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
 *   <ru-time-field [(value)]="start" aria-label="Start time" />
 *   <ru-time-field look="thumb" hour12 [(value)]="start" />
 *   <ru-time-field formControlName="start" />              reactive and template forms
 */
@Component({
  selector: 'ru-time-field',
  imports: [RuField, RuIcon, RuSegments],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RuTimeField)],
  host: { class: 'ru-time-field', role: 'group', '[attr.data-look]': 'look()' },
  template: `
    <ru-field (click)="segments.focusFirst()">
      <ru-icon [icon]="clock" />
      <ru-segments #segments [specs]="specs()" [values]="parts()" (valuesChange)="change($event)" [look]="look()" [disabled]="isDisabled()" />
    </ru-field>
  `,
  styles: `
    .ru-time-field { display: inline-block; vertical-align: top; }
    .ru-time-field > .ru-field { gap: 6px; padding-left: 12px; padding-right: 8px; cursor: default; }
    .ru-time-field[data-look='thumb'] > .ru-field { padding-right: 5px; }
  `,
})
export class RuTimeField extends RuFormControl<string | null> {
  readonly value = model<string | null>(null);
  readonly hour12 = input(false, { transform: booleanAttribute });
  readonly look = input<RuSegmentsLook>('well');

  protected readonly clock = ruClock;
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
