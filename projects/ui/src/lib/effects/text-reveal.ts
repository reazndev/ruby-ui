import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';

import { BLUR_IN, enterOnView } from './enter';
import { loadEffectStyles } from './styles';

/**
 * Reveals `text` word by word when it scrolls into view (once): each word fades in from a soft
 * blur. Screen readers read the whole string at once.
 *
 *   <ruby-text-reveal text="Components that feel tactile." />
 */
@Component({
  selector: 'ruby-text-reveal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ruby-sr-only">{{ text() }}</span>
    <span aria-hidden="true">
      @for (word of words(); track $index) {
        <span class="ruby-reveal-word">{{ word }}</span
        >{{ ' ' }}
      }
    </span>
  `,
  host: { class: 'ruby-text-reveal' },
})
export class RubyTextReveal {
  readonly text = input.required<string>();
  /** Delay between words in ms at the default speed. */
  readonly step = input(60);

  protected readonly words = computed(() => this.text().split(/\s+/).filter(Boolean));

  constructor() {
    loadEffectStyles();
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    enterOnView(
      host,
      () => [...host.querySelectorAll<HTMLElement>('.ruby-reveal-word')],
      BLUR_IN,
      this.step,
    );
  }
}
