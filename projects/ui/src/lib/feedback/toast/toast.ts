import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { NgpToast, NgpToastManager, injectToastContextSignal } from 'ng-primitives/toast';
import { motionBlur } from '../../foundations/motion/effects';
import { RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import type { RuToastData } from './toaster';
import { RuToastCard, RuToastVariant } from './toast-card';

export interface RuToastContext {
  data: RuToastData;
  variant: RuToastVariant;
  duration: number;
  persistent: boolean;
}

/**
 * One toast in the toaster's stack. `RuToaster.show()` creates it; it is not used in templates.
 * ng-primitives runs the stack (order, offsets, timers, swipe); this adds the look and the motion:
 * enter from the edge with the spring, tuck behind when collapsed, leave toward the edge or along
 * the swipe, with a short motion blur on the way.
 */
@Component({
  selector: 'ru-toast',
  imports: [RuToastCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [NgpToast],
  template: `
    @let c = context();
    <ru-toast-card
      [variant]="c.variant"
      [status]="c.data.status ?? 'neutral'"
      [heading]="c.data.title"
      [body]="c.data.body"
      [icon]="c.data.icon"
      [actionLabel]="c.data.action?.label"
      [closable]="true"
      [open]="expanded()"
      [timer]="c.persistent ? null : c.duration"
      [timerKey]="toast.restarts()"
      (action)="runAction()"
      (dismiss)="dismiss()"
    />
  `,
  styleUrl: './toast.scss',
  host: { '[attr.data-variant]': 'context().variant' },
})
export class RuToast {
  protected readonly toast = inject(NgpToast);
  protected readonly context = injectToastContextSignal<RuToastContext>();
  private readonly manager = inject(NgpToastManager);
  private readonly motion = inject(RuMotion);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  /** Whether the stack is spread out, read from NgpToast's public `data-expanded` attribute. */
  protected readonly expanded = signal(false);

  constructor() {
    afterNextRender(() => motionBlur(this.host, this.motion.ms(RU_DURATION.enter), 1.6, 'y'));
    const spread = new MutationObserver(() => this.expanded.set(this.host.getAttribute('data-expanded') === 'true'));
    spread.observe(this.host, { attributes: true, attributeFilter: ['data-expanded'] });
    // Blur along the way out: sideways after a sideways swipe, otherwise toward the edge.
    const exits = new MutationObserver(() => {
      if (!this.host.hasAttribute('data-exit')) return;
      exits.disconnect();
      const dir = this.host.getAttribute('data-swipe-direction');
      motionBlur(this.host, this.motion.ms(RU_DURATION.move), 1.6, dir === 'left' || dir === 'right' ? 'x' : 'y');
    });
    exits.observe(this.host, { attributes: true, attributeFilter: ['data-exit'] });
    inject(DestroyRef).onDestroy(() => {
      spread.disconnect();
      exits.disconnect();
    });
  }

  protected runAction(): void {
    this.context().data.action?.run();
    this.dismiss();
  }

  protected dismiss(): void {
    this.manager.dismiss(this.toast);
  }
}
