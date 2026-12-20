import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { NgpSearch, NgpSearchClear } from 'ng-primitives/search';

import { RubyField, RubyInput } from './field';
import { RubyButtonBody, RubyButtonFace } from '../actions/button-surface';
import { RubyShape } from '../foundations/shape/shape';
import { rubyX } from '../icons';
import { matchesShortcut } from '../overlays/shortcut';
import { injectLabelOr } from '../services/labels';

/**
 * Turns a `ruby-field` into a search field (ng-primitives search): Escape clears it, and the clear
 * button fades in once there is text while the Kbd hint fades out. The attribute value is an
 * optional global shortcut that focuses the field.
 *
 *   <ruby-field rubySearch="mod+k">
 *     <ruby-icon [icon]="rubySearch" />
 *     <input rubyInput type="search" placeholder="Search" aria-label="Search" />
 *     <button rubySearchClear></button>
 *     <ruby-kbd keys="mod+k" />
 *   </ruby-field>
 */
@Directive({
  selector: 'ruby-field[rubySearch]',
  hostDirectives: [NgpSearch],
  host: {
    class: 'ruby-search',
    '(document:keydown)': 'focusOnShortcut($event)',
  },
})
export class RubySearch {
  /** A shortcut such as `mod+k` that focuses the field from anywhere; empty for none. */
  readonly shortcut = input('', { alias: 'rubySearch' });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Moves focus into the search input. */
  focus(): void {
    this.host.querySelector('input')?.focus();
  }

  protected focusOnShortcut(event: KeyboardEvent): void {
    const shortcut = this.shortcut();
    const control = this.host.querySelector('input');
    if (shortcut === '' || !control || control.disabled || !matchesShortcut(event, shortcut)) {
      return;
    }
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
  selector: 'button[rubySearchClear]',
  imports: [RubyButtonBody],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpButton, NgpSearchClear, RubyShape],
  host: {
    class: 'ruby-btn-only-icon ruby-search-clear',
    type: 'button',
    'data-round': '',
    '[attr.aria-label]': 'label()',
    '(mousedown)': '$event.preventDefault()',
    '(click)': 'search?.focus()',
  },
  template: `<span
    rubyButtonBody
    [icon]="icon"
  ></span>`,
})
export class RubySearchClear extends RubyButtonFace {
  readonly labelOverride = input<string>(undefined, { alias: 'aria-label' });
  readonly label = injectLabelOr(this.labelOverride, 'clearSearch');
  protected readonly icon = rubyX;
  protected readonly search = inject(RubySearch, { optional: true });
  protected readonly size = () => 'sm' as const;
  protected readonly faceVariant = () => 'ghost' as const;
}

export const RubySearchImports = [RubySearch, RubyField, RubyInput, RubySearchClear] as const;
