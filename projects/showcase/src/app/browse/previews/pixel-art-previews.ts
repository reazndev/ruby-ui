import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  type AsciiPatternName,
  type PixelFxMode,
  RubyAsciiArt,
  RubyPixelFx,
} from '@reazndev/ruby-ui/pixel';
import { previewLoop } from '@showcase/browse/preview';

const BLEED =
  ':host { position: absolute; inset: 0; } figure { position: absolute; inset: 0; margin: 0; } img { width: 100%; height: 100%; object-fit: cover; display: block; }';

const ARTS: Array<{
  pattern: AsciiPatternName;
  cell: number;
  color: string | readonly string[];
  label: string;
}> = [
  { pattern: 'noise', cell: 10, color: ['--fg-3', '--ruby-900'], label: 'Drifting noise' },
  { pattern: 'torus', cell: 11, color: ['--fg-3', '--fg', '--ruby-900'], label: 'A spinning ring' },
  { pattern: 'wave', cell: 14, color: '--ruby-900', label: 'Loading' },
];

/** Generative characters: a noise field, a spinning torus, then a wave loader. The canvas pauses off screen. */
@Component({
  selector: 'sc-ascii-art-preview',
  imports: [RubyAsciiArt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-ascii-art
    class="art"
    [pattern]="art().pattern"
    [cell]="art().cell"
    [color]="art().color"
    [label]="art().label"
  />`,
  styles:
    ':host { position: absolute; inset: 0; } .art { position: absolute; inset: 0; font-family: var(--font-ascii); }',
})
export class AsciiArtPreview {
  protected readonly art = signal(ARTS[0]);

  constructor() {
    previewLoop(
      ARTS.map((a) => () => this.art.set(a)),
      3200,
    );
  }
}

const MODES: Array<{ mode: PixelFxMode; cell: number }> = [
  { mode: 'halftone', cell: 7 },
  { mode: 'pixelate', cell: 12 },
  { mode: 'crt', cell: 4 },
  { mode: 'glitch', cell: 5 },
  { mode: 'thermal', cell: 7 },
  { mode: 'sketch', cell: 6 },
];

/** The same photo through a cycle of shader looks. */
@Component({
  selector: 'sc-shader-preview',
  imports: [RubyPixelFx],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<figure
    [rubyPixelFx]="fx().mode"
    [cell]="fx().cell"
    [pointer]="false"
    ><img
      src="sig/cover-3.jpg"
      alt=""
      width="720"
      height="900"
  /></figure>`,
  styles: BLEED,
})
export class ShaderPreview {
  protected readonly fx = signal(MODES[0]);

  constructor() {
    previewLoop(MODES.map((m) => () => this.fx.set(m)));
  }
}
