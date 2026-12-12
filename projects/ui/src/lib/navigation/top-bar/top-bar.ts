import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { RubyShape } from '../../foundations/shape/shape';

/** How far (px) the content must scroll in one direction before the bar hides or shows. */
const SLACK = 6;

/**
 * A sticky +1 pill that floats inset from the edges. It hides while you scroll down and comes
 * back as soon as you scroll up, so content gets the full screen. Keyboard focus inside it always shows it.
 *
 *   <ruby-top-bar [scrollTarget]="scroller">
 *     <span>Ruby Labs</span> <nav>…</nav>
 *   </ruby-top-bar>
 */
@Component({
  selector: 'ruby-top-bar',
  imports: [RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './top-bar.scss',
  template: `<div class="ruby-top-bar-row" rubyShape><ng-content /></div>`,
  host: {
    class: 'ruby-top-bar',
    '[attr.data-hidden]': 'hidden() ? "" : null',
    '(focusin)': 'hidden.set(false)',
  },
})
export class RubyTopBar {
  /** The element that scrolls; the window when empty. */
  readonly scrollTarget = input<HTMLElement | null>(null);
  readonly hideOnScroll = input(true, { transform: booleanAttribute });

  protected readonly hidden = signal(false);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    effect((onCleanup) => {
      if (!this.hideOnScroll()) this.hidden.set(false);
      const el = this.scrollTarget();
      const win = this.host.ownerDocument.defaultView;
      const target: HTMLElement | Window | null = el ?? win;
      if (!target) return;
      const top = () => (el ? el.scrollTop : (win?.scrollY ?? 0));
      let anchor = top();
      const onScroll = () => {
        const y = top();
        if (!this.hideOnScroll() || y <= this.host.offsetHeight) {
          this.hidden.set(false);
          anchor = y;
          return;
        }
        if (y - anchor > SLACK) this.hidden.set(!this.host.contains(this.host.ownerDocument.activeElement));
        if (anchor - y > SLACK) this.hidden.set(false);
        if (Math.abs(y - anchor) > SLACK) anchor = y;
      };
      target.addEventListener('scroll', onScroll, { passive: true });
      onCleanup(() => target.removeEventListener('scroll', onScroll));
    });
  }
}
