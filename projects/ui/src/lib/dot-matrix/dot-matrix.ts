import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injectable,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuDotCause } from './dot-cause';
import { DOT_ORDER, DotEngine, DotLoop, DotMask, DotOrder, DotPaint, DotShape } from './dot-engine';
import { DotFrame } from './dot-frame';

/**
 * How a frame change plays.
 * - `auto`: `touch` when a pointer on this grid (or on the control holding it) caused the
 *   change, `dissolve` for anything else: a timer, new data, a key, or a control elsewhere.
 * - `touch`: dots change outward from where the user acted: the pointer, or the focused element
 *   after a key. With no user input it starts from the middle.
 * - `dissolve`: dots change in a stable random order.
 * - `wave`: left to right. `scanline`: top to bottom.
 * - `travel`: lit dots move to their new cells.
 */
export type DotTransitionName = 'auto' | 'touch' | 'dissolve' | 'wave' | 'scanline' | 'travel';

/** A named transition, or a custom stagger order for dots that change in place. */
export type DotTransition = DotTransitionName | DotOrder;

const ORDERS = { dissolve: DOT_ORDER.random, wave: DOT_ORDER.wave, scanline: DOT_ORDER.scan } as const;

export interface DotShowOptions {
  transition?: DotTransition;
  /** Base ms at speed ×1. */
  duration?: number;
  /** Base ms at speed ×1. */
  stagger?: number;
}

/**
 * Bumps whenever the theme or the device pixel ratio may have changed (zoom, another screen), so
 * canvas paint is re-read from the tokens and redrawn at the new ratio.
 */
@Injectable({ providedIn: 'root' })
export class RuThemeWatch {
  readonly version = signal(0);

  constructor() {
    const doc = inject(DOCUMENT);
    const win = doc.defaultView;
    if (!win) return;
    const bump = () => this.version.update((v) => v + 1);
    new MutationObserver(bump).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    win.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', bump);
    const watchRatio = () =>
      win.matchMedia?.(`(resolution: ${win.devicePixelRatio}dppx)`).addEventListener('change', () => (bump(), watchRatio()), { once: true });
    watchRatio();
  }
}

/**
 * A grid of equal dots. Give it a `frame` (it animates every change per dot) or a `loop`
 * (a procedural animation). Wrappers that need a different transition per change call `show()`.
 * Colors come from tokens: `--dot-c0..3` for the lit palette, `--dot-well-*` and `--dot-glow`.
 */
@Component({
  selector: 'ru-dot-matrix',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas #canvas aria-hidden="true"></canvas><i #probe></i>`,
  styleUrl: './dot-matrix.scss',
  host: {
    '[style.width.px]': 'width()',
    '[style.height.px]': 'height()',
  },
})
export class RuDotMatrix {
  readonly cols = input(8, { transform: numberAttribute });
  readonly rows = input(8, { transform: numberAttribute });
  /** Dot size in px. */
  readonly dot = input(8, { transform: numberAttribute });
  /** Gap between dots in px. Defaults to a third of the dot. */
  readonly gap = input<number | undefined>(undefined);
  readonly shape = input<DotShape>('round');
  /** Cells that draw a well; all when unset. */
  readonly mask = input<DotMask | null>(null);
  readonly frame = input<DotFrame | null>(null);
  readonly loop = input<DotLoop | null>(null);
  readonly transition = input<DotTransition>('auto');
  /** Time one dot takes, base ms at speed ×1. */
  readonly duration = input<number>(RU_DURATION.morph);
  /** Spread of start times across the grid, base ms at speed ×1. */
  readonly stagger = input<number>(RU_DURATION.morph);

  private readonly motion = inject(RuMotion);
  private readonly cause = inject(RuDotCause);
  private readonly theme = inject(RuThemeWatch);
  private readonly destroy = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly probe = viewChild.required<ElementRef<HTMLElement>>('probe');
  private readonly engine = signal<DotEngine | null>(null);

