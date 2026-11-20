import { ChangeDetectionStrategy, Component, Directive, Signal, computed, inject, input, linkedSignal, numberAttribute } from '@angular/core';
import { NgpProgress } from 'ng-primitives/progress';
import { DOT_ORDER, DotMask, DotOrder, DotShape } from './dot-engine';
import { DOT_FONT_3X5, dotText } from './dot-font';
import { DotFrame, dotHash } from './dot-frame';
import { cellMask, ringCells } from './dot-geometry';
import { RuDotMatrix } from './dot-matrix';
import { RuDotText } from './dot-text';

const PROGRESS = { directive: NgpProgress, inputs: ['ngpProgressValue: value', 'ngpProgressMin: min', 'ngpProgressMax: max'] };

/** `label` names the host's progressbar or meter role, as on `ru-progress`. */
@Directive({ host: { '[attr.aria-label]': 'label() ?? null' } })
export class RuDotLabel {
  readonly label = input<string>();
}
export const DOT_LABEL = { directive: RuDotLabel, inputs: ['label'] };

/** The progress value as 0..1, with the value it changed from, so fills grow from the old edge. */
function progressChange(): Signal<{ to: number; from: number }> {
  const progress = inject(NgpProgress);
  const fraction = computed(() => {
    const span = progress.max() - progress.min();
    return span > 0 ? Math.min(1, Math.max(0, ((progress.value() ?? 0) - progress.min()) / span)) : 0;
  });
  return linkedSignal<number, { to: number; from: number }>({
    source: fraction,
    computation: (to, prev) => ({ to, from: prev?.value.to ?? 0 }),
  });
}

/** Fill level of the dot at `index` when `count` dots show `fraction`; the edge dot is partly lit. */
const fill = (fraction: number, count: number, index: number) => Math.min(1, Math.max(0, fraction * count - index));

/** A linear progress bar of dots. The edge dot lights partway, so the bar moves smoothly. */
@Component({
  selector: 'ru-dot-bar',
  imports: [RuDotMatrix],
  hostDirectives: [PROGRESS, DOT_LABEL],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-matrix [cols]="cols()" [rows]="rows()" [dot]="dot()" [shape]="shape()" [frame]="frame()" [order]="order()" [stagger]="260" />
  `,
  host: { style: 'display: inline-flex' },
})
export class RuDotBar {
  readonly cols = input(24, { transform: numberAttribute });
  readonly rows = input(2, { transform: numberAttribute });
  readonly dot = input(6, { transform: numberAttribute });
  readonly shape = input<DotShape>('round');
  readonly color = input(0, { transform: numberAttribute });

  private readonly change = progressChange();
  protected readonly frame = computed(() => DotFrame.of(this.cols(), this.rows(), (x) => [fill(this.change().to, this.cols(), x), this.color()]));
  /** Dots light outward from the old edge. */
  protected readonly order = computed(() => DOT_ORDER.radial(this.change().from * this.cols(), (this.rows() - 1) / 2));
}

/** A ring of dots that fills clockwise from 12 o'clock, with the value in small digits inside. */
@Component({
  selector: 'ru-dot-ring',
  imports: [RuDotMatrix],
  hostDirectives: [PROGRESS, DOT_LABEL],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-matrix
      [cols]="size()"
      [rows]="size()"
      [dot]="dot()"
      [shape]="shape()"
      [mask]="mask()"
      [frame]="frame()"
      [order]="order()"
      [stagger]="320"
    />
  `,
  host: { style: 'display: inline-flex' },
})
export class RuDotRing {
  /** Grid size; the ring is the largest circle that fits. */
  readonly size = input(15, { transform: numberAttribute });
  readonly dot = input(6, { transform: numberAttribute });
  readonly shape = input<DotShape>('round');
  readonly color = input(0, { transform: numberAttribute });
  /** Text in the middle. Defaults to the percentage; pass '' for none. */
  readonly text = input<string | undefined>(undefined);

  private readonly change = progressChange();
  protected readonly mask = computed(() => ringMask(this.size()));
  protected readonly frame = computed(() =>
    ringFrame(this.size(), this.change().to, this.text() ?? String(Math.round(this.change().to * 100)), this.color()),
  );
  protected readonly order = computed(() => ringOrder(this.size(), this.change().from));
}

/** A ring filled to `fraction` clockwise from 12 o'clock, with `text` in 3×5 digits in the middle. */
export function ringFrame(size: number, fraction: number, text: string, color = 0): DotFrame {
  const ring = ringCells(size);
  const frame = new DotFrame(size, size);
  ring.forEach((c, i) => frame.set(c.x, c.y, fill(fraction, ring.length, i), color));
  const label = dotText(text, { font: DOT_FONT_3X5, color: 3 });
  return frame.draw(label, Math.round((size - label.cols) / 2), Math.round((size - label.rows) / 2));
}

/** Wells only on the ring; the digits inside light on the bare surface. */
export function ringMask(size: number): DotMask {
  return cellMask(ringCells(size));
}

/** Ring dots change along the ring outward from the old edge; the digits dissolve. */
export function ringOrder(size: number, from: number): DotOrder {
  const ring = ringCells(size);
  const index = new Map(ring.map((c, i) => [c.y * size + c.x, i]));
  return (x, y) => {
    const i = index.get(y * size + x);
    return i === undefined ? dotHash(x, y) * 0.4 : Math.abs(i - from * ring.length) / ring.length;
  };
}

/** The progress value as a percentage in the dot font; digits morph as the value changes. */
@Component({
  selector: 'ru-dot-percent',
  imports: [RuDotText],
  hostDirectives: [PROGRESS, DOT_LABEL],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-dot-text [text]="text()" [cells]="4" align="end" morph="travel" [dot]="dot()" [shape]="shape()" [color]="color()" />`,
  host: { style: 'display: inline-flex' },
})
export class RuDotPercent {
  readonly dot = input(6, { transform: numberAttribute });
  readonly shape = input<DotShape>('round');
  readonly color = input(0, { transform: numberAttribute });

  private readonly change = progressChange();
  protected readonly text = computed(() => `${Math.round(this.change().to * 100)}%`);
}
