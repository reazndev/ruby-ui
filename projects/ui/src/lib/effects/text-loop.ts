import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

import { RubyContentSwap } from './content-swap';
import { onScreen } from './on-screen';
import { loadEffectStyles } from './styles';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { RubyMotion } from '../foundations/motion/motion';
import { graphemes } from '../foundations/text';

/**
 * Cycles through `words` in place: the old word blurs out while the next one's letters rise one
 * after another, and the width follows each word. Screen readers read the whole list once. It
 * stands still at Instant (and so with reduced motion) and pauses while off screen.
 *
 *   A component library that feels <ruby-text-loop [words]="['tactile', 'quick', 'quiet']" />
 */
@Component({
  selector: 'ruby-text-loop',
  imports: [RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ruby-sr-only">{{ words().join(', ') }}</span>
    <ruby-content-swap
      aria-hidden="true"
      [key]="index()"
      [direction]="0"
    >
      @for (letter of letters(); track letter.id) {
        <span
          class="ruby-loop-letter"
          [style.--i]="$index"
          >{{ letter.char }}</span
        >
      }
    </ruby-content-swap>
  `,
  host: { class: 'ruby-text-loop' },
})
export class RubyTextLoop {
  readonly words = input.required<readonly string[]>();
  /** Time each word stays, in ms. Not scaled by the motion speed: it is reading time. */
  readonly interval = input<number>(injectRubyDefaults('textLoop').interval ?? 2600);

  protected readonly index = signal(0);
  protected readonly word = computed(() => this.words()[this.index() % this.words().length] ?? '');
  protected readonly letters = computed(() =>
    graphemes(this.word()).map((char, i) => ({ char, id: `${this.index()}:${i}` })),
  );

  constructor() {
    loadEffectStyles();
    const motion = inject(RubyMotion);
    const visible = onScreen(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
    effect((onCleanup) => {
      if (
        motion.instant() ||
        !visible() ||
        !Number.isFinite(this.interval()) ||
        this.interval() <= 0
      ) {
        return;
      }
      const timer = setInterval(
        () => this.index.update((i) => (i + 1) % Math.max(1, this.words().length)),
        this.interval(),
      );
      onCleanup(() => clearInterval(timer));
    });
  }
}
