import type { Rgb } from './palette';

/** Cell width as a share of the cell height (characters are taller than wide). */
const CELL_ASPECT = 0.6;

/** Marks a cell of the glyph layer as not painted yet. */
const NONE = 255;

/** Draws ramp glyphs into a cell grid and tints them. */
export class GlyphPainter {
  private readonly atlas = document.createElement('canvas');
  private readonly tint = document.createElement('canvas');
  private readonly tintCtx = this.tint.getContext('2d')!;
  private tintImage: ImageData | null = null;
  /** White glyphs as last painted, so a frame only redraws the cells whose glyph changed. */
  private readonly layer = document.createElement('canvas');
  private readonly layerCtx = this.layer.getContext('2d')!;
  /** Glyph painted per cell on the layer; NONE when the cell must be redrawn. */
  private painted = new Uint8Array(0);
  private key = '';
  cellW = 0;
  cellH = 0;

  constructor(private readonly ctx: CanvasRenderingContext2D) {}

  /** Sizes cells for a cell height in device pixels and rebuilds the atlas when needed. */
  layout(cellH: number, ramp: string, font: string): void {
    const cellW = Math.max(2, Math.round(cellH * CELL_ASPECT));
    const key = `${cellH}|${ramp}|${font}|${document.fonts.status}`;
    if (key === this.key) {
      return;
    }
    this.key = key;
    this.painted.fill(NONE);
    this.cellW = cellW;
    this.cellH = cellH;
    const glyphs = [...ramp];
    this.atlas.width = glyphs.length * cellW;
    this.atlas.height = cellH;
    const ctx = this.atlas.getContext('2d')!;
    const size = cellH * 0.86;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    // Only glyphs wider than the cell shrink, so `@` does not make every other glyph small.
    glyphs.forEach((g, i) => {
      ctx.font = `600 ${size}px ${font}`;
      const width = ctx.measureText(g).width;
      const fit = width > cellW * 0.94 ? size * ((cellW * 0.94) / width) : size;
      ctx.font = `600 ${fit}px ${font}`;
      ctx.fillText(g, i * cellW + cellW / 2, cellH / 2 + size * 0.04);
    });
  }

  /**
   * Paints `glyphs` (ramp indices, 0 = empty) with optional per-cell alpha, tinted by `ink`
   * (one color) or by `colors` (RGBA per cell).
   */
  paint(
    cols: number,
    rows: number,
    glyphs: Uint8Array,
    alpha: Float32Array | null,
    ink: Rgb | Uint8ClampedArray,
  ): void {
    const { cellW, cellH, atlas, layer, layerCtx } = this;
    const { width, height } = this.ctx.canvas;
    if (layer.width !== width || layer.height !== height || this.painted.length !== glyphs.length) {
      Object.assign(layer, { width, height });
      this.painted = new Uint8Array(glyphs.length).fill(NONE);
    }
    for (let y = 0, i = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++, i++) {
        const g = glyphs[i];
        const a = alpha ? alpha[i] : 1;
        if (this.painted[i] === g && a === 1) {
          continue;
        }
        layerCtx.clearRect(x * cellW, y * cellH, cellW, cellH);
        if (g !== 0) {
          layerCtx.globalAlpha = a;
          layerCtx.drawImage(atlas, g * cellW, 0, cellW, cellH, x * cellW, y * cellH, cellW, cellH);
        }
        this.painted[i] = a === 1 ? g : NONE;
      }
    }
    layerCtx.globalAlpha = 1;
    this.composite(cols, rows, ink);
  }

  private composite(cols: number, rows: number, ink: Rgb | Uint8ClampedArray): void {
    const { ctx, layer, cellW, cellH } = this;
    const { width, height } = ctx.canvas;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(layer, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    if (ink.length === 3) {
      ctx.fillStyle = `rgb(${ink[0]} ${ink[1]} ${ink[2]})`;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    } else {
      if (this.tint.width !== cols || this.tint.height !== rows) {
        this.tint.width = cols;
        this.tint.height = rows;
        this.tintImage = this.tintCtx.createImageData(cols, rows);
      }
      this.tintImage!.data.set(ink);
      this.tintCtx.putImageData(this.tintImage!, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.tint, 0, 0, cols * cellW, rows * cellH);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}
