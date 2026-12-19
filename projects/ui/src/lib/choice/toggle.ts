import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  InjectionToken,
  type Signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { ngpInteractions } from 'ng-primitives/interactions';
import {
  injectRovingFocusGroupState,
  injectRovingFocusItemState,
} from 'ng-primitives/roving-focus';
import { injectToggleGroupItemState, NgpToggleGroupItem } from 'ng-primitives/toggle-group';

import { RubyControlShape } from '../foundations/shape/control-shape';

/** What a toggle reads from the group it sits in (segmented control or toggle group). */
export interface RubyToggleHost {
  /** Radio behaviour: focus picks the option, and the picked option holds the tab stop. */
  readonly selectOnFocus: boolean;
}
export const RUBY_TOGGLE_HOST = new InjectionToken<RubyToggleHost>('RUBY_TOGGLE_HOST');

/**
 * One option of a segmented control or toggle group. Put it on a button; its input is the value:
 *
 *   <ruby-segmented [(value)]="range">
 *     <button rubyToggle="day">Day</button>
 *     <button rubyToggle="week">Week</button>
 *   </ruby-segmented>
 *
 * Selection, roving focus and ARIA come from ng-primitives' toggle-group item. Add an icon with
 * `<ruby-icon>`; an icon-only option needs an `aria-label`.
 */
@Component({
  selector: '[rubyToggle]',
  exportAs: 'rubyToggle',
  // The label gets its own box, so a cut label fades on its own and never masks the button's
  // focus ring or touch target. Icons sit before it.
  template:
    '<ng-content select="ruby-icon" /><span class="ruby-toggle-label"><ng-content /></span>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    RubyControlShape,
    {
      directive: NgpToggleGroupItem,
      inputs: ['ngpToggleGroupItemValue: rubyToggle', 'ngpToggleGroupItemDisabled: disabled'],
    },
  ],
  host: {
    class: 'ruby-toggle-item ruby-interactive',
    type: 'button',
    '(pointerdown)': 'pressing = true',
    '(pointerup)': 'pressing = false',
    '(pointercancel)': 'pressing = false',
    '(click)': 'pressing = false',
    '(focus)': 'onFocus($event)',
  },
})
export class RubyToggle {
  readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly state = injectToggleGroupItemState();
  private readonly group = inject(RUBY_TOGGLE_HOST);

  readonly selected: Signal<boolean> = computed(() => this.state().selected());
  /** A press focuses the option first; its click picks it, so focus must not redirect. */
  protected pressing = false;

  constructor() {
    ngpInteractions({ hover: true, press: true, focusVisible: true });
    if (!this.group.selectOnFocus) {
      return;
    }
    // As in ng-primitives' radio item: Tab enters the group on the picked option.
    const roving = injectRovingFocusGroupState();
    const item = injectRovingFocusItemState();
    effect(() => {
      if (this.selected()) {
        untracked(() => roving().setTabStop(item().id()));
      }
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
    if (!this.group.selectOnFocus || this.selected() || pressed) {
      return;
    }
    const parent = this.element.parentElement;
    const from =
      event.relatedTarget instanceof Element
        ? event.relatedTarget.closest('.ruby-toggle-item')
        : null;
    if (from?.parentElement === parent) {
      this.state().toggle();
      return;
    }
    parent?.querySelector<HTMLElement>('.ruby-toggle-item[data-selected]')?.focus();
  }
}
