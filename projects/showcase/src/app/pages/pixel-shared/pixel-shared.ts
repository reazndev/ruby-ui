import { RuPickOption, RuAscii, RuAsciiArt, RuAspectFrame, RuDither, RuIconButton, RuPixelFx, RuSegmented, RuSelect, RuSlider, RuSwitch, RuToggle, notchShape, ruRotateCcw } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

/** Imports shared by the Pixel effects pages, including the controls of their Tweak sections. */
export const PIXEL_IMPORTS = [
  SC_KIT,
  RuAspectFrame,
  RuIconButton,
  RuDither,
  RuAscii,
  RuAsciiArt,
  RuPixelFx,
  RuSegmented,
  RuToggle,
  RuSlider,
  RuSwitch,
  RuSelect,
] as const;

/** Demo media, generated for the showcase (see docs/research/pixel-effects.md). */
export const DEMO = {
  orbs: 'demo/pixel-orbs.jpg',
  ring: 'demo/pixel-ring.jpg',
  dunes: 'demo/pixel-dunes.jpg',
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
