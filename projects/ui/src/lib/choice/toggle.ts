import { ChangeDetectionStrategy, Component, ElementRef, InjectionToken, ViewEncapsulation, Signal, computed, effect, inject, untracked } from '@angular/core';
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
@Component({
  selector: '[ruToggle]',
  exportAs: 'ruToggle',
  // The label gets its own box, so a cut label fades on its own and never masks the button's
  // focus ring or touch target. Icons sit before it.
  template: '<ng-content select="ru-icon" /><span class="ru-toggle-label"><ng-content /></span>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    RuShape,
    { directive: NgpToggleGroupItem, inputs: ['ngpToggleGroupItemValue: ruToggle', 'ngpToggleGroupItemDisabled: disabled'] },
  ],
  host: {
    class: 'ru-toggle-item ru-interactive',
    type: 'button',
    '(pointerdown)': 'pressing = true',
    '(focus)': 'onFocus($event)',
  },
})
export class RuToggle {
  readonly element: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly state = injectToggleGroupItemState();
  private readonly group = inject(RU_TOGGLE_HOST);

  readonly selected: Signal<boolean> = computed(() => this.state().selected());
  /** A press focuses the option first; its click picks it, so focus must not redirect. */
  protected pressing = false;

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

  /**
   * Arrow keys move focus within the group, and focus picks the option. Focus that arrives from
   * outside (Tab, or a dialog or popover focusing its first control on open) lands on the picked
   * option and picks nothing, as in a native radio group. Without this, a panel that opens with a
   * segmented control first would silently change its value.
   */
  protected onFocus(event: FocusEvent): void {
    const pressed = this.pressing;
    this.pressing = false;
    if (!this.group.selectOnFocus || this.selected() || pressed) return;
    const parent = this.element.parentElement;
    const from = (event.relatedTarget as Element | null)?.closest('.ru-toggle-item');
    if (from?.parentElement === parent) {
      this.state().toggle();
      return;
    }
    parent?.querySelector<HTMLElement>('.ru-toggle-item[data-selected]')?.focus();
  }
}
