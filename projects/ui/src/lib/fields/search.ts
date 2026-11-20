import { ChangeDetectionStrategy, Component, Directive, ElementRef, ViewEncapsulation, inject, input } from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { NgpSearch, NgpSearchClear } from 'ng-primitives/search';
import { RuShape } from '../foundations/shape';
import { RuIcon, ruX } from '../icons';
import { matchesShortcut } from './shortcut';

/**
 * Turns a `ru-field` into a search field (ng-primitives search): Escape clears it, and the clear
 * button fades in once there is text while the Kbd hint fades out. The attribute value is an
 * optional global shortcut that focuses the field.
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
    '(document:keydown)': 'focusOnShortcut($event)',
  },
})
export class RuSearch {
  /** A shortcut such as `mod+k` that focuses the field from anywhere; empty for none. */
  readonly shortcut = input('', { alias: 'ruSearch' });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** Moves focus into the search input. */
  focus(): void {
    this.host.querySelector('input')?.focus();
  }

  protected focusOnShortcut(event: KeyboardEvent): void {
    const shortcut = this.shortcut();
    const control = this.host.querySelector('input');
    if (!shortcut || !control || control.disabled || !matchesShortcut(event, shortcut)) return;
    event.preventDefault();
    control.focus();
    control.select();
  }
}

/**
 * The clear button of a search field: a small ghost icon button that fades in with text. It never
 * takes focus: pressing it keeps the caret in the input, so the user can type the next query.
 */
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
    '(mousedown)': '$event.preventDefault()',
    '(click)': 'search?.focus()',
  },
  template: `<span class="ru-btn-body"><ru-icon [icon]="icon" /></span>`,
  styleUrl: '../actions/button.scss',
})
export class RuSearchClear {
  readonly label = input('Clear search', { alias: 'aria-label' });
  protected readonly icon = ruX;
  protected readonly search = inject(RuSearch, { optional: true });
}
