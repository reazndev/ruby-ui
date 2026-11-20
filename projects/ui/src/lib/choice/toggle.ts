import { Directive, ElementRef, InjectionToken, Signal, computed, effect, inject, untracked } from '@angular/core';
import { ngpInteractions } from 'ng-primitives/interactions';
import { injectRovingFocusGroupState, injectRovingFocusItemState } from 'ng-primitives/roving-focus';
import { NgpToggleGroupItem, injectToggleGroupItemState } from 'ng-primitives/toggle-group';
import { RuShape } from '../foundations/shape/shape';

/** What a toggle reads from the group it sits in (segmented control or toggle group). */
export interface RuToggleHost {
  /** Radio behaviour: focus picks the option, and the picked option holds the tab stop. */
  readonly selectOnFocus: boolean;
}
export const RU_TOGGLE_HOST = new InjectionToken<RuToggleHost>('RU_TOGGLE_HOST');

/**
 * One option of a segmented control or toggle group. Put it on a button; its input is the value:
 *
 *   <ru-segmented [(value)]="range">
 *     <button ruToggle="day">Day</button>
 *     <button ruToggle="week">Week</button>
 *   </ru-segmented>
 *
 * Selection, roving focus and ARIA come from ng-primitives' toggle-group item. Add an icon with
 * `<ru-icon>`; an icon-only option needs an `aria-label`.
 */
@Directive({
  selector: '[ruToggle]',
  exportAs: 'ruToggle',
  hostDirectives: [
    RuShape,
    { directive: NgpToggleGroupItem, inputs: ['ngpToggleGroupItemValue: ruToggle', 'ngpToggleGroupItemDisabled: disabled'] },
  ],
  host: {
    class: 'ru-toggle-item ru-interactive',
    type: 'button',
    '(focus)': 'pickOnFocus()',
  },
})
export class RuToggle {
  readonly element: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly state = injectToggleGroupItemState();
  private readonly group = inject(RU_TOGGLE_HOST);

  readonly selected: Signal<boolean> = computed(() => this.state().selected());

  constructor() {
    ngpInteractions({ hover: true, press: true, focusVisible: true });
    if (!this.group.selectOnFocus) return;
    // As in ng-primitives' radio item: Tab enters the group on the picked option.
    const roving = injectRovingFocusGroupState();
    const item = injectRovingFocusItemState();
    effect(() => {
      if (this.selected()) untracked(() => roving().setTabStop(item().id()));
    });
  }

  protected pickOnFocus(): void {
    if (this.group.selectOnFocus && !this.selected()) this.state().toggle();
  }
}
