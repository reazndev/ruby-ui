import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, numberAttribute } from '@angular/core';
import { NgpMeter } from 'ng-primitives/meter';
import { DOT_ORDER, DotLoop, DotShape } from './dot-engine';
import { DOT_FONT_5X7, dotText, dotTextWidth } from './dot-font';
import { DotFrame } from './dot-frame';
import { RuDotMatrix } from './dot-matrix';
import { DOT_LABEL, ringFrame, ringMask, ringOrder } from './dot-progress';

/** `m:ss`, or `h:mm:ss` from an hour up. */
function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const pad = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

const DIGITS_CELLS = 5;
const RING = 19;

/**
 * A countdown in dots. `digits` shows the time with a bar of the time left under it; `ring` drains
 * a ring around the time. The caller owns the clock and passes the seconds left.
 */
@Component({
  selector: 'ru-dot-countdown',
  imports: [RuDotMatrix],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-matrix
      [cols]="frame().cols"
      [rows]="frame().rows"
      [dot]="dot()"
      [shape]="shape()"
      [mask]="variant() === 'ring' ? ringMask : null"
      [frame]="frame()"
      [morph]="variant() === 'digits' ? 'travel' : 'fade'"
      [order]="order()"
    />
  `,
  host: { role: 'timer', '[attr.aria-label]': 'label()', style: 'display: inline-flex' },
})
export class RuDotCountdown {
  /** Seconds left. */
  readonly remaining = input.required({ transform: numberAttribute });
  /** Seconds at the start, for the bar or ring. */
  readonly total = input(60, { transform: numberAttribute });
  readonly variant = input<'digits' | 'ring'>('digits');
  readonly dot = input(5, { transform: numberAttribute });
  readonly shape = input<DotShape>('round');

  protected readonly ringMask = ringMask(RING);
  protected readonly label = computed(() => clock(this.remaining()));
  private readonly fraction = computed(() => Math.min(1, Math.max(0, this.remaining() / (this.total() || 1))));
  private readonly change = linkedSignal<number, { to: number; from: number }>({
    source: this.fraction,
    computation: (to, prev) => ({ to, from: prev?.value.to ?? 1 }),
  });

  protected readonly frame = computed(() => {
    const { to } = this.change();
    if (this.variant() === 'ring') return ringFrame(RING, to, this.label());
    const width = dotTextWidth(DIGITS_CELLS);
    const lit = Math.round(to * width);
    return new DotFrame(width, DOT_FONT_5X7.height + 2)
      .draw(dotText(this.label(), { cells: DIGITS_CELLS, align: 'end', color: 3 }))
      .draw(DotFrame.of(width, 1, (x) => (x < lit ? 1 : 0)), 0, DOT_FONT_5X7.height + 1);
  });

  protected readonly order = computed(() =>
    this.variant() === 'ring' ? ringOrder(RING, this.change().from) : DOT_ORDER.random,
  );
}

/** Battery body: an outline with a nub, and a fill area inside it with a one-dot gap. */
const BATTERY = { cols: 14, rows: 7, fillX: 2, fillY: 2, fillCols: 9, fillRows: 3 } as const;

/** Wells on the outline, the nub and the fill area; the gap between them stays bare. */
function batteryMask(x: number, y: number): boolean {
  const { cols, rows, fillX, fillY, fillCols, fillRows } = BATTERY;
  const body = x < cols - 1;
  const edge = body && (x === 0 || y === 0 || x === cols - 2 || y === rows - 1);
  const nub = !body && y >= 2 && y <= 4;
  const inside = x >= fillX && x < fillX + fillCols && y >= fillY && y < fillY + fillRows;
  return edge || nub || inside;
}

function batteryFrame(level: number, color: number, glint = -1): DotFrame {
  const { cols, rows, fillX, fillY, fillCols, fillRows } = BATTERY;
  return DotFrame.of(cols, rows, (x, y) => {
    const body = x < cols - 1;
    const edge = body && (x === 0 || y === 0 || x === cols - 2 || y === rows - 1);
    const nub = !body && y >= 2 && y <= 4;
    if (edge || nub) return [0.45, 3];
    const fx = x - fillX;
    if (fx < 0 || fx >= fillCols || y < fillY || y >= fillY + fillRows) return 0;
    const lit = Math.min(1, Math.max(0, level * fillCols - fx));
    const shine = glint < 0 ? 0 : Math.max(0, 1 - Math.abs(fx - glint) / 1.5);
    return [lit > 0 ? Math.min(1, lit * (0.75 + 0.25 * shine) + shine * 0.25) : shine * 0.5, color];
  });
}

/** A battery level in dots. Low levels turn ruby; charging runs a glint through the fill. */
@Component({
  selector: 'ru-dot-battery',
  imports: [RuDotMatrix],
  hostDirectives: [{ directive: NgpMeter, inputs: ['ngpMeterValue: value', 'ngpMeterMax: max'] }, DOT_LABEL],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-matrix
      [cols]="cols"
      [rows]="rows"
      [dot]="dot()"
      [shape]="shape()"
      [mask]="mask"
      [frame]="frame()"
      [loop]="charging() ? loop() : null"
      [order]="order"
    />
  `,
  host: { style: 'display: inline-flex' },
})
export class RuDotBattery {
  readonly charging = input(false);
  /** At or below this share (0..1) the fill turns ruby. */
  readonly low = input(0.2, { transform: numberAttribute });
  readonly dot = input(6, { transform: numberAttribute });
  readonly shape = input<DotShape>('round');

  protected readonly cols = BATTERY.cols;
  protected readonly rows = BATTERY.rows;
  protected readonly order = DOT_ORDER.wave;
  protected readonly mask = batteryMask;
  private readonly meter = inject(NgpMeter);
  private readonly level = computed(() => {
    const span = this.meter.max() - this.meter.min();
    return span > 0 ? Math.min(1, Math.max(0, (this.meter.value() - this.meter.min()) / span)) : 0;
  });
  private readonly color = computed(() => (this.level() <= this.low() ? 0 : 3));

  protected readonly frame = computed(() => batteryFrame(this.level(), this.color()));
  protected readonly loop = computed<DotLoop>(() => {
    const level = this.level();
    const color = this.color();
    const span = BATTERY.fillCols + 3;
    return {
      cols: BATTERY.cols,
      rows: BATTERY.rows,
      mask: batteryMask,
      still: 0.5,
      frame: (t, out) => out.draw(batteryFrame(level, color, ((t / 1.4) % 1) * span - 1.5)),
    };
  });
}
