import {
  ChangeDetectionStrategy,
  Component,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';

/** A step on the spacing scale: 0 2 4 8 12 16 24 32 48 px (`--space-0` … `--space-8`). */
export type RubySpace = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const toSpace = (v: unknown): RubySpace =>
  ([0, 1, 2, 3, 4, 5, 6, 7, 8] as const)[
    Math.max(0, Math.min(8, Math.round(numberAttribute(v, 4))))
  ];
/** The density knob scales every gap along with control heights. */
const gapOf = (step: RubySpace) => `calc(var(--space-${step}) * var(--density, 1))`;

// The spacing scale (--space-0 … --space-8) comes from the tokens in projects/ui/styles.
const STYLES = `
  .ruby-stack { display: flex; flex-direction: column; gap: var(--ruby-gap); }
  .ruby-cluster { display: flex; flex-wrap: wrap; gap: var(--ruby-gap); }
  .ruby-grid {
    display: grid;
    gap: var(--ruby-gap);
    grid-template-columns: repeat(auto-fill, minmax(min(var(--ruby-min), 100%), 1fr));
  }
`;

/**
 * Vertical rhythm: children stacked with one gap from the spacing scale.
 *
 *   <ruby-stack gap="5">…</ruby-stack>
 */
@Component({
  selector: 'ruby-stack',
  template: '<ng-content />',
  host: {
    class: 'ruby-stack',
    '[style.--ruby-gap]': 'gapOf(gap())',
    '[style.align-items]': 'align()',
  },
  styles: STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyStack {
  readonly gap = input<RubySpace, unknown>(4, { transform: toSpace });
  readonly align = input<'stretch' | 'start' | 'center' | 'end'>('stretch');
  protected readonly gapOf = gapOf;
}

/**
 * A wrapping row: chips, buttons, metadata.
 *
 *   <ruby-cluster gap="3" justify="space-between">…</ruby-cluster>
 */
@Component({
  selector: 'ruby-cluster',
  template: '<ng-content />',
  host: {
    class: 'ruby-cluster',
    '[style.--ruby-gap]': 'gapOf(gap())',
    '[style.align-items]': 'align()',
    '[style.justify-content]': 'justify()',
  },
  styles: STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyCluster {
  readonly gap = input<RubySpace, unknown>(3, { transform: toSpace });
  readonly align = input<'start' | 'center' | 'end' | 'baseline'>('center');
  readonly justify = input<'start' | 'center' | 'end' | 'space-between'>('start');
  protected readonly gapOf = gapOf;
}

/**
 * Responsive columns that are at least `min` wide; one column when the container is narrower.
 *
 *   <ruby-grid min="220px" gap="4">…</ruby-grid>
 */
@Component({
  selector: 'ruby-grid',
  template: '<ng-content />',
  host: { class: 'ruby-grid', '[style.--ruby-gap]': 'gapOf(gap())', '[style.--ruby-min]': 'min()' },
  styles: STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyGrid {
  readonly gap = input<RubySpace, unknown>(4, { transform: toSpace });
  readonly min = input('240px');
  protected readonly gapOf = gapOf;
}

export const RubyStackImports = [RubyStack, RubyCluster, RubyGrid] as const;
