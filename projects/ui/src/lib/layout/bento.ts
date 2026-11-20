import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, input, numberAttribute } from '@angular/core';

const span = (max: number) => (v: unknown) => Math.max(1, Math.min(max, Math.round(numberAttribute(v, 1))));

/**
 * One cell of a bento grid, spanning `cols` columns and `rows` rows. Put a `ru-card` in it, or
 * make the cell the card: `<ru-card ruBentoItem cols="2">`.
 */
@Directive({
  selector: '[ruBentoItem]',
  host: {
    class: 'ru-bento-item',
    '[attr.data-cols]': 'cols()',
    '[style.--cols]': 'cols()',
    '[style.--rows]': 'rows()',
  },
})
export class RuBentoItem {
  readonly cols = input(1, { transform: span(4) });
  readonly rows = input(1, { transform: span(4) });
}

/**
 * A grid of cards with mixed spans. Four columns (or `columns`) fold to two below 640px of
 * container width, wider cells folding with them, and to one below 300px. Two columns never fold.
 * Cards can notch into their neighbours with `ru-card`'s `notchTarget` pointing at a shared hub.
 *
 *   <ru-bento>
 *     <ru-card ruBentoItem cols="2" rows="2">…</ru-card>
 *     <ru-card ruBentoItem>…</ru-card>
 *   </ru-bento>
 */
@Component({
  selector: 'ru-bento',
  template: '<div class="ru-bento-grid"><ng-content /></div>',
  host: {
    class: 'ru-bento',
    '[attr.data-columns]': 'columns()',
    '[style.--bento-cols]': 'columns()',
    '[style.--row]': 'rowHeight()',
  },
  styles: `
    .ru-bento { display: block; container-type: inline-size; }
    .ru-bento-grid {
      --cols-n: var(--bento-cols);
      position: relative;
      display: grid;
      grid-template-columns: repeat(var(--cols-n), minmax(0, 1fr));
      grid-auto-rows: var(--row);
      grid-auto-flow: dense;
      gap: calc(var(--space-4, 12px) * var(--density, 1));
    }
    .ru-bento-item {
      grid-column: span var(--cols, 1);
      grid-row: span var(--rows, 1);
      min-width: 0;
    }
    @container (max-width: 640px) {
      .ru-bento:not([data-columns='1'], [data-columns='2']) .ru-bento-grid { --cols-n: 2; }
      .ru-bento:not([data-columns='1'], [data-columns='2']) .ru-bento-item:is([data-cols='3'], [data-cols='4']) { grid-column: span 2; }
    }
    @container (max-width: 300px) {
      .ru-bento:not([data-columns='1'], [data-columns='2']) .ru-bento-grid { --cols-n: 1; }
      .ru-bento:not([data-columns='1'], [data-columns='2']) .ru-bento-item { grid-column: span 1; }
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuBento {
  readonly columns = input(4, { transform: span(4) });
  /** Height of one row track. */
  readonly rowHeight = input('136px');
}
