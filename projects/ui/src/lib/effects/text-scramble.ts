import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  inject,
  input,
  untracked,
  viewChildren,
} from '@angular/core';

import { loadEffectStyles } from './styles';
import { cancelFrame } from '../foundations/dom';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { graphemes } from '../foundations/text';

/** Mid-width glyphs only, so a scrambled character stays close to the width it reserves. */
const GLYPHS = 'abcdeghknopqrsuvxyz0123456789';

/**
 * Scrambles each character before it settles on `text`, left to right, on first render and
 * whenever `text` changes. Every character keeps its final width, so the line never jitters. Screen readers read
 * the final text. At Instant the text shows at once.
 */
@Component({
  selector: 'ruby-text-scramble',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ruby-sr-only">{{ text() }}</span>
    <span aria-hidden="true">
      @for (char of chars(); track $index) {
        <span
          #char
          class="ruby-scr-ch"
          >{{ char }}</span
        >
      }
    </span>
  `,
  host: { class: 'ruby-text-scramble' },
})
export class RubyTextScramble {
  readonly text = input.required<string>();

  protected readonly chars = computed(() => graphemes(this.text()));
  private readonly cells = viewChildren<ElementRef<HTMLElement>>('char');
  private readonly motion = inject(RubyMotion);
  private frame = 0;

  constructor() {
    loadEffectStyles();
    inject(DestroyRef).onDestroy(() => cancelFrame(this.frame));
    afterRenderEffect({
      write: () => {
        const cells = this.cells().map((c) => c.nativeElement);
        this.text();
        untracked(() => this.play(cells));
      },
    });
  }

  private play(cells: HTMLElement[]): void {
    cancelFrame(this.frame);
    // Also off the characters the new text turned into spaces, which do not scramble.
    cells.forEach((c) => c.removeAttribute('data-glyph'));
    const duration = this.motion.ms(RUBY_DURATION.morph * 1.8);
    const active = cells.filter((c) => c.textContent.trim() !== '');
    if (duration === 0 || active.length === 0) {
      return;
    }
    // Each character settles at its own moment; the first 30% of the time everything scrambles.
    const settle = new Map(active.map((c, i) => [c, 0.3 + (0.7 * (i + 1)) / active.length]));
    const start = performance.now();
    let last = 0;
    const tick = (now: number) => {
      const t = (now - start) / duration;
      const swap = now - last > 45;
      if (swap) {
        last = now;
      }
      active.forEach((c) => {
        if (t >= settle.get(c)!) {
          c.removeAttribute('data-glyph');
        } else if (swap) {
          c.setAttribute('data-glyph', GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
        }
      });
      if (t < 1) {
        this.frame = requestAnimationFrame(tick);
      }
    };
    active.forEach((c) =>
      c.setAttribute('data-glyph', GLYPHS[Math.floor(Math.random() * GLYPHS.length)]),
    );
    this.frame = requestAnimationFrame(tick);
  }
}
