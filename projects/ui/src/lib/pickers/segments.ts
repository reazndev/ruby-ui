import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  input,
  model,
  signal,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';

import { RubyContentSwap } from '../effects/content-swap';
import { RubySlidingNumber } from '../effects/sliding-number';
import { isRtl } from '../foundations/dom';
import { RubyIndicator } from '../foundations/indicator/indicator';
import { RubyShape } from '../foundations/shape/shape';
import { relatedNode, requireElement } from '../foundations/targets';

/** One editable part of a time or date field: hours, minutes, day, month, year, AM/PM. */
export interface RubySegmentSpec {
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
  /** What the arrow keys step by; they land on multiples of it. Default 1. */
  readonly step?: number;
}

/**
 * - `tint`: the focused segment gets the selected tint.
 * - `thumb`: a raised thumb springs to the focused segment (sliding indicator).
 */
export type RubySegmentsLook = 'tint' | 'thumb';

/**
 * What a key press does to a segment. `advance` moves focus to the next segment. `dir` is the
 * way the value went (1 up, -1 down), even when it wrapped; 0 for typed digits, which jump.
 */
interface SegmentStep {
  value: number | null;
  buffer: string;
  advance: boolean;
  dir: number;
}

const withModifier = (event: KeyboardEvent): boolean =>
  event.ctrlKey || event.metaKey || event.altKey;

const wrap = (v: number, min: number, max: number) =>
  min + ((((v - min) % (max - min + 1)) + (max - min + 1)) % (max - min + 1));

/** An arrow press: on to the next multiple of the spec's step that way, wrapping at the ends. */
function snapStep(spec: RubySegmentSpec, value: number | null, dir: 1 | -1): SegmentStep {
  const size = spec.step ?? 1;
  const last = spec.min + Math.floor((spec.max - spec.min) / size) * size;
  let next: number;
  if (value === null) {
    next = dir > 0 ? spec.min : last;
  } else if (dir > 0) {
    next = spec.min + (Math.floor((value - spec.min) / size) + 1) * size;
  } else {
    next = spec.min + (Math.ceil((value - spec.min) / size) - 1) * size;
  }
  if (next > last) {
    next = spec.min;
  } else if (next < spec.min) {
    next = last;
  }
  return { value: next, buffer: '', advance: false, dir };
}

/**
 * The keyboard model of one segment, shared by every segmented field. Arrows step and wrap,
 * PageUp/PageDown step by a tenth of the range, Home/End jump to the ends, digits type (the
 * segment moves on once no further digit could fit), Backspace clears. Returns null for keys the
 * segment does not handle.
 */
export function segmentKey(
  spec: RubySegmentSpec,
  value: number | null,
  buffer: string,
  key: string,
): SegmentStep | null {
  const step = (by: number): SegmentStep => ({
    value: wrap((value ?? (by > 0 ? spec.min - 1 : spec.max + 1)) + by, spec.min, spec.max),
    buffer: '',
    advance: false,
    dir: Math.sign(by),
  });
  const big = Math.max(1, Math.round((spec.max - spec.min + 1) / 10));
  switch (key) {
    case 'ArrowUp':
      return snapStep(spec, value, 1);
    case 'ArrowDown':
      return snapStep(spec, value, -1);
    case 'PageUp':
      return step(big);
    case 'PageDown':
      return step(-big);
    case 'Home':
      return { value: spec.min, buffer: '', advance: false, dir: -1 };
    case 'End':
      return { value: spec.max, buffer: '', advance: false, dir: 1 };
    case 'Backspace':
    case 'Delete':
      return { value: null, buffer: '', advance: false, dir: 0 };
  }
  if (spec.names) {
    const index = spec.names.findIndex((n) => n.toLowerCase().startsWith(key.toLowerCase()));
    return index < 0
      ? null
      : {
          value: spec.min + index,
          buffer: '',
          advance: true,
          dir: Math.sign(index - ((value ?? spec.min) - spec.min)),
        };
  }
  if (!/^\d$/.test(key)) {
    return null;
  }
  const typed = buffer + key;
  const n = Number(typed);
  if (n > spec.max) {
    // Too big with the old digits: start over with this one.
    const fresh = Number(key);
    return {
      value: Math.max(spec.min, fresh),
      buffer: key,
      advance: fresh * 10 > spec.max,
      dir: 0,
    };
  }
  const full = typed.length >= spec.digits || n * 10 > spec.max;
  return {
    value: n < spec.min && full ? spec.min : n,
    buffer: full ? '' : typed,
    advance: full,
    dir: 0,
  };
}

/**
 * A row of spin-button segments, the base of the time field and the segmented date field. Each
 * segment is a tab stop with role spinbutton; Left and Right also move between them. Stepped
 * numbers roll in the direction of the step (sliding number), names slide; typed digits jump.
 */