  private readonly gapPx = computed(() => this.gap() ?? Math.max(1, Math.round(this.dot() / 3)));
  protected readonly width = computed(() => this.cols() * this.dot() + (this.cols() - 1) * this.gapPx());
  protected readonly height = computed(() => this.rows() * this.dot() + (this.rows() - 1) * this.gapPx());

  constructor() {
    afterNextRender(() => {
      const engine = new DotEngine(this.canvas().nativeElement);
      const doc = this.host.ownerDocument;
      let onScreen = false;
      const sync = () => engine.setVisible(onScreen && !doc.hidden);
      const io = new IntersectionObserver(([entry]) => ((onScreen = entry.isIntersecting), sync()));
      io.observe(this.host);
      doc.addEventListener('visibilitychange', sync);
      this.destroy.onDestroy(() => {
        io.disconnect();
        doc.removeEventListener('visibilitychange', sync);
        engine.destroy();
      });
      this.engine.set(engine);
    });

    effect(() => {
      const engine = this.engine();
      if (!engine) return;
      engine.setLayout({ cols: this.cols(), rows: this.rows(), dot: this.dot(), gap: this.gapPx(), shape: this.shape(), mask: this.mask() });
      this.theme.version();
      // A detached host has no computed colors to read.
      if (this.host.isConnected) engine.setPaint(this.readPaint());
    });

    effect(() => {
      const engine = this.engine();
      const frame = this.frame();
      if (engine && frame) untracked(() => this.show(frame));
    });

    effect(() => {
      const engine = this.engine();
      if (engine) engine.play(this.loop(), this.motion.factor());
    });
  }

  /** Shows a frame with this matrix's transition, or with the overrides given. */
  show(frame: DotFrame, options: DotShowOptions = {}): void {
    const engine = this.engine();
    if (!engine) return;
    const transition = options.transition ?? this.transition();
    const duration = this.motion.ms(options.duration ?? this.duration());
    const stagger = this.motion.ms(options.stagger ?? this.stagger());
    if (transition === 'travel') engine.travel(frame, { duration, stagger });
    else engine.show(frame, { duration, stagger, order: this.orderFor(transition) });
  }

  /** The nearest cell to a pointer position, so hover has no dead zones. */
  cellAt(event: { clientX: number; clientY: number }): { x: number; y: number } {
    const rect = this.host.getBoundingClientRect();
    return this.engine()?.cellAt(event.clientX - rect.left, event.clientY - rect.top) ?? { x: 0, y: 0 };
  }

  private orderFor(transition: Exclude<DotTransition, 'travel'>): DotOrder {
    if (typeof transition === 'function') return transition;
    const cause = this.cause.current();
    if (transition === 'auto') transition = this.cause.touched(cause, this.host) ? 'touch' : 'dissolve';
    if (transition !== 'touch') return ORDERS[transition];
    if (!cause) return DOT_ORDER.radial((this.cols() - 1) / 2, (this.rows() - 1) / 2);
    const rect = this.host.getBoundingClientRect();
    const pitch = this.dot() + this.gapPx();
    const cell = (client: number, edge: number) => (client - edge - this.dot() / 2) / pitch;
    return DOT_ORDER.radial(cell(cause.x, rect.left), cell(cause.y, rect.top));
  }

  private readPaint(): DotPaint {
    const probe = this.probe().nativeElement;
    const color = (token: string) => {
      probe.style.color = `var(${token})`;
      return getComputedStyle(probe).color;
    };
    return {
      wellTop: color('--_well-top'),
      wellBot: color('--_well-bot'),
      wellInset: color('--_well-inset'),
      wellRing: color('--_well-ring'),
      lit: [0, 1, 2, 3].map((i) => color(`--_c${i}`)),
      glow: parseFloat(getComputedStyle(this.host).getPropertyValue('--_glow')) || 0,
    };
  }
}
