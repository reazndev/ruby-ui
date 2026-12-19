import { booleanAttribute, computed, contentChild, Directive, input } from '@angular/core';

import { RubyNavContent } from './nav-content';

/** One entry of the bar: a trigger with a panel (`rubyNavContent` inside), or a plain link (`href`). */
// A data holder read by RubyNavMenu, written as an element so it reads like markup.
@Directive({ selector: 'ruby-nav-item' })
export class RubyNavItem {
  readonly label = input.required<string>();
  readonly value = input<string>();
  readonly href = input<string>();
  /** Marks the link of the current page. */
  readonly current = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly content = contentChild(RubyNavContent);
  readonly key = computed(() => this.value() ?? this.label());
}
