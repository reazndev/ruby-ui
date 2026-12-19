import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { injectToastContextSignal, NgpToast, NgpToastManager } from 'ng-primitives/toast';

import { RubyToastCard } from './toast-card';
import type { RubyToastData } from './toaster';
import { motionBlur } from '../../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { relatedNode } from '../../foundations/targets';

export interface RubyToastContext {
  data: RubyToastData;
  dismissed: () => void;
}

/**
 * One toast in the toaster's stack. `RubyToaster.show()` creates it; it is not used in templates.
 * ng-primitives runs the stack (order, offsets, timers, swipe); this adds the look and the motion:
 * enter from the edge with the spring, tuck behind when collapsed, leave toward the edge or along
 * the swipe, with a short motion blur on the way.
 */
@Component({
  selector: 'ruby-toast',
  imports: [RubyToastCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [NgpToast],
  template: `
    @let c = context();
    <ruby-toast-card
      [status]="c.data.status ?? 'neutral'"
      [heading]="c.data.title"
      [actionLabel]="c.data.action?.label"
      [description]="c.data.description"
      [closable]="c.data.closable ?? true"
      (action)="runAction()"
      (dismiss)="dismiss()"
    />
  `,
  styleUrl: './toast.scss',
})
export class RubyToast {
  protected readonly toast = inject(NgpToast);
  protected readonly context = injectToastContextSignal<RubyToastContext>();
  private readonly manager = inject(NgpToastManager);
  private readonly motion = inject(RubyMotion);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** Whether the stack is spread out, read from NgpToast's public `data-expanded` attribute. */
  protected readonly expanded = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.context().dismissed());
    if (!this.host.ownerDocument.defaultView?.MutationObserver) {
      return;
    }
    afterNextRender(() => motionBlur(this.host, this.motion.ms(RUBY_DURATION.enter), 1.6, 'y'));
    const spread = new MutationObserver(() =>
      this.expanded.set(this.host.getAttribute('data-expanded') === 'true'),
    );
    spread.observe(this.host, { attributes: true, attributeFilter: ['data-expanded'] });
    // Blur along the way out: sideways after a sideways swipe, otherwise toward the edge.
    const exits = new MutationObserver(() => {
      if (!this.host.hasAttribute('data-exit')) {
        return;
      }
      exits.disconnect();
      const dir = this.host.getAttribute('data-swipe-direction');
      motionBlur(
        this.host,
        this.motion.ms(RUBY_DURATION.move),
        1.6,
        dir === 'left' || dir === 'right' ? 'x' : 'y',
      );
    });
    exits.observe(this.host, { attributes: true, attributeFilter: ['data-exit'] });
    // Keyboard focus inside a toast spreads the stack like hover does, which shows every toast's
    // text and pauses the timers (WCAG 2.2.1). ng-primitives only listens to the pointer, so we
    // send its container the same events.
    const container = () => this.host.closest('[data-ngp-toast-container]');
    const onFocusIn = () => {
      if (!this.expanded()) {
        container()?.dispatchEvent(new MouseEvent('mouseenter'));
      }
    };
    const onFocusOut = (event: FocusEvent) => {
      const stack = container();
      if (stack && !stack.contains(relatedNode(event.relatedTarget)) && !stack.matches(':hover')) {
        stack.dispatchEvent(new MouseEvent('mouseleave'));
      }
    };
    this.host.addEventListener('focusin', onFocusIn);
    this.host.addEventListener('focusout', onFocusOut);
    inject(DestroyRef).onDestroy(() => {
      spread.disconnect();
      exits.disconnect();
      this.host.removeEventListener('focusin', onFocusIn);
      this.host.removeEventListener('focusout', onFocusOut);
    });
  }

  protected runAction(): void {
    this.context().data.action?.run();
    this.dismiss();
  }

  protected dismiss(): void {
    this.manager.dismiss(this.toast).catch((error: unknown) => reportError(error));
  }
}
