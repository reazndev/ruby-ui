import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  model,
  signal,
  viewChildren,
} from '@angular/core';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RuIndicator } from '../foundations/indicator';
import { RuShape } from '../foundations/shape';

/** One editable part of a time or date field: hours, minutes, day, month, year, AM/PM. */
export interface RuSegmentSpec {
  readonly key: string;
  /** Accessible name, e.g. "Hours". */
  readonly label: string;
  readonly min: number;
  readonly max: number;
  /** Digits shown, e.g. 2 for "09". */
  readonly digits: number;
  /** Text shown for a value instead of the number (AM/PM). */
  readonly names?: readonly string[];
  /** Text shown while empty. */
  readonly placeholder: string;
  /** What follows this segment, e.g. ":" or "/". */
  readonly separator?: string;
}

/**
 * - `well`: segments in a −1 pill; the focused one gets a ruby tint.
 * - `thumb`: a raised thumb springs to the focused segment (sliding indicator).
 * - `roll`: like `well`, and digits roll to each new value.
 */
export type RuSegmentsLook = 'well' | 'thumb' | 'roll';

/** What a key press does to a segment. `advance` moves focus to the next segment. */
export interface SegmentStep {
  value: number | null;
  buffer: string;
  advance: boolean;
}

const wrap = (v: number, min: number, max: number) => min + ((((v - min) % (max - min + 1)) + (max - min + 1)) % (max - min + 1));

/**
 * The keyboard model of one segment, shared by every segmented field. Arrows step and wrap,
 * PageUp/PageDown step by a tenth of the range, Home/End jump to the ends, digits type (the
 * segment moves on once no further digit could fit), Backspace clears. Returns null for keys the
 * segment does not handle.
 */
export function segmentKey(spec: RuSegmentSpec, value: number | null, buffer: string, key: string): SegmentStep | null {
  const step = (by: number): SegmentStep => ({ value: wrap((value ?? (by > 0 ? spec.min - 1 : spec.max + 1)) + by, spec.min, spec.max), buffer: '', advance: false });
  const big = Math.max(1, Math.round((spec.max - spec.min + 1) / 10));
  switch (key) {
    case 'ArrowUp':
      return step(1);
    case 'ArrowDown':
      return step(-1);
    case 'PageUp':
      return step(big);
    case 'PageDown':
      return step(-big);
    case 'Home':
      return { value: spec.min, buffer: '', advance: false };
    case 'End':
      return { value: spec.max, buffer: '', advance: false };
    case 'Backspace':
    case 'Delete':
      return { value: null, buffer: '', advance: false };
  }
  if (spec.names) {
    const index = spec.names.findIndex((n) => n.toLowerCase().startsWith(key.toLowerCase()));
    return index < 0 ? null : { value: spec.min + index, buffer: '', advance: true };
  }
  if (!/^\d$/.test(key)) return null;
  const typed = buffer + key;
  const n = Number(typed);
  if (n > spec.max) {
    // Too big with the old digits: start over with this one.
    const fresh = Number(key);
    return { value: Math.max(spec.min, fresh), buffer: key, advance: fresh * 10 > spec.max };
  }
  const full = typed.length >= spec.digits || n * 10 > spec.max;
  return { value: n < spec.min && full ? spec.min : n, buffer: full ? '' : typed, advance: full };
}

/**
 * A row of spin-button segments, the base of the time field and the segmented date field. Each
 * segment is a tab stop with role spinbutton; Left and Right also move between them.
 */
@Component({
  selector: 'ru-segments',
  imports: [RuSlidingNumber, RuIndicator, RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-segments',
    '[attr.data-look]': 'look()',
    role: 'group',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '(focusout)': 'blur($event)',
  },
  template: `
    @if (look() === 'thumb') {
      <span class="ru-segment-thumb" [ruIndicator]="focusedEl()" ruShape data-layer="1" data-paint="control"></span>
    }
    @for (spec of specs(); track spec.key; let i = $index) {
      <span
        #segment
        class="ru-segment"
        role="spinbutton"
        [attr.tabindex]="disabled() ? -1 : 0"
        inputmode="numeric"
        [attr.aria-label]="spec.label"
        [attr.aria-valuemin]="spec.min"
        [attr.aria-valuemax]="spec.max"
        [attr.aria-valuenow]="values()[i]"
        [attr.aria-valuetext]="text(spec, values()[i])"
        [attr.data-empty]="values()[i] === null ? '' : null"
        [attr.data-focused]="focused() === i ? '' : null"
        (focus)="focus(i)"
        (keydown)="key($event, i)"
        >@if (look() === 'roll' && values()[i] !== null && !spec.names) {<ru-sliding-number
            [value]="values()[i]!"
            [format]="{ minimumIntegerDigits: spec.digits, useGrouping: false }"
          />} @else {<span>{{ text(spec, values()[i]) }}</span>}</span
      >
      @if (spec.separator) {
        <span class="ru-segment-sep" aria-hidden="true">{{ spec.separator }}</span>
      }
    }
  `,
  styleUrl: './segments.scss',
})
export class RuSegments {
  readonly specs = input.required<readonly RuSegmentSpec[]>();
  readonly values = model.required<(number | null)[]>();
  readonly look = input<RuSegmentsLook>('well');
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly focused = signal<number | null>(null);
  private readonly segments = viewChildren<ElementRef<HTMLElement>>('segment');
  protected readonly focusedEl = computed(() => {
    const i = this.focused();
    return i === null ? null : (this.segments()[i]?.nativeElement ?? null);
  });
  private buffer = '';

  protected text(spec: RuSegmentSpec, value: number | null): string {
    if (value === null) return spec.placeholder;
    if (spec.names) return spec.names[value - spec.min];
    return String(value).padStart(spec.digits, '0');
  }

  protected focus(i: number): void {
    if (this.focused() !== i) this.buffer = '';
    this.focused.set(i);
  }

  protected blur(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !(event.currentTarget as HTMLElement).contains(next)) this.focused.set(null);
  }

  protected key(event: KeyboardEvent, i: number): void {
    if (this.disabled()) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      this.move(i + (event.key === 'ArrowRight' ? 1 : -1));
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const spec = this.specs()[i];
    const step = segmentKey(spec, this.values()[i], this.buffer, event.key);
    if (!step) return;
    event.preventDefault();
    this.buffer = step.buffer;
    this.values.update((list) => list.map((v, j) => (j === i ? step.value : v)));
    if (step.advance) this.move(i + 1);
  }

  /** Focuses the first segment. */
  focusFirst(): void {
    if (this.disabled()) return;
    this.segments()[0]?.nativeElement.focus();
  }

  private move(i: number): void {
    this.segments()[i]?.nativeElement.focus();
  }
}
