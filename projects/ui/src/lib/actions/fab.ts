import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  ViewEncapsulation,
  effect,
  inject,
  input,
  model,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { RuShape } from '../foundations/shape';
import { RuIcon, RuIconData } from '../icons';

/** Scroll distance before the button reacts, so small jitters don't toggle it. */
const SCROLL_SLOP = 6;

/**
 * A floating primary button on layer +1, fixed to the bottom right by default (position it with
 * CSS). On scroll down its label folds away and it becomes a round icon button; scrolling up
 * unfolds it. Bind `[(tucked)]` to read or drive the folded state. Give it an `aria-label` when
 * it has no text.
 *
 *   <button ruFab [icon]="ruPencil" [scrollTarget]="feed">Compose</button>
 *   <button ruFab [icon]="ruPencil" aria-label="Compose"></button>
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
    '[attr.data-tucked]': 'tucked() ? "" : null',
  },
  template: `
    <span class="ru-btn-body">
      <ru-icon [icon]="icon()" />
      <span class="ru-fab-slot"><span class="ru-fab-label ru-btn-label"><ng-content /></span></span>
    </span>
  `,
  styleUrls: ['./button.scss', './fab.scss'],
})
export class RuFab {
  readonly icon = input.required<RuIconData>();
  /** The element that scrolls; the window when null. */
  readonly scrollTarget = input<HTMLElement | null>(null);
  /** Folded into a circle; updated automatically as `scrollTarget` scrolls. */
  readonly tucked = model(false);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    effect((onCleanup) => {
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
      onCleanup(() => source.removeEventListener('scroll', onScroll));
    });
  }
}
