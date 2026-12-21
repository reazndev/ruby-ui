/*
 * The canvas every pixel effect draws on. Framework-free.
 *
 * It covers its host (absolutely positioned, so no layout shift), keeps the backing store at device
 * pixels, and runs a requestAnimationFrame loop only while the host is on screen and the tab is
 * visible. Animation time is scaled by the motion speed: at speed ×1.8 it runs 1.8× slower, and
 * at Instant (factor 0) it stands still, so drivers draw one static frame.
 */
import { onThemeChange } from './palette';
import { blockSource, findSource, type PixelSource, sourceFailed, sourceReady } from './source';
import { watchVisible } from './visible';
import { type RubyMeasure, rubySizes } from '../../foundations/layout/sizes';
import { nonZeroOr } from '../../foundations/numeric';

export interface PixelPointer {
  /** Device pixels from the canvas's top-left corner. */
  readonly x: number;
  readonly y: number;
  readonly inside: boolean;
}

export interface PixelFrame {
  readonly canvas: HTMLCanvasElement;
  /** Canvas size in device pixels. */
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
  /** Animation seconds, scaled by the motion speed. Stands still at Instant. */
  readonly time: number;
  /** Real milliseconds since the previous frame (0 on the first frame after a pause). */
  readonly dt: number;
  /** Current motion factor: 0 = Instant, 0.875 = Default, 1.35 = Calm. */
  readonly speed: number;
  readonly pointer: PixelPointer;
  /** Bumps when the theme changes, so drivers re-read their token colors. */
  readonly theme: number;
  /** The host's top in the viewport and the viewport height, both in device pixels. */
  readonly viewTop: number;
  readonly viewHeight: number;
}

export interface PointerEventInfo {
  readonly type: 'enter' | 'move' | 'leave';
  readonly x: number;
  readonly y: number;
}

export interface SurfaceOptions {
  /** Motion factor, read every frame. */
  speed: () => number;
  /** Draws one frame. Returns true while it needs more frames. */
  draw: (frame: PixelFrame) => boolean;
  /** Pointer enter/move/leave over the host, in device pixels. */
  pointer?: (event: PointerEventInfo) => void;
  /** Redraw on scroll (for scroll-linked effects). */
  scroll?: () => boolean;
  /** Most backing pixels per CSS pixel, below the device ratio for soft art that needs fewer. */
  resolution?: number;
  /** Most frames drawn per second; the frames in between are skipped. Read every frame. */
  maxFps?: number;
}

/** Optional debug sink: set `globalThis.rubyPixelDebug = []` to collect draw costs in ms. */
function recordDraw(name: string, start: number): void {
  const sink: unknown = Reflect.get(globalThis, 'rubyPixelDebug');
  if (Array.isArray(sink)) {
    sink.push({ name, ms: performance.now() - start });
  }
}

export class PixelSurface {
  readonly canvas: HTMLCanvasElement;
  private raf = 0;
  private last = 0;
  private time = 0;
  private visible = false;
  private themeVersion = 0;
  private pointer: PixelPointer = { x: 0, y: 0, inside: false };
  private readonly cleanups: Array<() => void> = [];

  constructor(
    readonly host: HTMLElement,
    private readonly name: string,
    private readonly options: SurfaceOptions,
  ) {
    // A canvas host is drawn into directly, so it can be the media source of another effect.
    this.canvas = host instanceof HTMLCanvasElement ? host : this.cover(host);

    const resized: RubyMeasure = () => this.resize();
    rubySizes.observe(host, resized);
    const doc = host.ownerDocument;
    this.cleanups.push(
      () => rubySizes.unobserve(host, resized),
      // No margin to start early: the canvas keeps its last frame, so it scrolls in already drawn.
      watchVisible(host, (visible) => {
        this.visible = visible;
        if (visible) {
          this.invalidate();
        } else {
          this.pause();
        }
      }),
      onThemeChange(() => {
        this.themeVersion++;
        this.invalidate();
      }),
    );

    if (options.pointer) {
      this.listenPointer(options.pointer);
    }
    if (options.scroll) {
      const onScroll = (event: Event) => {
        if (
          options.scroll?.() === true &&
          (event.target === doc ||
            (event.target instanceof Element && event.target.contains(this.host)))
        ) {
          this.invalidate();
        }
      };
      doc.addEventListener('scroll', onScroll, { passive: true, capture: true });
      this.cleanups.push(() => doc.removeEventListener('scroll', onScroll, { capture: true }));
    }
    this.fit();
    this.invalidate();
  }

  /** Asks for one more frame (it runs when the host is on screen). */
  invalidate(): void {
    if (this.raf !== 0 || !this.visible || this.canvas.width === 0) {
      return;
    }
    this.raf = requestAnimationFrame(this.frame);
  }

