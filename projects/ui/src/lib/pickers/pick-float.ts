import { Directive, input } from '@angular/core';
import { originFrom } from '../foundations/motion/effects';
import { floatMotion } from '../overlays/float';

/**
 * Marks the floating panel of a select or combobox. It springs in from `ruPickFloat` (the trigger
 * or field that opened it) with the shared float entrance, and leaves with the shared CSS exit.
 * The primitives open these panels from a template, so the trigger cannot be read from the
 * overlay's injector; pass it in.
 */
@Directive({
  selector: '[ruPickFloat]',
  host: { class: 'ru-float ru-pick-float' },
})
export class RuPickFloat {
  readonly trigger = input<HTMLElement | null | undefined>(null, { alias: 'ruPickFloat' });

  constructor() {
    floatMotion({
      from: 0.92,
      enter: (host) => {
        const trigger = this.trigger();
        if (trigger) originFrom(trigger, host);
        return false;
      },
    });
  }
}
