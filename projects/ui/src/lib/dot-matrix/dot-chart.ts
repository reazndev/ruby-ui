import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, linkedSignal, model, numberAttribute, signal, viewChild } from '@angular/core';
import { RU_DURATION } from '../foundations/motion/motion';
import { DOT_ORDER, DotOrder, DotShape } from './dot-engine';
import { DotFrame } from './dot-frame';
import { RuDotMatrix } from './dot-matrix';

/** Level of the columns that are not hovered, while one is. */
const DIM = 0.3;

/** Keys that move the active column, as a function of the current column and the column count. */
const KEYS: Record<string, (x: number, n: number) => number> = {
  ArrowLeft: (x) => x - 1,
  ArrowDown: (x) => x - 1,
  ArrowRight: (x) => x + 1,
  ArrowUp: (x) => x + 1,
  Home: () => 0,
  End: (_x, n) => n - 1,
};

/**
 * A bar chart of dots: one column per value. It builds in column by column, bottom up. Hovering
 * picks the nearest column and dims the rest. It takes focus: the arrow keys, Home and End move the
 * active column, and a screen reader hears its position and value.
 */
@Component({
  selector: 'ru-dot-chart',
  imports: [RuDotMatrix],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-matrix
      [cols]="values().length"
      [rows]="rows()"
      [dot]="dot()"
      [gap]="gap()"
      [shape]="shape()"
      [frame]="scene().frame"
      [order]="scene().order"
      [duration]="scene().duration"
      [stagger]="scene().stagger"
    />
    <span class="live" aria-live="polite">{{ announcement() }}</span>
  `,
  styles: `
    :host {
      position: relative;
      display: inline-flex;
      touch-action: pan-y;
      border-radius: 4px;
      outline: none;
    }
    :host(:focus-visible) {
      outline: var(--focus-width) solid var(--focus);
      outline-offset: calc(var(--focus-offset) + 2px);
    }
    .live {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `,
  host: {
    role: 'group',
    tabindex: '0',
    'aria-roledescription': 'chart',
    '[attr.aria-label]': 'values().join(", ")',
    '(pointermove)': 'point($event)',
    '(pointerdown)': 'point($event)',
    '(pointerleave)': 'focused() || active.set(null)',
    '(keydown)': 'key($event)',
    '(focus)': 'focus()',
    '(blur)': 'blur()',
  },
})
export class RuDotChart {
  readonly values = input.required<readonly number[]>();
  readonly rows = input(6, { transform: numberAttribute });
  /** The value of a full column. Defaults to the largest value. */
  readonly max = input<number | undefined>(undefined);
  readonly dot = input(12, { transform: numberAttribute });
  readonly gap = input<number | undefined>(undefined);
  readonly shape = input<DotShape>('round');
  /** Palette index of the bars. */
  readonly color = input(1, { transform: numberAttribute });
  /** A column drawn in color 2, such as today. */
  readonly accent = input<number | null>(null);
  /** The hovered column. */
  readonly active = model<number | null>(null);

  private readonly matrix = viewChild.required(RuDotMatrix);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  /** Focused from the keyboard. A click also focuses the chart, but then the pointer leads. */
  protected readonly focused = signal(false);
  protected readonly announcement = computed(() => {
    const x = this.active();
    const values = this.values();
    return this.focused() && x !== null ? `${x + 1} of ${values.length}: ${values[x]}` : '';
  });

  /** The hovered column and the one hovered before, so un-hover spreads from where it was. */
  private readonly hover = linkedSignal<number | null, { now: number | null; was: number | null }>({
    source: this.active,
    computation: (now, prev) => ({ now, was: prev?.value.now ?? null }),
  });

  protected readonly scene = computed(() => {
    const values = this.values();
    const rows = this.rows();
    const max = this.max() ?? Math.max(1, ...values);
    const { now, was } = this.hover();
    const frame = DotFrame.of(values.length, rows, (x, y) => {
      const lit = Math.round((Math.max(0, values[x]) / max) * rows) >= rows - y;
      const level = now === null || now === x ? 1 : DIM;
      return [lit ? level : 0, x === this.accent() ? 2 : this.color()];
    });
    const from = now ?? was;
    if (from !== null) {
      return { frame, order: DOT_ORDER.radial(from, rows - 1), duration: RU_DURATION.hover, stagger: RU_DURATION.hover };
    }
    const build: DotOrder = (x, y, cols) => (x + (rows - 1 - y) * 0.4) / (cols - 1 + (rows - 1) * 0.4 || 1);
    return { frame, order: build, duration: RU_DURATION.enter, stagger: 50 * values.length + 40 * rows };
  });

  protected point(event: PointerEvent): void {
    this.active.set(this.matrix().cellAt(event).x);
  }

  protected key(event: KeyboardEvent): void {
    const move = KEYS[event.key];
    if (!move) return;
    event.preventDefault();
    this.focused.set(true);
    const n = this.values().length;
    this.active.set(Math.min(n - 1, Math.max(0, move(this.active() ?? n - 1, n))));
  }

  /** Keyboard focus starts on the accent column (today), else on the last one. */
  protected focus(): void {
    if (this.focused() || !this.host.matches(':focus-visible')) return;
    this.focused.set(true);
    if (this.active() === null) this.active.set(this.accent() ?? this.values().length - 1);
  }

  protected blur(): void {
    this.focused.set(false);
    this.active.set(null);
  }
}
