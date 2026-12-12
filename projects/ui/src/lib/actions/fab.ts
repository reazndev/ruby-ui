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
import { RubyShape } from '../foundations/shape';
import { RubyIcon, RubyIconData } from '../icons';

/** Scroll distance before the button reacts, so small jitters don't toggle it. */
const SCROLL_SLOP = 6;

/**
 * A floating primary button on layer +1, fixed to the bottom right by default (position it with
 * CSS). On scroll down its label folds away and it becomes a round icon button; scrolling up
 * unfolds it. Bind `[(tucked)]` to read or drive the folded state. Give it an `aria-label` when
 * it has no text.
 *
 *   <button rubyFab [icon]="rubyPencil" [scrollTarget]="feed">Compose</button>
 *   <button rubyFab [icon]="rubyPencil" aria-label="Compose"></button>
 */
@Component({
  selector: 'button[rubyFab]',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RubyShape],
  host: {
    class: 'ruby-btn ruby-interactive ruby-fab',
    type: 'button',
    'data-layer': '1',
    'data-paint': 'primary',
    'data-variant': 'primary',
    '[attr.data-tucked]': 'tucked() ? "" : null',
  },
  template: `
    <span class="ruby-btn-body">
      <ruby-icon [icon]="icon()" />
      <span class="ruby-fab-slot"><span class="ruby-fab-label ruby-btn-label"><ng-content /></span></span>
    </span>
  `,
  styleUrls: ['./button.scss', './fab.scss'],
})
export class RubyFab {
  readonly icon = input.required<RubyIconData>();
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
