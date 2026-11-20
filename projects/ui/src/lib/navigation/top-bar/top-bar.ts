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
import { RuShape } from '../../foundations/shape/shape';

/**
 * - `glass`: a full-width frosted bar; an edge and shadow appear once content scrolls under it.
 * - `float`: a +2 pill that floats inset from the edges.
 * - `title`: a large title under the bar that folds into the bar as you scroll (iOS).
 * - `inset`: the glass bar for the top of a panel. It reaches the panel's edges through its
 *   padding (`--ru-panel-pad-x`, `--ru-panel-pad-y`, set by the sidebar's main panel) and follows
 *   the panel's top corners.
 */
export type RuTopBarVariant = 'glass' | 'float' | 'title' | 'inset';

/** How far (px) the content must scroll in one direction before the bar hides or shows. */
const SLACK = 6;

/**
 * A sticky header that hides while you scroll down and comes back as soon as you scroll up,
 * so content gets the full screen. Keyboard focus inside it always shows it.
 *
 *   <ru-top-bar variant="glass" [scrollTarget]="scroller">
 *     <span>Acme</span> <nav>…</nav>
 *   </ru-top-bar>
 */
@Component({
  selector: 'ru-top-bar',
  imports: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './top-bar.scss',
  template: `
    <div class="ru-top-bar-row" ruShape>
      @if (variant() === 'title' && title()) {
        <span class="ru-top-bar-small" aria-hidden="true">{{ title() }}</span>
      }
      <ng-content />
    </div>
    @if (variant() === 'title' && title()) {
      <div class="ru-top-bar-large"><h1>{{ title() }}</h1></div>
    }
  `,
  host: {
    class: 'ru-top-bar',
    '[attr.data-variant]': 'variant()',
    '[attr.data-hidden]': 'hidden() ? "" : null',
    '[attr.data-scrolled]': 'scrolled() ? "" : null',
    '(focusin)': 'hidden.set(false)',
  },
})
export class RuTopBar {
  readonly variant = input<RuTopBarVariant>('glass');
  /** The element that scrolls; the window when empty. */
  readonly scrollTarget = input<HTMLElement | null>(null);
  readonly hideOnScroll = input(true, { transform: booleanAttribute });
  /** Large title for the `title` variant. */
  readonly title = input<string>();

  protected readonly hidden = signal(false);
  protected readonly scrolled = signal(false);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    effect((onCleanup) => {
      const el = this.scrollTarget();
      const win = this.host.ownerDocument.defaultView;
      const target: HTMLElement | Window | null = el ?? win;
      if (!target) return;
      const top = () => (el ? el.scrollTop : (win?.scrollY ?? 0));
      let anchor = top();
      const onScroll = () => {
        const y = top();
        this.scrolled.set(y > 2);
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
