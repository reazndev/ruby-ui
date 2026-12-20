import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { type NgpOrientation } from 'ng-primitives/common';
import {
  injectRadioItemState,
  ngpRadioGroup,
  NgpRadioItem,
  provideRadioGroupState,
} from 'ng-primitives/radio';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';

import { provideValueAccessor, RubyFormControl } from './form-control';
import { nearestHover } from './group';
import { nameFromWrappingLabel } from './wrapping-label';
import { RubyControlShape } from '../foundations/shape/control-shape';
import { RubyLayer } from '../foundations/shape/layer';

/**
 * A set of radios with roving focus. A picked radio's well turns ruby and a white dot springs
 * into its centre. Options are `ruby-radio` elements:
 *
 *   <ruby-radio-group [(value)]="plan" aria-label="Plan">
 *     <ruby-radio value="free">Free</ruby-radio>
 *     <ruby-radio value="pro">Pro</ruby-radio>
 *   </ruby-radio-group>
 *
 * Works with signal forms (`value` model), reactive and template forms. Behaviour, arrow keys
 * and ARIA come from ng-primitives' radio group.
 */
@Component({
  selector: 'ruby-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideRadioGroupState(),
    provideRovingFocusGroupState(),
    provideValueAccessor(() => RubyRadioGroup),
  ],
  host: { class: 'ruby-radio-group', '(keydown)': 'crossArrows($event)' },
  template: `<ng-content />`,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--ruby-radio-group-gap, 12px);
    }
    :host([data-orientation='horizontal']) {
      flex-direction: row;
      flex-wrap: wrap;
      gap: var(--ruby-radio-group-gap, 12px 20px);
    }
  `,
})
export class RubyRadioGroup<T = unknown> extends RubyFormControl<T | null> {
  readonly value = model<T | null>(null);
  readonly orientation = input<NgpOrientation>('vertical');

  protected readonly control = this.value;
  protected readonly empty = null;

  constructor() {
    super();
    ngpRadioGroup<T>({
      value: this.value,
      disabled: this.isDisabled,
      orientation: this.orientation,
      onValueChange: (value) => this.commit(value),
    });
    nearestHover('.ruby-radio');
  }

  /**
   * The radio pattern moves on all four arrows; ng-primitives' roving focus only follows the
   * group's orientation, so the cross arrows are passed on as the matching ones.
   */
  protected crossArrows(event: KeyboardEvent): void {
    const vertical = this.orientation() === 'vertical';
    const map = new Map(
      vertical
        ? [
            ['ArrowRight', 'ArrowDown'],
            ['ArrowLeft', 'ArrowUp'],
          ]
        : [
            ['ArrowDown', 'ArrowRight'],
            ['ArrowUp', 'ArrowLeft'],
          ],
    );
    const key = map.get(event.key);
    if (key === undefined || !event.isTrusted) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    event.target?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
  }
}

/**
 * One option of a `ruby-radio-group`. Its content is the label.
 */
@Component({
  selector: 'ruby-radio',
  imports: [RubyControlShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: NgpRadioItem,
      inputs: ['ngpRadioItemValue: value', 'ngpRadioItemDisabled: disabled'],
    },
  ],
  host: { class: 'ruby-radio', '[attr.data-readonly]': 'group.readonly() ? "" : null' },
  template: `
    <span
      class="mark"
      rubyControlShape
      rubyLayer="-1"
      ><span class="dot"></span
    ></span>
    <span class="label"><ng-content /></span>
  `,
  styleUrl: './radio.scss',
})
export class RubyRadio {
  private readonly state = injectRadioItemState();
  protected readonly group = inject(RubyRadioGroup);
  /** Whether this option is the picked one. */
  readonly checked = computed(() => this.state().checked());

  constructor() {
    nameFromWrappingLabel();
  }
}

export const RubyRadioGroupImports = [RubyRadioGroup, RubyRadio] as const;
