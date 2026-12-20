import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import { RubySelect } from '@reazndev/ruby-ui/pickers';

import { TweakSlider } from './tweak-slider';

// The pixel pages spread TWEAK_IMPORTS, and Angular resolves each component through this module.
export { TweakSlider };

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
