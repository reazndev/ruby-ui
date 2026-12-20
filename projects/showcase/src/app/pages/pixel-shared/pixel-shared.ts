import { notchShape } from '@reazndev/ruby-ui';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyField, RubyInput } from '@reazndev/ruby-ui/fields';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { RubyAscii, RubyAsciiArt, RubyDither, RubyPixelFx } from '@reazndev/ruby-ui/pixel';
import { SC_KIT } from '@showcase/kit/kit';
import { TweakSlider } from '@showcase/pages/dot-kit/tweak-slider';

/** Imports shared by the Pixel effects pages, including the controls of their Tweak sections. */
export const PIXEL_IMPORTS = [
  SC_KIT,
  RubyAspectFrame,
  RubyIconButton,
  RubyDither,
  RubyAscii,
  RubyAsciiArt,
  RubyPixelFx,
  RubySegmented,
  RubyToggle,
  TweakSlider,
  RubySwitch,
  RubySelect,
  RubyField,
  RubyInput,
] as const;

/** Demo media: Unsplash photos (see docs/research/demo-photos.md) and a zoom loop made from `media/wide-1.jpg`. The grass is from living-ascii (MIT). */
export const DEMO = {
  lake: 'media/lake-after.jpg',
  peak: 'sig/cover-3.jpg',
  valley: 'media/hills-after.jpg',
  grass: 'demo/pixel-grass.jpg',
  loop: 'media/fog-loop.webm',
} as const;

export const REPLAY_ICON = rubyRotateCcw;

/** The frame's notch around its corner replay button. */
export const NOTCH = notchShape;

/** Options for a `ruby-select` from plain values, labelled by `label` or the value itself. */
export const pickOptions = <T extends string>(
  values: readonly T[],
  label: (v: T) => string = (v) => v,
): Array<RubyPickOption<T>> => values.map((value) => ({ value, label: label(value) }));
