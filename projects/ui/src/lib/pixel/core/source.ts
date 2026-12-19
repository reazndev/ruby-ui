/*
 * Media sources for pixel effects: an <img>, <video> or <canvas>. Framework-free.
 */

export type PixelSource = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement;

/** The media element an effect reads: the first img/video/canvas child of the host. */
export const findSource = (host: HTMLElement): PixelSource | null =>
  host.querySelector<PixelSource>(
    ':scope > img, :scope > video, :scope > canvas:not(.ruby-pixel-canvas)',
  );

export function sourceSize(src: PixelSource): readonly [number, number] {
  if (src instanceof HTMLImageElement) {
    return [src.naturalWidth, src.naturalHeight];
  }
  if (src instanceof HTMLVideoElement) {
    return [src.videoWidth, src.videoHeight];
  }
  return [src.width, src.height];
}

export const sourceReady = (src: PixelSource): boolean =>
  src instanceof HTMLVideoElement ? src.readyState >= 2 : sourceSize(src)[0] > 0;

// A blocked frame stays unreadable until the browser loads new media into this element.
const blocked = new WeakSet<PixelSource>();

export function blockSource(src: PixelSource): void {
  blocked.add(src);
}

export const sourceFailed = (src: PixelSource): boolean =>
  blocked.has(src) ||
  (src instanceof HTMLImageElement
    ? src.complete && src.naturalWidth === 0
    : src instanceof HTMLVideoElement && src.error !== null);

/**
 * A canvas that draws a still frame sets this attribute, so effects reading it stop polling, and
 * dispatches `PIXEL_SOURCE_CHANGE` when it draws a new one.
 */
export const PIXEL_STILL_ATTR = 'data-ruby-still';
export const PIXEL_SOURCE_CHANGE = 'ruby-pixels';

/**
 * A canvas that dispatches `PIXEL_SOURCE_CHANGE` for every frame it draws sets this attribute, so
 * effects reading it copy its pixels on that event instead of on every frame.
 */
export const PIXEL_PUSH_ATTR = 'data-ruby-push';

/** True when the source changes by itself: a playing video or a canvas that is not still. */
export const sourceLive = (src: PixelSource): boolean =>
  src instanceof HTMLVideoElement
    ? !src.paused && !src.ended
    : src instanceof HTMLCanvasElement && !src.hasAttribute(PIXEL_STILL_ATTR);

/** True when an effect has to copy the source on every frame to keep up: it is live and does not push its frames. */
export const sourcePolled = (src: PixelSource): boolean =>
  sourceLive(src) && !src.hasAttribute(PIXEL_PUSH_ATTR);

function sourceEvents(src: PixelSource): string[] {
  if (src instanceof HTMLVideoElement) {
    return ['loadeddata', 'play', 'seeked', 'error'];
  }
  return src instanceof HTMLCanvasElement ? [PIXEL_SOURCE_CHANGE] : ['load', 'error'];
}

/** Calls `fn` when the source gets (new) pixels or fails: image load, video data or play, a new canvas frame. */
export function onSourceChange(src: PixelSource, fn: () => void): () => void {
  const events = sourceEvents(src);
  const change = (event: Event) => {
    if (event.type === 'load' || event.type === 'loadeddata') {
      blocked.delete(src);
    }
    fn();
  };
  events.forEach((e) => src.addEventListener(e, change));
  return () => events.forEach((e) => src.removeEventListener(e, change));
}

/** The part of a `sw`×`sh` source that `object-fit: cover` shows in a `dw`×`dh` box. */
export function coverCrop(
  sw: number,
  sh: number,
  dw: number,
  dh: number,
): readonly [number, number, number, number] {
  const scale = Math.max(dw / sw, dh / sh);
  const w = dw / scale;
  const h = dh / scale;
  return [(sw - w) / 2, (sh - h) / 2, w, h];
}

/** Reads a source scaled down to a small grid. The browser's downscale averages each cell. */
export class Sampler {
  private readonly canvas = document.createElement('canvas');
  private readonly ctx = this.canvas.getContext('2d', { willReadFrequently: true })!;

  /** RGBA bytes of the source covered into `cols`×`rows`, cropped like a `boxW`×`boxH` cover box. */
  sample(
    src: PixelSource,
    cols: number,
    rows: number,
    boxW = cols,
    boxH = rows,
  ): Uint8ClampedArray {
    if (this.canvas.width !== cols || this.canvas.height !== rows) {
      this.canvas.width = cols;
      this.canvas.height = rows;
    }
    const [sw, sh] = sourceSize(src);
    const [sx, sy, cw, ch] = coverCrop(sw, sh, boxW, boxH);
    this.ctx.imageSmoothingQuality = 'medium';
    this.ctx.drawImage(src, sx, sy, cw, ch, 0, 0, cols, rows);
    try {
      return this.ctx.getImageData(0, 0, cols, rows).data;
    } catch (error) {
      // Reset the tainted bitmap before a replacement image with the same dimensions loads.
      this.canvas.width = 0;
      throw error;
    }
  }
}

export class Luminance {
  private readonly range = { lo: 0, hi: 0 };
  values = new Float32Array(0);

  /** Stretch the darkest and brightest 1% to the ends of the range. */
  measure(rgba: Uint8ClampedArray, live = false): void {
    const out = this.values;
    const hist = new Uint32Array(256);
    for (let i = 0, p = 0; i < out.length; i++, p += 4) {
      const l = 0.2126 * rgba[p] + 0.7152 * rgba[p + 1] + 0.0722 * rgba[p + 2];
      out[i] = l;
      hist[l | 0]++;
    }
    const cut = out.length * 0.01;
    let lo = 0;
    let hi = 255;
    let lower = 0;
    let upper = 0;
    while (lo < 255 && lower + hist[lo] < cut) {
      lower += hist[lo++];
    }
    while (hi > 0 && upper + hist[hi] < cut) {
      upper += hist[hi--];
    }
    if (live) {
      const range = this.range;
      // Live sources ease their range (start it at hi 0), so the picture does not pump frame to frame.
      const k = range.hi !== 0 ? 0.1 : 1;
      range.lo += (lo - range.lo) * k;
      range.hi += (hi - range.hi) * k;
      lo = range.lo;
      hi = range.hi;
    }
    const span = Math.max(24, hi - lo);
    for (let i = 0; i < out.length; i++) {
      out[i] = Math.min(1, Math.max(0, (out[i] - lo) / span));
    }
  }
}
