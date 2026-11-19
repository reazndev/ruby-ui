import { ChangeDetectionStrategy, Component, ViewEncapsulation, input, numberAttribute } from '@angular/core';

/** A step on the spacing scale: 0 2 4 8 12 16 24 32 48 px (`--space-0` … `--space-8`). */
export type RuSpace = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const toSpace = (v: unknown): RuSpace => Math.max(0, Math.min(8, Math.round(numberAttribute(v, 4)))) as RuSpace;
/** The density knob scales every gap along with control heights. */
const gapOf = (step: RuSpace) => `calc(var(--space-${step}) * var(--density, 1))`;

// The spacing scale lives here until the tokens partial takes it over.
const STYLES = `
  :root {
    --space-0: 0px; --space-1: 2px; --space-2: 4px; --space-3: 8px; --space-4: 12px;
    --space-5: 16px; --space-6: 24px; --space-7: 32px; --space-8: 48px;
  }
  .ru-stack { display: flex; flex-direction: column; gap: var(--ru-gap); }
  .ru-cluster { display: flex; flex-wrap: wrap; gap: var(--ru-gap); }
  .ru-grid {
    display: grid;
    gap: var(--ru-gap);
    grid-template-columns: repeat(auto-fill, minmax(min(var(--ru-min), 100%), 1fr));
  }
`;

/**
 * Vertical rhythm: children stacked with one gap from the spacing scale.
 *
 *   <ru-stack gap="5">…</ru-stack>
 */
@Component({
  selector: 'ru-stack',
  template: '<ng-content />',
  host: { class: 'ru-stack', '[style.--ru-gap]': 'gapOf(gap())', '[style.align-items]': 'align()' },
  styles: STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuStack {
  readonly gap = input<RuSpace, unknown>(4, { transform: toSpace });
  readonly align = input<'stretch' | 'start' | 'center' | 'end'>('stretch');
  protected readonly gapOf = gapOf;
}

/**
 * A wrapping row: chips, buttons, metadata.
 *
 *   <ru-cluster gap="3" justify="space-between">…</ru-cluster>
 */
@Component({
  selector: 'ru-cluster',
  template: '<ng-content />',
  host: {
    class: 'ru-cluster',
    '[style.--ru-gap]': 'gapOf(gap())',
    '[style.align-items]': 'align()',
    '[style.justify-content]': 'justify()',
  },
  styles: STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuCluster {
  readonly gap = input<RuSpace, unknown>(3, { transform: toSpace });
  readonly align = input<'start' | 'center' | 'end' | 'baseline'>('center');
  readonly justify = input<'start' | 'center' | 'end' | 'space-between'>('start');
  protected readonly gapOf = gapOf;
}

/**
 * Responsive columns that are at least `min` wide; one column when the container is narrower.
 *
 *   <ru-grid min="220px" gap="4">…</ru-grid>
 */
@Component({
  selector: 'ru-grid',
  template: '<ng-content />',
  host: { class: 'ru-grid', '[style.--ru-gap]': 'gapOf(gap())', '[style.--ru-min]': 'min()' },
  styles: STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuGrid {
  readonly gap = input<RuSpace, unknown>(4, { transform: toSpace });
  readonly min = input('240px');
  protected readonly gapOf = gapOf;
}