  drawable(src: PixelSource | null, frame: PixelFrame, enabled = true): PixelSource | null {
    const failed = !!src && sourceFailed(src);
    this.hide(failed || !enabled);
    return enabled && src && !failed && sourceReady(src) && frame.width > 0 ? src : null;
  }

  /** Hides the canvas, so a source that failed shows the browser's own fallback, such as alt text. */
  hide(hidden: boolean): void {
    this.canvas.style.visibility = hidden ? 'hidden' : '';
  }

  destroy(): void {
    this.pause();
    this.cleanups.forEach((fn) => fn());
    if (this.canvas !== this.host) {
      this.canvas.remove();
    }
  }

  /** Backing pixels per CSS pixel: the device ratio, capped by `resolution`. */
  get scale(): number {
    return Math.min(nonZeroOr(devicePixelRatio, 1), this.options.resolution ?? Infinity);
  }

  /** Adds the canvas that covers the host (absolutely positioned, so no layout shift). */
  private cover(host: HTMLElement): HTMLCanvasElement {
    const canvas = host.ownerDocument.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'ruby-pixel-canvas';
    Object.assign(canvas.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      display: 'block',
      pointerEvents: 'none',
      borderRadius: 'inherit',
    });
    if (getComputedStyle(host).position === 'static') {
      host.style.setProperty('position', 'relative');
    }
    host.appendChild(canvas);
    return canvas;
  }

  private pause(): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.last = 0;
  }

  /**
   * Sizing the backing store clears it, so a drawn canvas keeps its old picture, stretched, until the
   * next frame fits and draws in one go. Only an empty one, or a host with no width, is fitted here.
   */
  private resize(): void {
    if (this.canvas.width === 0 || this.host.clientWidth === 0) {
      this.fit();
    }
    this.invalidate();
  }

  /** Matches the backing store to the host at the current DPR. */
  private fit(): void {
    const dpr = this.scale;
    const w = Math.round(this.host.clientWidth * dpr);
    const h = Math.round(this.host.clientHeight * dpr);
    if (w !== this.canvas.width || h !== this.canvas.height) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  private frameGap(): number {
    const { maxFps } = this.options;
    return maxFps !== undefined && maxFps > 0 ? 1000 / maxFps - 2 : 0;
  }

  private readonly frame = (now: number) => {
    this.raf = 0;
    // Skips a frame that comes too soon; the 2 ms slack keeps a 30 fps cap from falling to 20 on a 60 Hz screen.
    const gap = this.frameGap();
    if (this.last !== 0 && now - this.last < gap) {
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    this.fit(); // Catches DPR changes (zoom, moving to another screen).
    const dt = this.last !== 0 ? Math.min(now - this.last, 100) : 0;
    this.last = now;
    const speed = this.options.speed();
    if (speed > 0) {
      this.time += dt / 1000 / speed;
    }
    const dpr = this.scale;
    const rect = this.options.scroll?.() === true ? this.host.getBoundingClientRect() : null;
    const t0 = performance.now();
    const more = this.draw({
      canvas: this.canvas,
      width: this.canvas.width,
      height: this.canvas.height,
      dpr,
      time: this.time,
      dt,
      speed,
      pointer: this.pointer,
      theme: this.themeVersion,
      viewTop: (rect?.top ?? 0) * dpr,
      viewHeight: innerHeight * dpr,
    });
    recordDraw(this.name, t0);
    if (more) {
      this.invalidate();
    } else {
      this.last = 0;
    }
  };

  private draw(frame: PixelFrame): boolean {
    try {
      return this.options.draw(frame);
    } catch (error) {
      // Canvas readback and WebGL texture uploads both reject media without CORS permission.
      if (!(error instanceof DOMException) || error.name !== 'SecurityError') {
        throw error;
      }
      const source = findSource(this.host);
      if (!source) {
        throw error;
      }
      blockSource(source);
      this.hide(true);
      return false;
    }
  }

  private listenPointer(callback: (event: PointerEventInfo) => void): void {
    const handle = (type: PointerEventInfo['type']) => (e: PointerEvent) => {
      const rect = this.host.getBoundingClientRect();
      const dpr = this.scale;
      const x = (e.clientX - rect.left) * dpr;
      const y = (e.clientY - rect.top) * dpr;
      this.pointer = { x, y, inside: type !== 'leave' };
      callback({ type, x, y });
      this.invalidate();
    };
    const events = [
      ['pointerenter', handle('enter')],
      ['pointermove', handle('move')],
      ['pointerleave', handle('leave')],
    ] as const;
    events.forEach(([name, fn]) => this.host.addEventListener(name, fn, { passive: true }));
    this.cleanups.push(() =>
      events.forEach(([name, fn]) => this.host.removeEventListener(name, fn)),
    );
  }
}
