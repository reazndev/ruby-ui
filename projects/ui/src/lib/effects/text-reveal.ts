import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RuEntrance, RuStagger } from './in-view';
import { loadEffectStyles } from './styles';

/**
 * Reveals `text` word by word when it scrolls into view (once), using the stagger entrances.
 * Screen readers read the whole string at once.
 *
 *   <ru-text-reveal text="Components that feel tactile." entrance="blur" />
 */
@Component({
  selector: 'ru-text-reveal',
  imports: [RuStagger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ru-sr-only">{{ text() }}</span>
    <span aria-hidden="true" [ruStagger]="entrance()" [ruStaggerStep]="step()">
      @for (word of words(); track $index) {
        <span class="ru-reveal-word">{{ word }}</span>{{ ' ' }}
      }
    </span>
  `,
  host: { class: 'ru-text-reveal' },
})
export class RuTextReveal {
  readonly text = input.required<string>();
  readonly entrance = input<RuEntrance>('blur');
  /** Delay between words in ms at the default speed. */
  readonly step = input(60);

  protected readonly words = computed(() => this.text().split(/\s+/).filter(Boolean));

  constructor() {
    loadEffectStyles();
  }
}
