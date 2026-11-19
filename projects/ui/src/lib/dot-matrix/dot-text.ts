import { ChangeDetectionStrategy, Component, computed, input, numberAttribute } from '@angular/core';
import { DOT_ORDER, DotOrder, DotShape } from './dot-engine';
import { DOT_FONT_3X5, DOT_FONT_5X7, dotText } from './dot-font';
import { DotMorph, RuDotMatrix } from './dot-matrix';

/**
 * Text in the dot font. Changes animate per dot: `fade` dissolves old dots out while new ones fade
 * in with a stagger, `travel` moves the lit dots to their new places.
 */
@Component({
  selector: 'ru-dot-text',
  imports: [RuDotMatrix],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-matrix
      [cols]="frame().cols"
      [rows]="frame().rows"
      [dot]="dot()"
      [gap]="gap()"
      [shape]="shape()"
      [frame]="frame()"
      [morph]="morph()"
      [order]="order()"
    />
  `,
  host: { role: 'img', '[attr.aria-label]': 'text()', style: 'display: inline-flex' },
})
export class RuDotText {
  readonly text = input('');
  readonly font = input<'5x7' | '3x5'>('5x7');
  /** Width in characters; defaults to the text length. Fix it for values that change length. */
  readonly cells = input<number | undefined>(undefined);
  readonly align = input<'start' | 'center' | 'end'>('start');
  readonly color = input(0, { transform: numberAttribute });
  readonly morph = input<DotMorph>('fade');
  /** Stagger pattern for `fade`. */
  readonly order = input<DotOrder>(DOT_ORDER.random);
  readonly dot = input(6, { transform: numberAttribute });
  readonly gap = input<number | undefined>(undefined);
  readonly shape = input<DotShape>('round');

  protected readonly frame = computed(() =>
    dotText(this.text(), {
      font: this.font() === '3x5' ? DOT_FONT_3X5 : DOT_FONT_5X7,
      cells: this.cells(),
      align: this.align(),
      color: this.color(),
    }),
  );
}