@Component({
  selector: 'ruby-segments',
  imports: [RubySlidingNumber, RubyContentSwap, RubyIndicator, RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-segments',
    '[attr.data-look]': 'look()',
    role: 'group',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '(focusout)': 'blur($event)',
  },
  template: `
    @if (look() === 'thumb') {
      <span
        class="ruby-segment-thumb"
        [rubyIndicator]="focusedEl()"
        rubyShape
        data-layer="1"
        data-paint="quiet"
      ></span>
    }
    @for (spec of specs(); track spec.key; let i = $index) {
      <span
        #segment
        class="ruby-segment"
        role="spinbutton"
        [attr.tabindex]="disabled() ? -1 : 0"
        inputmode="numeric"
        [attr.aria-label]="spec.label"
        [attr.aria-valuemin]="spec.min"
        [attr.aria-valuemax]="spec.max"
        [attr.aria-valuenow]="values()[i]"
        [attr.aria-valuetext]="text(spec, values()[i])"
        [attr.aria-readonly]="readonly() || null"
        [attr.data-texts]="texts(spec)"
        [attr.data-empty]="values()[i] === null ? '' : null"
        [attr.data-focused]="focused() === i ? '' : null"
        (focus)="focus(i)"
        (keydown)="key($event, i)"
      >
        @if (values()[i] === null) {
          <span>{{ spec.placeholder }}</span>
        } @else if (spec.names) {
          <ruby-content-swap
            [key]="values()[i]"
            [direction]="roll() ?? 1"
            axis="y"
            distance="0.7em"
            >{{ text(spec, values()[i]) }}</ruby-content-swap
          >
        } @else {
          <ruby-sliding-number
            [value]="values()[i]!"
            [direction]="roll()"
            [max]="spec.max"
            [announce]="false"
            [format]="{ minimumIntegerDigits: spec.digits, useGrouping: false }"
          />
        }
      </span>
      @if (spec.separator) {
        <span
          class="ruby-segment-sep"
          aria-hidden="true"
          >{{ spec.separator }}</span
        >
      }
    }
  `,
  styleUrl: './segments.scss',
})
export class RubySegments {
  readonly specs = input.required<readonly RubySegmentSpec[]>();
  readonly values = model.required<Array<number | null>>();
  readonly look = input<RubySegmentsLook>('tint');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The segments still take focus and move with Left and Right, but keys do not change them. */
  readonly readonly = input(false, { transform: booleanAttribute });

  protected readonly focused = signal<number | null>(null);
  private readonly segments = viewChildren<ElementRef<HTMLElement>>('segment');
  protected readonly focusedEl = computed(() => {
    const i = this.focused();
    return i === null ? null : (this.segments()[i]?.nativeElement ?? null);
  });
  private buffer = '';
  /** The values the last key press made and the way they went; other changes follow the value. */
  private readonly lastKey = signal<{ values: Array<number | null>; dir: number } | null>(null);
  protected readonly roll = computed(() => {
    const last = this.lastKey();
    return last && last.values === this.values() ? last.dir : undefined;
  });

  protected text(spec: RubySegmentSpec, value: number | null): string {
    if (value === null) {
      return spec.placeholder;
    }
    if (spec.names) {
      return spec.names[value - spec.min];
    }
    return String(value).padStart(spec.digits, '0');
  }

  protected texts(spec: RubySegmentSpec): string {
    return [spec.placeholder, ...(spec.names ?? ['0'.repeat(spec.digits)])].join('\n');
  }

  /** A lone 0 may start "09"; left on its own below the segment's range, it becomes the lowest value. */
  private settle(): void {
    const i = this.focused();
    const value = i === null ? null : this.values()[i];
    if (i === null || value === null || value >= this.specs()[i].min) {
      return;
    }
    this.values.update((values) => values.map((v, j) => (j === i ? this.specs()[i].min : v)));
  }

  protected focus(i: number): void {
    if (this.focused() !== i) {
      this.settle();
      this.buffer = '';
    }
    this.focused.set(i);
  }

  protected blur(event: FocusEvent): void {
    const next = relatedNode(event.relatedTarget);
    if (!next || !requireElement(event.currentTarget, Element).contains(next)) {
      this.settle();
      this.focused.set(null);
    }
  }

  protected key(event: KeyboardEvent, i: number): void {
    if (this.disabled()) {
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const forward = isRtl(requireElement(event.currentTarget, Element))
        ? 'ArrowLeft'
        : 'ArrowRight';
      this.move(i + (event.key === forward ? 1 : -1));
      return;
    }
    if (this.readonly() || withModifier(event)) {
      return;
    }
    const spec = this.specs()[i];
    const buffer = this.lastKey()?.values === this.values() ? this.buffer : '';
    const step = segmentKey(spec, this.values()[i], buffer, event.key);
    if (!step) {
      return;
    }
    event.preventDefault();
    this.buffer = step.buffer;
    const values = this.values().map((v, j) => (j === i ? step.value : v));
    this.lastKey.set({ values, dir: step.dir });
    this.values.set(values);
    if (step.advance) {
      this.move(i + 1);
    }
  }

  focusAt(event: MouseEvent): void {
    if (this.disabled()) {
      return;
    }
    const segment = requireElement(event.target, Element).closest<HTMLElement>('.ruby-segment');
    (segment ?? this.segments().at(0)?.nativeElement)?.focus();
  }

  private move(i: number): void {
    this.segments()[i]?.nativeElement.focus();
  }
}
