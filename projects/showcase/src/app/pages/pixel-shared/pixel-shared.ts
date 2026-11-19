import { RuAscii, RuAsciiArt, RuDither, RuPixelFx, ruRotateCcw } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

/** Imports shared by the Pixel effects pages. */
export const PIXEL_IMPORTS = [FX_IMPORTS, RuDither, RuAscii, RuAsciiArt, RuPixelFx] as const;

/** Demo media, generated for the showcase (see docs/research/pixel-effects.md). */
export const DEMO = {
  orbs: 'demo/pixel-orbs.jpg',
  ring: 'demo/pixel-ring.jpg',
  dunes: 'demo/pixel-dunes.jpg',
  loop: 'demo/pixel-loop.webm',
} as const;

export const REPLAY_ICON = ruRotateCcw;

