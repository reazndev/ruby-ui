import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, input, numberAttribute } from '@angular/core';

const span = (max: number) => (v: unknown) => Math.max(1, Math.min(max, Math.round(numberAttribute(v, 1))));

/**
 * One cell of a bento grid, spanning `cols` columns and `rows` rows. Put a `ruby-card` in it, or
 * make the cell the card: `<ruby-card rubyBentoItem cols="2">`.
 */
@Directive({
  selector: '[rubyBentoItem]',
  host: {
    class: 'ruby-bento-item',
    '[attr.data-cols]': 'cols()',
    '[style.--cols]': 'cols()',
    '[style.--rows]': 'rows()',
  },
})
export class RubyBentoItem {
  readonly cols = input(1, { transform: span(4) });
  readonly rows = input(1, { transform: span(4) });
}

/**
 * A grid of cards with mixed spans. Four columns (or `columns`) fold to two below 640px of
 * container width, wider cells folding with them, and to one below 300px. Two columns never fold.
 * Cards can notch into their neighbours with `ruby-card`'s `notchTarget` pointing at a shared hub.
 *
 *   <ruby-bento>
 *     <ruby-card rubyBentoItem cols="2" rows="2">…</ruby-card>
 *     <ruby-card rubyBentoItem>…</ruby-card>
 *   </ruby-bento>
 */
@Component({
  selector: 'ruby-bento',
  template: '<div class="ruby-bento-grid"><ng-content /></div>',
  host: {
    class: 'ruby-bento',
    '[attr.data-columns]': 'columns()',
    '[style.--bento-cols]': 'columns()',
    '[style.--row]': 'rowHeight()',
  },
  styles: `
    .ruby-bento { display: block; container-type: inline-size; }
    .ruby-bento-grid {
      --cols-n: var(--bento-cols);
      position: relative;
      display: grid;
      grid-template-columns: repeat(var(--cols-n), minmax(0, 1fr));
      grid-auto-rows: var(--row);
      grid-auto-flow: dense;
      gap: calc(var(--space-4, 12px) * var(--density, 1));
    }
    .ruby-bento-item {
      grid-column: span var(--cols, 1);
      grid-row: span var(--rows, 1);
      min-width: 0;
    }
    @container (max-width: 640px) {
      .ruby-bento:not([data-columns='1'], [data-columns='2']) .ruby-bento-grid { --cols-n: 2; }
      .ruby-bento:not([data-columns='1'], [data-columns='2']) .ruby-bento-item:is([data-cols='3'], [data-cols='4']) { grid-column: span 2; }
    }
    @container (max-width: 300px) {
      .ruby-bento:not([data-columns='1'], [data-columns='2']) .ruby-bento-grid { --cols-n: 1; }
      .ruby-bento:not([data-columns='1'], [data-columns='2']) .ruby-bento-item { grid-column: span 1; }
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyBento {
  readonly columns = input(4, { transform: span(4) });
  /** Height of one row track. */
  readonly rowHeight = input('136px');
}

export const RubyBentoImports = [RubyBento, RubyBentoItem] as const;
