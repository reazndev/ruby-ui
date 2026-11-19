import { ChangeDetectionStrategy, Component, Directive, ElementRef, ViewEncapsulation, booleanAttribute, inject, input } from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { NgpSearch, NgpSearchClear } from 'ng-primitives/search';
import { RuShape } from '../foundations/shape';
import { RuIcon, ruX } from '../icons';
import { matchesShortcut } from './shortcut';

/**
 * Turns a `ru-field` into a search field (ng-primitives search): Escape clears it, and the clear
 * button fades in once there is text while the Kbd hint fades out. The attribute value is an
 * optional global shortcut that focuses the field. With `ruSearchCollapse`, the empty field
 * folds into a round button and grows from its icon when focused.
 *
 *   <ru-field ruSearch="mod+k">
 *     <ru-icon [icon]="ruSearch" />
 *     <input ruInput type="search" placeholder="Search" aria-label="Search" />
 *     <button ruSearchClear></button>
 *     <ru-kbd keys="mod+k" />
 *   </ru-field>
 */
@Directive({
  selector: 'ru-field[ruSearch]',
  hostDirectives: [NgpSearch],
  host: {
    class: 'ru-search',
    '[attr.data-collapse]': 'collapse() ? "" : null',
    '(document:keydown)': 'focusOnShortcut($event)',
  },
})
export class RuSearch {
  /** A shortcut such as `mod+k` that focuses the field from anywhere; empty for none. */
  readonly shortcut = input('', { alias: 'ruSearch' });
  /** Folds the empty, unfocused field into a round button. */
  readonly collapse = input(false, { alias: 'ruSearchCollapse', transform: booleanAttribute });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  protected focusOnShortcut(event: KeyboardEvent): void {
    const shortcut = this.shortcut();
    const control = this.host.querySelector('input');
    if (!shortcut || !control || control.disabled || !matchesShortcut(event, shortcut)) return;
    event.preventDefault();
    control.focus();
    control.select();
  }
}

/** The clear button of a search field: a small ghost icon button that fades in with text. */
@Component({
  selector: 'button[ruSearchClear]',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpButton, NgpSearchClear, RuShape],
  host: {
    class: 'ru-btn ru-btn-only-icon ru-interactive ru-search-clear',
    type: 'button',
    'data-variant': 'ghost',
    'data-size': 'sm',
    'data-round': '',
    '[attr.aria-label]': 'label()',
  },
  template: `<span class="ru-btn-body"><ru-icon [icon]="icon" /></span>`,
  styleUrl: '../actions/button.scss',
})
export class RuSearchClear {
  readonly label = input('Clear search', { alias: 'aria-label' });
  protected readonly icon = ruX;
}
