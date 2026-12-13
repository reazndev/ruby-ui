import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  model,
} from '@angular/core';
import { ngpInteractions } from 'ng-primitives/interactions';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { NgpToggleGroupItem, injectToggleGroupItemState, ngpToggleGroup, provideToggleGroupState } from 'ng-primitives/toggle-group';
import { RuShape } from '../foundations/shape';
import { RuIcon } from '../icons';
import { RU_TOGGLE_BUTTON_HOST, RU_TOGGLE_BUTTON_TEMPLATE, RuToggleButtonLook } from './toggle-button';

/** `single`: one item on at a time, like radio buttons. `multiple`: any number on. */
export type RuToolbarGroupType = 'single' | 'multiple';

/**
 * Toggles in a toolbar that share one value. In a `single` group one item is always on once
 * picked (alignment); in a `multiple` group any number are (formatting marks). The group adds no
 * box of its own: its items stay in the toolbar's row, arrow-key ring and fused runs.
 *
 *   <ru-toolbar aria-label="Format">
 *     <ru-toolbar-group type="single" [(value)]="align" aria-label="Align">
 *       <button ruToolbarToggle="left" iconOnly [icon]="ruAlignLeft" aria-label="Align left"></button>
 *       <button ruToolbarToggle="center" iconOnly [icon]="ruAlignCenter" aria-label="Align center"></button>
 *     </ru-toolbar-group>
 *   </ru-toolbar>
 */
@Component({
  selector: 'ru-toolbar-group',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Joins the toolbar's focus ring instead of starting its own, so arrows cross the group's edge.
  providers: [provideToggleGroupState(), provideRovingFocusGroupState({ inherit: true })],
  host: { class: 'ru-toolbar-group' },
})
export class RuToolbarGroup<T = unknown> {
  readonly type = input<RuToolbarGroupType>('single');
  /** The values of the items that are on. A `single` group holds at most one. */
  readonly value = model<T[]>([]);
  readonly disabled = input(false, { transform: booleanAttribute });

  constructor() {
    ngpToggleGroup<T>({
      type: this.type,
      // A picked option in a single group stays picked, as in a radio group.
      allowDeselection: computed(() => this.type() === 'multiple'),
      value: this.value,
      disabled: this.disabled,
      onValueChange: (value) => this.value.set(value),
    });
  }
}

/**
 * A toggle button inside `ru-toolbar-group`; its input is the value. It looks and sizes like
 * `ruToggleButton` and is already a toolbar item, so it takes no `ruToolbarItem`.
 */
@Component({
  selector: 'button[ruToolbarToggle]',
  exportAs: 'ruToolbarToggle',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    { directive: NgpToggleGroupItem, inputs: ['ngpToggleGroupItemValue: ruToolbarToggle', 'ngpToggleGroupItemDisabled: disabled'] },
    RuShape,
  ],
  host: { ...RU_TOGGLE_BUTTON_HOST, class: `${RU_TOGGLE_BUTTON_HOST.class} ru-toolbar-toggle`, type: 'button' },
  template: RU_TOGGLE_BUTTON_TEMPLATE,
  styleUrls: ['./button.scss', './toggle-button.scss'],
})
export class RuToolbarToggle extends RuToggleButtonLook {
  private readonly item = injectToggleGroupItemState();
  protected readonly on = computed(() => this.item().selected());

  constructor() {
    super();
    ngpInteractions({ hover: true, press: true, focusVisible: true });
  }
}
