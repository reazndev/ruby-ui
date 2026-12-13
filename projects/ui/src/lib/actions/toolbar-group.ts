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
import { RubyShape } from '../foundations/shape';
import { RubyButtonBody } from './button-surface';
import { RUBY_TOGGLE_BUTTON_HOST, RUBY_TOGGLE_BUTTON_TEMPLATE, RubyToggleButtonLook } from './toggle-button';

/** `single`: one item on at a time, like radio buttons. `multiple`: any number on. */
export type RubyToolbarGroupType = 'single' | 'multiple';

/**
 * Toggles in a toolbar that share one value. In a `single` group one item is always on once
 * picked (alignment); in a `multiple` group any number are (formatting marks). The group adds no
 * box of its own: its items stay in the toolbar's row, arrow-key ring and fused runs.
 *
 *   <ruby-toolbar aria-label="Format">
 *     <ruby-toolbar-group type="single" [(value)]="align" aria-label="Align">
 *       <button rubyToolbarToggle="left" iconOnly [icon]="rubyAlignLeft" aria-label="Align left"></button>
 *       <button rubyToolbarToggle="center" iconOnly [icon]="rubyAlignCenter" aria-label="Align center"></button>
 *     </ruby-toolbar-group>
 *   </ruby-toolbar>
 */
@Component({
  selector: 'ruby-toolbar-group',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Joins the toolbar's focus ring instead of starting its own, so arrows cross the group's edge.
  providers: [provideToggleGroupState(), provideRovingFocusGroupState({ inherit: true })],
  host: { class: 'ruby-toolbar-group' },
})
export class RubyToolbarGroup<T = unknown> {
  readonly type = input<RubyToolbarGroupType>('single');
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
 * A toggle button inside `ruby-toolbar-group`; its input is the value. It looks and sizes like
 * `rubyToggleButton` and is already a toolbar item, so it takes no `rubyToolbarItem`.
 */
@Component({
  selector: 'button[rubyToolbarToggle]',
  exportAs: 'rubyToolbarToggle',
  imports: [RubyButtonBody],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    { directive: NgpToggleGroupItem, inputs: ['ngpToggleGroupItemValue: rubyToolbarToggle', 'ngpToggleGroupItemDisabled: disabled'] },
    RubyShape,
  ],
  host: { ...RUBY_TOGGLE_BUTTON_HOST, class: `${RUBY_TOGGLE_BUTTON_HOST.class} ruby-toolbar-toggle`, type: 'button' },
  template: RUBY_TOGGLE_BUTTON_TEMPLATE,
  styleUrl: './toggle-button.scss',
})
export class RubyToolbarToggle extends RubyToggleButtonLook {
  private readonly item = injectToggleGroupItemState();
  protected readonly on = computed(() => this.item().selected());

  constructor() {
    super();
    ngpInteractions({ hover: true, press: true, focusVisible: true });
  }
}
