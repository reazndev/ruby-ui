import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { NgpOrientation } from 'ng-primitives/common';
import { NgpRadioItem, injectRadioItemState, ngpRadioGroup, provideRadioGroupState } from 'ng-primitives/radio';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuFormControl, provideValueAccessor } from './form-control';
import { nameFromWrappingLabel } from './wrapping-label';
import { nearestHover } from './group';

/**
 * A set of radios with roving focus. A picked radio's well turns ruby and a white dot springs
 * into its centre. Options are `ru-radio` elements:
 *
 *   <ru-radio-group [(value)]="plan" aria-label="Plan">
 *     <ru-radio value="free">Free</ru-radio>
 *     <ru-radio value="pro">Pro</ru-radio>
 *   </ru-radio-group>
 *
 * Works with signal forms (`value` model), reactive and template forms. Behaviour, arrow keys
 * and ARIA come from ng-primitives' radio group.
 */
@Component({
  selector: 'ru-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRadioGroupState(), provideRovingFocusGroupState(), provideValueAccessor(() => RuRadioGroup)],
  host: { class: 'ru-radio-group', '(keydown)': 'crossArrows($event)' },
  template: `<ng-content />`,
  styles: `
    :host { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
    :host([data-orientation='horizontal']) { flex-direction: row; flex-wrap: wrap; gap: 12px 20px; }
    :host([data-disabled]) { opacity: var(--disabled-opacity); }
  `,
})
export class RuRadioGroup<T = unknown> extends RuFormControl<T | null> {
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
    nearestHover('.ru-radio');
  }

  /**
   * The radio pattern moves on all four arrows; ng-primitives' roving focus only follows the
   * group's orientation, so the cross arrows are passed on as the matching ones.
   */
  protected crossArrows(event: KeyboardEvent): void {
    const vertical = this.orientation() === 'vertical';
    const map: Record<string, string> = vertical
      ? { ArrowRight: 'ArrowDown', ArrowLeft: 'ArrowUp' }
      : { ArrowDown: 'ArrowRight', ArrowUp: 'ArrowLeft' };
    const key = map[event.key];
    if (!key || !event.isTrusted) return;
    event.preventDefault();
    event.stopPropagation();
    event.target?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  }
}

/**
 * One option of a `ru-radio-group`. Its content is the label.
 */
@Component({
  selector: 'ru-radio',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: NgpRadioItem, inputs: ['ngpRadioItemValue: value', 'ngpRadioItemDisabled: disabled'] }],
  host: { class: 'ru-radio' },
  template: `
    <span class="mark" ruShape ruLayer="-1"><span class="dot"></span></span>
    <span class="label"><ng-content /></span>
  `,
  styleUrl: './radio.scss',
})
export class RuRadio {
  private readonly state = injectRadioItemState();
  /** Whether this option is the picked one. */
  readonly checked = computed(() => this.state().checked());

  constructor() {
    nameFromWrappingLabel();
  }
}
