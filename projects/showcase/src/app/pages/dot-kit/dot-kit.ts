import { DestroyRef, inject } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import { RubySelect } from '@reazndev/ruby-ui/pickers';

import { TweakSlider } from './tweak-slider';

/** Calls `fn` every `ms` until the page is destroyed. */
export function every(ms: number, fn: () => void): void {
  const id = setInterval(fn, ms);
  inject(DestroyRef).onDestroy(() => clearInterval(id));
}

/** The controls of a Tweak section. */
export const TWEAK_IMPORTS = [
  RubySegmented,
  RubyToggle,
  TweakSlider,
  RubySwitch,
  RubySelect,
  RubyField,
  RubyInput,
] as const;

/** Names of the four lit dot colors, by palette index (`--dot-c0` to `--dot-c3`). */
export const DOT_COLORS = ['Ruby', 'Teal', 'Orange', 'Ink'] as const;
