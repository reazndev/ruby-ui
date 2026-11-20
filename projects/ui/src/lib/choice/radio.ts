import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { NgpOrientation } from 'ng-primitives/common';
import { NgpRadioItem, injectRadioItemState, ngpRadioGroup, provideRadioGroupState } from 'ng-primitives/radio';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { notchShape } from '../foundations/shape/kinds';
import { RuFormControl, provideValueAccessor } from './form-control';
import { nameFromWrappingLabel } from './wrapping-label';
import { nearestHover } from './group';

/**
 * - `dot`: a sunken circle that turns ruby; a white dot springs into its centre.
 * - `pearl`: the circle stays a neutral well; a raised ruby pearl springs into it.
 * - `cards`: each option is a raised card, notched around its radio in the top-right corner.
 */
export type RuRadioLook = 'dot' | 'pearl' | 'cards';

/**
 * A set of radios with roving focus. Options are `ru-radio` elements:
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
  host: { class: 'ru-radio-group', '[attr.data-look]': 'look()', '(keydown)': 'crossArrows($event)' },
  template: `<ng-content />`,
  styles: `
    :host { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
    :host([data-orientation='horizontal']) { flex-direction: row; flex-wrap: wrap; gap: 12px 20px; }
    :host([data-look='cards']) {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 168px), 1fr));
      align-items: stretch;
      gap: 12px;
    }
    :host([data-disabled]) { opacity: var(--disabled-opacity); }
  `,
})
export class RuRadioGroup<T = unknown> extends RuFormControl<T | null> {
  readonly value = model<T | null>(null);
  readonly look = input<RuRadioLook>('dot');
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
 * One option of a `ru-radio-group`. Its content is the label (or the card's content).
 */
@Component({
  selector: 'ru-radio',
  imports: [RuShape, RuLayer, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: NgpRadioItem, inputs: ['ngpRadioItemValue: value', 'ngpRadioItemDisabled: disabled'] }],
  host: { class: 'ru-radio', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (look() === 'cards') {
      <span class="card" [ruShape]="notch" [ruShapeTarget]="mark" ruLayer="1">
        <ng-container [ngTemplateOutlet]="content" />
      </span>
    }
    <span #mark class="mark" ruShape ruLayer="-1">
      @if (look() === 'pearl') {
        <span class="pearl" ruShape ruLayer="1" ruPaint="primary"></span>
      } @else {
        <span class="dot"></span>
      }
    </span>
    @if (look() !== 'cards') {
      <span class="label"><ng-container [ngTemplateOutlet]="content" /></span>
    }
  `,
  styleUrl: './radio.scss',
})
export class RuRadio {
  private readonly group = inject(RuRadioGroup);
  private readonly state = injectRadioItemState();

  protected readonly look = this.group.look;
  protected readonly notch = notchShape;
  /** Whether this option is the picked one. */
  readonly checked = computed(() => this.state().checked());

  constructor() {
    nameFromWrappingLabel();
  }
}
