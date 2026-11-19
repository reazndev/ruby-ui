import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  untracked,
  viewChildren,
} from '@angular/core';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { loadEffectStyles } from './styles';

/**
 * - `sweep`: characters settle from left to right.
 * - `random`: characters settle in a random order.
 */
export type RuTextScrambleVariant = 'sweep' | 'random';

/** Mid-width glyphs only, so a scrambled character stays close to the width it reserves. */
const GLYPHS = 'abcdeghknopqrsuvxyz0123456789';

/**
 * Scrambles each character before it settles on `text`, on first render and whenever `text`
 * changes. Every character keeps its final width, so the line never jitters. Screen readers read
 * the final text. At Instant the text shows at once.
 */
@Component({
  selector: 'ru-text-scramble',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ru-sr-only">{{ text() }}</span>
    <span aria-hidden="true">
      @for (char of chars(); track $index) {
        <span #char class="ru-scr-ch">{{ char }}</span>
      }
    </span>
  `,
  host: { class: 'ru-text-scramble' },
})
export class RuTextScramble {
  readonly text = input.required<string>();
  readonly variant = input<RuTextScrambleVariant>('sweep');

  protected readonly chars = computed(() => [...this.text()]);
  private readonly cells = viewChildren<ElementRef<HTMLElement>>('char');
  private readonly motion = inject(RuMotion);
  private frame = 0;

  constructor() {
    loadEffectStyles();
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
    afterRenderEffect({
      write: () => {
        const cells = this.cells().map((c) => c.nativeElement);
        this.text();
        untracked(() => this.play(cells));
      },
    });
  }

  private play(cells: HTMLElement[]): void {
    cancelAnimationFrame(this.frame);
    const duration = this.motion.ms(RU_DURATION.morph * 1.8);
    const active = cells.filter((c) => c.textContent?.trim());
    if (!duration || !active.length) {
      cells.forEach((c) => c.removeAttribute('data-glyph'));
      return;
    }
    const order = this.variant() === 'random' ? [...active].sort(() => Math.random() - 0.5) : active;
    // Each character settles at its own moment; the first 30% of the time everything scrambles.
    const settle = new Map(order.map((c, i) => [c, 0.3 + (0.7 * (i + 1)) / order.length]));
    const start = performance.now();
    let last = 0;
    const tick = (now: number) => {
      const t = (now - start) / duration;
      const swap = now - last > 45;
      if (swap) last = now;
      active.forEach((c) => {
        if (t >= settle.get(c)!) c.removeAttribute('data-glyph');
        else if (swap) c.dataset['glyph'] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      });
      if (t < 1) this.frame = requestAnimationFrame(tick);
    };
    active.forEach((c) => (c.dataset['glyph'] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]));
    this.frame = requestAnimationFrame(tick);
  }
}
