import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { RuShape } from '../foundations/shape';
import { RuIcon, RuIconData } from '../icons';

/** Scroll distance before the button reacts, so small jitters don't toggle it. */
const SCROLL_SLOP = 6;

/**
 * A floating primary button on layer +2, fixed to the bottom right by default (position it with
 * CSS). On scroll down it hides (`hide`) or folds to its icon (`shrink`); scrolling up brings it
 * back. Give it an `aria-label` when it has no text.
 *
 *   <button ruFab [icon]="ruPencil" aria-label="Compose"></button>
 *   <button ruFab [icon]="ruPencil" onScroll="shrink" [scrollTarget]="feed">Compose</button>
 */
@Component({
  selector: 'button[ruFab]',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RuShape],
  host: {
    class: 'ru-btn ru-interactive ru-fab',
    type: 'button',
    'data-layer': '1',
    'data-paint': 'primary',
    'data-variant': 'primary',
    '[attr.data-on-scroll]': 'onScroll()',
    '[attr.data-tucked]': 'tucked() ? "" : null',
    '[attr.tabindex]': 'tucked() && onScroll() === "hide" ? -1 : null',
  },
  template: `
    <span class="ru-btn-body">
      <ru-icon [icon]="icon()" />
      <span class="ru-fab-label"><ng-content /></span>
    </span>
  `,
  styleUrls: ['./button.scss', './fab.scss'],
})
export class RuFab {
  readonly icon = input.required<RuIconData>();
  readonly onScroll = input<'hide' | 'shrink'>('hide');
  /** The element that scrolls; the window when null. */
  readonly scrollTarget = input<HTMLElement | null>(null);

  protected readonly tucked = signal(false);

  constructor() {
    let stop: (() => void) | undefined;
    afterNextRender(() => {
      const el = this.scrollTarget();
      const source: HTMLElement | Window = el ?? window;
      const read = () => (el ? el.scrollTop : window.scrollY);
      let last = read();
      const onScroll = () => {
        const y = read();
        if (Math.abs(y - last) < SCROLL_SLOP) return;
        this.tucked.set(y > last && y > 0);
        last = y;
      };
      source.addEventListener('scroll', onScroll, { passive: true });
      stop = () => source.removeEventListener('scroll', onScroll);
    });
    inject(DestroyRef).onDestroy(() => stop?.());
  }
}
