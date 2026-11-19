import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { RuContentSwap } from './content-swap';
import { loadEffectStyles } from './styles';

/**
 * - `roll`: the word rolls up and the next one rises from below.
 * - `blur`: the words cross-fade through a blur, in place.
 * - `letters`: the next word's letters rise one after another.
 */
export type RuTextLoopVariant = 'roll' | 'blur' | 'letters';

/**
 * Cycles through `words` in place; the width follows each word. Screen readers read the whole
 * list once. At Instant the words still change, without motion.
 *
 *   A component library that feels <ru-text-loop [words]="['tactile', 'quick', 'quiet']" />
 */
@Component({
  selector: 'ru-text-loop',
  imports: [RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ru-sr-only">{{ words().join(', ') }}</span>
    <ru-content-swap
      aria-hidden="true"
      axis="y"
      distance="40%"
      [key]="index()"
      [direction]="variant() === 'roll' ? 1 : 0"
    >
      @if (variant() === 'letters') {
        @for (letter of letters(); track letter.id) {
          <span class="ru-loop-letter" [style.--i]="$index">{{ letter.char }}</span>
        }
      } @else {
        {{ word() }}
      }
    </ru-content-swap>
  `,
  host: { class: 'ru-text-loop' },
})
export class RuTextLoop {
  readonly words = input.required<readonly string[]>();
  /** Time each word stays, in ms. Not scaled by the motion speed: it is reading time. */
  readonly interval = input(2600);
  readonly variant = input<RuTextLoopVariant>('roll');

  protected readonly index = signal(0);
  protected readonly word = computed(() => this.words()[this.index() % this.words().length] ?? '');
  protected readonly letters = computed(() => [...this.word()].map((char, i) => ({ char, id: `${this.index()}:${i}` })));

  constructor() {
    loadEffectStyles();
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let timer: ReturnType<typeof setTimeout>;
      const next = () => {
        timer = setTimeout(() => {
          this.index.update((i) => (i + 1) % Math.max(1, this.words().length));
          next();
        }, this.interval());
      };
      next();
      destroyRef.onDestroy(() => clearTimeout(timer));
    });
  }
}
