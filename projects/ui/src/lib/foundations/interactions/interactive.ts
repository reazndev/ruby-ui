import { booleanAttribute, Directive, input } from '@angular/core';
import { setupInteractions } from 'ng-primitives/interactions';

/**
 * Hover, press and keyboard focus states for any element, from ng-primitives interactions
 * (touch-safe hover and press). Sets `data-hover`, `data-press` and `data-focus-visible`, which the
 * global styles turn into the shared motion: hover and press push the element back (an eased
 * `scale`), and on shaped elements the layer's hover and pressed paint plus a focus ring that
 * follows the outline. Nothing moves up or down.
 *
 * If the element already has ng-primitives interactions (NgpButton and friends), those are reused.
 */
@Directive({
  selector: '[rubyInteractive]',
  host: {
    class: 'ruby-interactive',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
})
export class RubyInteractive {
  readonly disabled = input(false, {
    alias: 'rubyInteractiveDisabled',
    transform: booleanAttribute,
  });

  constructor() {
    setupInteractions({ hover: true, press: true, focusVisible: true, disabled: this.disabled });
  }
}
