import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  untracked,
} from '@angular/core';

import { staggerStep } from '../../effects/enter';
import { cancelAnimations } from '../../foundations/dom';
import { drawnTranslate } from '../../foundations/motion/drag';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { motionBlur } from '../../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';

/**
 * A line of text whose letters roll up one by one when it changes. The stagger runs in the
 * direction of travel: `direction` 1 starts at the first letter, -1 at the last. Decorative
 * (`aria-hidden`); put the accessible text on the control that drives it.
 *
 *   <ruby-letter-roll [text]="name()" [direction]="dir()" />
 */
@Component({
  selector: 'ruby-letter-roll',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  styles: `
    :host {
      display: inline-grid;
      justify-items: center;
      overflow: clip;
      overflow-clip-margin: 0.1em;
      white-space: pre;
    }
    :host ::ng-deep .ruby-roll-line {
      grid-area: 1 / 1;
    }
    :host ::ng-deep .ruby-roll-ch {
      display: inline-block;
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class RubyLetterRoll {
  readonly text = input.required<string>();
  readonly direction = input(1);

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private line: HTMLElement | null = null;

  constructor() {
    afterRenderEffect({
      write: () => {
        const text = this.text();
        const dir = this.direction() < 0 ? -1 : 1;
        untracked(() => this.render(text, dir));
      },
    });
  }

  private render(text: string, dir: number): void {
    const old = this.line;
    if (old?.dataset['text'] === text) {
      return;
    }
    const line = this.host.ownerDocument.createElement('span');
    line.className = 'ruby-roll-line';
    line.dataset['text'] = text;
    // Each letter is a box of its own, so the page's direction would lay a Latin name out backwards.
    line.dir = 'auto';
    // A space alone in an inline-block collapses to nothing wherever white-space isn't preserved
    // (a copied or restyled preview), so words would run together: draw it as a no-break space.
    line.append(
      ...[...text].map((c) =>
        Object.assign(this.host.ownerDocument.createElement('span'), {
          className: 'ruby-roll-ch',
          textContent: c === ' ' ? ' ' : c,
        }),
      ),
    );
    // Lines already leaving are dropped, so fast moves never stack more than two lines.
    this.host.querySelectorAll('.ruby-roll-line[data-leaving]').forEach((el) => el.remove());
    this.host.append(line);
    this.line = line;
    if (!old || this.motion.instant()) {
      old?.remove();
      return;
    }

    old.dataset['leaving'] = '';
    // The leaving line keeps its size if the new text changes the host's (a name fitted to width).
    old.style.fontSize = getComputedStyle(old).fontSize;
    // Long names close the gaps up, so the last letter never trails the pointer across the row.
    const stagger = this.motion.ms(
      staggerStep(24, Math.max(old.children.length, line.children.length)),
    );
    const order = (i: number, n: number) => (dir > 0 ? i : n - 1 - i);
    // Leaving letters fade as they go, so the two lines read apart where they cross.
    const play = (
      chars: HTMLElement[],
      from: (ch: HTMLElement) => string,
      to: string,
      duration: number,
      easing: string,
      opacity: [from: (ch: HTMLElement) => string, to: number],
    ) =>
      chars.map((ch, i) =>
        ch.animate(
          [
            { transform: from(ch), opacity: opacity[0](ch) },
            { transform: to, opacity: opacity[1] },
          ],
          {
            duration,
            easing,
            delay: order(i, chars.length) * stagger,
            fill: 'both',
          },
        ),
      );
    const outgoing = Array.from(old.querySelectorAll<HTMLElement>(':scope > *'));
    const incoming = Array.from(line.querySelectorAll<HTMLElement>(':scope > *'));
    // A leaving letter starts from where its own animation left it, so interrupted rolls never jump.
    outgoing.forEach((ch) => {
      const { opacity } = getComputedStyle(ch);
      const { y } = drawnTranslate(ch);
      ch.style.setProperty('opacity', opacity);
      cancelAnimations(ch);
      ch.style.setProperty('transform', `translateY(${y}px)`);
    });
    const leaving = play(
      outgoing,
      (ch) => ch.style.transform,
      'translateY(-110%)',
      this.motion.ms(RUBY_DURATION.move),
      RUBY_EASE.io,
      [(ch) => ch.style.opacity, 0],
    );
    play(
      incoming,
      () => 'translateY(110%)',
      'none',
      this.motion.ms(RUBY_DURATION.enter),
      RUBY_EASE.out,
      [() => '0.4', 1],
    );
    motionBlur(this.host, this.motion.ms(RUBY_DURATION.enter), 1, 'y');
    Promise.all(leaving.map((a) => a.finished)).then(
      () => old.remove(),
      () => old.remove(),
    );
  }
}
