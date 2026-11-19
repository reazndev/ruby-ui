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
import { DOT_ORDER, DotEngine, DotLoop, DotMask, DotOrder, DotPaint, DotShape } from './dot-engine';
import { DotFrame } from './dot-frame';

/** How a frame change plays: dots fade in place, or lit dots move to their new cells. */
export type DotMorph = 'fade' | 'travel';

export interface DotShowOptions {
  morph?: DotMorph;
  order?: DotOrder;
  /** Base ms at speed ×1. */
  duration?: number;
  /** Base ms at speed ×1. */
  stagger?: number;
}

/** Bumps whenever the theme may have changed, so canvas paint can be re-read from the tokens. */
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
  readonly morph = input<DotMorph>('fade');
  readonly order = input<DotOrder>(DOT_ORDER.random);
  /** Time one dot takes, base ms at speed ×1. */
  readonly duration = input<number>(RU_DURATION.morph);
  /** Spread of start times across the grid, base ms at speed ×1. */
  readonly stagger = input<number>(RU_DURATION.morph);

  private readonly motion = inject(RuMotion);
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
      const io = new IntersectionObserver(([entry]) => engine.setVisible(entry.isIntersecting));
      io.observe(this.host);
      this.destroy.onDestroy(() => {
        io.disconnect();
        engine.destroy();
      });
      this.engine.set(engine);
    });

    effect(() => {
      const engine = this.engine();
      if (!engine) return;
      engine.setLayout({ cols: this.cols(), rows: this.rows(), dot: this.dot(), gap: this.gapPx(), shape: this.shape(), mask: this.mask() });
      this.theme.version();
      engine.setPaint(this.readPaint());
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
    const transition = {
      duration: this.motion.ms(options.duration ?? this.duration()),
      stagger: this.motion.ms(options.stagger ?? this.stagger()),
      order: options.order ?? this.order(),
    };
    if ((options.morph ?? this.morph()) === 'travel') engine.travel(frame, transition);
    else engine.show(frame, transition);
  }

  /** The nearest cell to a pointer position, so hover has no dead zones. */
  cellAt(event: { clientX: number; clientY: number }): { x: number; y: number } {
    const rect = this.host.getBoundingClientRect();
    return this.engine()?.cellAt(event.clientX - rect.left, event.clientY - rect.top) ?? { x: 0, y: 0 };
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
