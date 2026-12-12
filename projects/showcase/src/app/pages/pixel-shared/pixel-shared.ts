import { RuPickOption, RuAscii, RuAsciiArt, RuAspectFrame, RuDither, RuIconButton, RuPixelFx, notchShape, ruRotateCcw } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { TWEAK_IMPORTS } from '../dot-kit/dot-kit';

/** Imports shared by the Pixel effects pages, including the controls of their Tweak sections. */
export const PIXEL_IMPORTS = [
  SC_KIT,
  RuAspectFrame,
  RuIconButton,
  RuDither,
  RuAscii,
  RuAsciiArt,
  RuPixelFx,
  TWEAK_IMPORTS,
] as const;

/** Demo media, generated for the showcase (see docs/research/pixel-effects.md). The grass is from living-ascii (MIT). */
export const DEMO = {
  orbs: 'demo/pixel-orbs.jpg',
  ring: 'demo/pixel-ring.jpg',
  dunes: 'demo/pixel-dunes.jpg',
  grass: 'demo/pixel-grass.jpg',
  loop: 'demo/pixel-loop.webm',
} as const;

/** What a Tweak section runs its effect on. */
export type DemoSource = 'image' | 'video';

export const REPLAY_ICON = ruRotateCcw;

/** The frame's notch around its corner replay button. */
export const NOTCH = notchShape;

/** Options for a `ru-select` from plain values, labelled by `label` or the value itself. */
export const pickOptions = <T extends string>(values: readonly T[], label: (v: T) => string = (v) => v): RuPickOption<T>[] =>
  values.map((value) => ({ value, label: label(value) }));
