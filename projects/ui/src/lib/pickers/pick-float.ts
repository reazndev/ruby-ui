import { Directive, input } from '@angular/core';
import { originFrom } from '../foundations/motion/effects';
import { floatMotion } from '../overlays/float';

/**
 * Marks the floating panel of a select or combobox. It springs in from `rubyPickFloat` (the trigger
 * or field that opened it) with the shared float entrance, and leaves with the shared CSS exit.
 * The primitives open these panels from a template, so the trigger cannot be read from the
 * overlay's injector; pass it in.
 */
@Directive({
  selector: '[rubyPickFloat]',
  host: { class: 'ruby-float ruby-pick-float' },
})
export class RubyPickFloat {
  readonly trigger = input<HTMLElement | null | undefined>(null, { alias: 'rubyPickFloat' });

  constructor() {
    floatMotion({
      enter: (host) => {
        const trigger = this.trigger();
        if (trigger) originFrom(trigger, host);
        return false;
      },
    });
  }
}
