import { RuAscii, RuAsciiArt, RuAspectFrame, RuDither, RuIconButton, RuPixelFx, notchShape, ruRotateCcw } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

/** Imports shared by the Pixel effects pages. */
export const PIXEL_IMPORTS = [SC_KIT, RuAspectFrame, RuIconButton, RuDither, RuAscii, RuAsciiArt, RuPixelFx] as const;

/** Demo media, generated for the showcase (see docs/research/pixel-effects.md). */
export const DEMO = {
  orbs: 'demo/pixel-orbs.jpg',
  ring: 'demo/pixel-ring.jpg',
  dunes: 'demo/pixel-dunes.jpg',
  loop: 'demo/pixel-loop.webm',
} as const;

export const REPLAY_ICON = ruRotateCcw;

/** The frame's notch around its corner replay button. */
export const NOTCH = notchShape;
