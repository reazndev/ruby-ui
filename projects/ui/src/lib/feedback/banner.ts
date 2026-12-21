import { InteractivityChecker } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';

import { RubyIconButton } from '../actions';
import { RubyNotice, RubyNoticeBody } from './notice';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import { layoutSize } from '../foundations/shape/box';
import { rubyX } from '../icons';
import { injectRubyLabels } from '../services/labels';

/**
 * When a banner sits in a flex column or grid with a row gap, hiding it also drops one gap.
 * Folding that gap into the collapsed margin keeps the content below from jumping on the last frame.
 */
function collapseGap(host: HTMLElement): { top: number; bottom: number } {
  const parent = host.parentElement;
  if (!parent) {
    return { top: 0, bottom: 0 };
  }
  const pcs = getComputedStyle(parent);
  const column =
    (pcs.display.includes('flex') && pcs.flexDirection.startsWith('column')) ||
    pcs.display.includes('grid');
  if (!column) {
    return { top: 0, bottom: 0 };
  }
  const gap = nonZeroOr(parseFloat(pcs.rowGap), 0);
  if (gap === 0) {
    return { top: 0, bottom: 0 };
  }
  const visible = (el: Element | null) =>
    el instanceof HTMLElement && el.hidden === false && getComputedStyle(el).display !== 'none';
  for (let s = host.nextElementSibling; s; s = s.nextElementSibling) {
    if (visible(s)) {
      return { top: 0, bottom: -gap };
    }
  }
  for (let s = host.previousElementSibling; s; s = s.previousElementSibling) {
    if (visible(s)) {
      return { top: -gap, bottom: 0 };
    }
  }
  return { top: 0, bottom: 0 };
}

/**
 * A message across the top of a page or panel: a −1 card with the status in a small disc.
 * Dismissing collapses its height, so the content below moves up instead of jumping. `open` is two-way; setting it back to true opens it again.
 *
 *   <ruby-banner status="warning" dismissible>
 *     Billing fails in 3 days.
 *     <button rubyButton size="sm" rubyBannerAction>Update card</button>
 *   </ruby-banner>
 */
@Component({
  selector: 'ruby-banner',
  imports: [RubyNoticeBody, RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-notice-body
      [icon]="shownIcon()"
      variant="banner"
    >
      <ng-content />
      <ng-container ngProjectAs="[rubyNoticeAction]"
        ><ng-content select="[rubyBannerAction]"
      /></ng-container>
      <ng-container ngProjectAs="[rubyNoticeClose]">
        @if (dismissible()) {
          <button
            rubyIconButton
            round
            size="sm"
            class="close"
            [icon]="closeIcon"
            [aria-label]="labels.dismiss"
            (click)="dismiss()"
          ></button>
        }
      </ng-container>
    </ruby-notice-body>
  `,
  styleUrl: './banner.scss',
  host: {
    '[attr.role]': 'status() === "danger" ? "alert" : "status"',
  },
})
export class RubyBanner extends RubyNotice {
  protected readonly labels = injectRubyLabels();
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly open = model(true);

  protected readonly closeIcon = rubyX;

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private readonly checker = inject(InteractivityChecker);
  private anim?: Animation;
  private shown: boolean | undefined;

  constructor() {
    super();
    effect(() => {
      const open = this.open();
      untracked(() => this.toggle(open));
    });
    inject(DestroyRef).onDestroy(() => this.anim?.cancel());
  }

  /** Closes the banner; focus inside it moves on to what follows, never down to the page body. */
  protected dismiss(): void {
    const doc = this.host.ownerDocument;
    if (this.host.contains(doc.activeElement)) {
      this.neighbour()?.focus({ preventScroll: true });
    }
    this.open.set(false);
  }

  /** The first tabbable element after the banner, or the last one before it. */
  private neighbour(): HTMLElement | null {
    const tabbable = [
      ...this.host.ownerDocument.body.querySelectorAll<HTMLElement>(
        'a[href], button, input, select, textarea, [tabindex]',
      ),
    ].filter((el) => !this.host.contains(el) && this.checker.isTabbable(el));
    const after = (el: HTMLElement) =>
      (this.host.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    return tabbable.find(after) ?? tabbable.filter((el) => !after(el)).at(-1) ?? null;
  }

  /** Collapses or expands the height (and any flex/grid row gap) with the content fading along. */
  private toggle(open: boolean): void {
    if (this.shown === undefined) {
      this.shown = open;
      this.host.hidden = !open;
      return;
    }
    if (open === this.shown) {
      return;
    }
    this.shown = open;
    // Mid-way through a previous toggle: start from where it is now.
    const frame = (cs: CSSStyleDeclaration, height: string, opacity: string) => ({
      height,
      marginTop: cs.marginTop,
      marginBottom: cs.marginBottom,
      opacity,
    });
    const live = getComputedStyle(this.host);
    const start = this.anim ? frame(live, live.height, live.opacity) : null;
    this.anim?.cancel();
    this.host.hidden = false;
    const base = getComputedStyle(this.host);
    const full = frame(base, `${layoutSize(this.host)[1]}px`, '1');
    const gap = collapseGap(this.host);
    const gone = {
      height: '0px',
      marginTop: `${gap.top}px`,
      marginBottom: `${gap.bottom}px`,
      opacity: '0',
    };
    const duration = this.motion.ms(RUBY_DURATION.move);
    const settle = () => {
      this.host.hidden = !open;
      this.host.style.overflowX = '';
      this.host.style.overflowY = '';
      this.anim = undefined;
    };
    if (duration === 0) {
      settle();
      return;
    }
    this.host.style.overflowX = 'visible';
    this.host.style.overflowY = 'clip';
    this.anim = this.host.animate(open ? [start ?? gone, full] : [start ?? full, gone], {
      duration,
      easing: RUBY_EASE.out,
    });
    this.anim.onfinish = settle;
  }
}
