import { notchShape } from '@reazndev/ruby-ui';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { type RubyPickOption } from '@reazndev/ruby-ui/pickers';
import { RubyAscii, RubyAsciiArt, RubyDither, RubyPixelFx } from '@reazndev/ruby-ui/pixel';
import { SC_KIT } from '@showcase/kit/kit';
import { TWEAK_IMPORTS } from '@showcase/pages/dot-kit/dot-kit';

/** Imports shared by the Pixel effects pages, including the controls of their Tweak sections. */
export const PIXEL_IMPORTS = [
  SC_KIT,
  RubyAspectFrame,
  RubyIconButton,
  RubyDither,
  RubyAscii,
  RubyAsciiArt,
  RubyPixelFx,
  TWEAK_IMPORTS,
] as const;

/** Demo media: Unsplash photos (see docs/research/demo-photos.md) and a zoom loop made from `media/wide-1.jpg`. The grass is from living-ascii (MIT). */
export const DEMO = {
  lake: 'media/lake-after.jpg',
  peak: 'sig/cover-3.jpg',
  valley: 'media/hills-after.jpg',
  grass: 'demo/pixel-grass.jpg',
  loop: 'media/fog-loop.webm',
} as const;

/** What a Tweak section runs its effect on. */
export type DemoSource = 'image' | 'video';

export const REPLAY_ICON = rubyRotateCcw;

/** The frame's notch around its corner replay button. */
export const NOTCH = notchShape;

/** Options for a `ruby-select` from plain values, labelled by `label` or the value itself. */
export const pickOptions = <T extends string>(
  values: readonly T[],
  label: (v: T) => string = (v) => v,
): Array<RubyPickOption<T>> => values.map((value) => ({ value, label: label(value) }));
