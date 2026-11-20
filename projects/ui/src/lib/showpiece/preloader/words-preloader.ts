import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { motionBlur } from '../../foundations/motion/effects';
import { RU_BOUNCE, RU_DURATION, springCurve } from '../../foundations/motion/motion';
import { g2Rect } from '../cursor/g2';
import { RuPreloader } from './preloader';

/**
 * - `curtain`: the panel lifts away; its bottom edge hangs in a convex curve that flattens as it goes.
 * - `aperture`: a ruby panel opens a G2 window from the last word until the page shows through.
 * - `split`: an inverse panel parts at the middle like an eye opening.
 */
export type RuWordsPreloaderVariant = 'curtain' | 'aperture' | 'split';

const HELLO = ['Hello', 'Bonjour', 'Ciao', 'Hallo', 'Hola', 'Olá', 'Hej', 'Ahoj'];
/** Base ms at ×1: the first word holds, the rest flick past, the last one settles. */
const FIRST = 620;
const EACH = 150;
const LAST = 240;
const ease = springCurve(RU_BOUNCE.calm);

/**
 * A full-cover preloader that greets with a sequence of words, then reveals the page.
 *
 *   <ru-words-preloader [progress]="loaded()" (done)="ready.set(true)" />
 */
@Component({
  selector: 'ru-words-preloader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './words-preloader.scss',
  template: `
    <svg class="panel" aria-hidden="true"><path #panel fill-rule="evenodd" /></svg>
    <div #word class="word" aria-hidden="true">
      @for (w of shown(); track index()) {
        <span class="w" [class.first]="index() === 0">{{ w }}</span>
      }
    </div>
  `,
  host: { class: 'ru-words-preloader', '[attr.data-variant]': 'variant()' },
})
export class RuWordsPreloader extends RuPreloader {
  readonly words = input<readonly string[]>(HELLO);
  readonly variant = input<RuWordsPreloaderVariant>('curtain');

  protected readonly index = signal(0);
  protected readonly shown = computed(() => [this.words()[this.index()] ?? '']);
  protected get introBase(): number {
    return FIRST + (this.words().length - 1) * EACH + LAST;
  }
  protected readonly exitBase = RU_DURATION.morph * 1.6;

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly panel = viewChild.required<ElementRef<SVGPathElement>>('panel');
  private readonly wordRef = viewChild.required<ElementRef<HTMLElement>>('word');
  private raf = 0;

  constructor() {
    super();
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const ro = new ResizeObserver(() => this.phase() !== 'exit' && this.draw(0));
      ro.observe(this.host);
      destroyRef.onDestroy(() => {
        ro.disconnect();
        cancelAnimationFrame(this.raf);
      });
    });
  }

  protected override onIntro(): void {
    this.reset();
    const step = this.motion.ms(EACH);
    this.words()
      .slice(1)
      .forEach((_, i) => this.after(this.motion.ms(FIRST) + step * i, () => this.index.set(i + 1)));
  }

  protected override onStill(): void {
    this.reset();
  }

  protected override onExit(duration: number): void {
    cancelAnimationFrame(this.raf);
    if (!duration) return this.draw(1);
    const word = this.wordRef().nativeElement;
    if (this.variant() === 'curtain') motionBlur(word, duration * 0.6, 1.2, 'y');
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      this.draw(ease(t));
      if (t < 1) this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  private reset(): void {
    cancelAnimationFrame(this.raf);
    this.index.set(0);
    this.draw(0);
  }

  /** Draws the panel and places the word at exit progress `e` (0 covered, 1 gone; may overshoot). */
  private draw(e: number): void {
    const W = this.host.clientWidth;
    const H = this.host.clientHeight;
    const word = this.wordRef().nativeElement;
    let d = '';
    switch (this.variant()) {
      case 'curtain': {
        // The edge hangs deepest as it starts to lift, and is flat by the time it leaves.
        const sag = Math.min(H * 0.22, 140) * (1 - Math.min(1, e)) * Math.min(1, e * 5);
        const bottom = H * (1 - e);
        d = `M0 0H${W}V${bottom}C${W * 0.78} ${bottom + sag} ${W * 0.22} ${bottom + sag} 0 ${bottom}Z`;
        word.style.transform = `translateY(${bottom - H}px)`;
        word.style.opacity = '';
        break;
      }
      case 'aperture': {
        // A pill opens around the word, then grows into a G2 window bigger than the page.
        const p = Math.max(0, e);
        const big = Math.hypot(W, H) * 1.1;
        const startW = word.offsetWidth + 40;
        const startH = word.offsetHeight + 16;
        const grow = Math.min(1, p) ** 2.4;
        const w = (startW + (big - startW) * grow) * Math.min(1, p * 6);
        const h = (startH + (big - startH) * grow) * Math.min(1, p * 6);
        d = `M0 0H${W}V${H}H0Z` + (h > 0.5 ? g2Rect(w, h, Math.min(h / 2, 28 + 40 * grow), W / 2, H / 2) : '');
        word.style.transform = `scale(${1 + 0.12 * e})`;
        word.style.opacity = String(Math.max(0, 1 - e * 2.5));
        break;
      }
      default: {
        // Two lids part from the middle; their edges arch away from each other as they open.
        const p = Math.max(0, e);
        const gap = (H / 2) * p;
        const arch = H * 0.2 * Math.sin(Math.PI * Math.min(1, p));
        const top = H / 2 - gap;
        const bot = H / 2 + gap;
        d =
          `M0 0H${W}V${top}C${W * 0.7} ${top - arch} ${W * 0.3} ${top - arch} 0 ${top}Z` +
          `M0 ${H}H${W}V${bot}C${W * 0.7} ${bot + arch} ${W * 0.3} ${bot + arch} 0 ${bot}Z`;
        word.style.transform = `scale(${1 - 0.08 * p})`;
        word.style.opacity = String(Math.max(0, 1 - p * 3));
      }
    }
    this.panel().nativeElement.setAttribute('d', d);
  }
}
