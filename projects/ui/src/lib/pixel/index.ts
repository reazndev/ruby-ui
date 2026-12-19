// Pixel effects: dither, ASCII, Living ASCII and image shaders. Angular directives plus the framework-free core.
export * from './dither';
export * from './ascii';
export * from './pixel-fx';
export * from './living-ascii';
export { DITHER_DEFAULTS, ditherDiffuse, DitherEffect, ditherOrdered } from './core/dither';
export type { DitherAlgorithm, DitherOptions } from './core/dither';
export type { PixelTrigger } from './core/reveal';
export {
  ASCII_ART_DEFAULTS,
  ASCII_DEFAULTS,
  ASCII_PATTERNS,
  ASCII_RAMP,
  AsciiArt,
  AsciiEffect,
} from './core/ascii';
export type { AsciiArtOptions, AsciiOptions, AsciiPattern, AsciiPatternName } from './core/ascii';
export { PIXEL_FX_DEFAULTS, PixelFx } from './core/fx';
export type { PixelFxOptions } from './core/fx';
export { PIXEL_FX_MODES, type PixelFxMode } from './core/fx-modes';
export { LIVING_ASCII_DEFAULTS, LivingAscii } from './core/living';
export type { LivingAsciiMode, LivingAsciiOptions } from './core/living';
export { bayer, blueNoise } from './core/noise';
export type { ThresholdMap } from './core/noise';
