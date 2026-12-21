import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  signal,
  TemplateRef,
} from '@angular/core';
import { injectToastContextSignal, NgpToast, NgpToastManager } from 'ng-primitives/toast';

import { RubyToastCard } from './toast-card';
import type { RubyToastData } from './toaster';
import { relatedNode } from '../../foundations/targets';

export interface RubyToastContext {
  data: RubyToastData;
  dismissed: () => void;
  /** Receives a check for whether the toast has started to leave, after which it takes no updates. */
  connect?: (leaving: () => boolean) => void;
}

/** What a `content` template gets: the toast's data and a way to close it. */
export interface RubyToastContentContext {
  $implicit: RubyToastData;
  dismiss: () => void;
}

/**
 * Types a template for `RubyToastData.content`. Read it with `viewChild.required(RubyToastContent)`
 * and pass its `template`.
 *
 *   <ng-template rubyToastContent let-toast>Shared with <b>{{ toast.description }}</b></ng-template>
 */
@Directive({ selector: 'ng-template[rubyToastContent]' })
export class RubyToastContent {
  static ngTemplateContextGuard(
    _dir: RubyToastContent,
    _context: unknown,
  ): _context is RubyToastContentContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyToastContentContext>>(TemplateRef);
}

/**
 * One toast in the toaster's stack. `RubyToaster.show()` creates it; it is not used in templates.
 * ng-primitives runs the stack (order, offsets, timers, swipe); this adds the look and the motion:
 * enter from the edge with the spring, tuck behind when collapsed, leave toward the edge or along
 * the swipe.
 */
@Component({
  selector: 'ruby-toast',
  imports: [RubyToastCard, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [NgpToast],
  template: `
    @let c = context();
    @if (c.data.content; as content) {
      <ruby-toast-card
        [status]="c.data.status ?? 'neutral'"
        [heading]="c.data.title"
        [actionLabel]="c.data.action?.label"
        [closable]="c.data.closable ?? true"
        (action)="runAction()"
        (dismiss)="dismiss()"
        ><ng-container
          [ngTemplateOutlet]="content"
          [ngTemplateOutletContext]="contentContext()"
      /></ruby-toast-card>
    } @else {
      <ruby-toast-card
        [status]="c.data.status ?? 'neutral'"
        [heading]="c.data.title"
        [actionLabel]="c.data.action?.label"
        [description]="c.data.description"
        [closable]="c.data.closable ?? true"
        (action)="runAction()"
        (dismiss)="dismiss()"
      />
    }
  `,
  styleUrl: './toast.scss',
})
export class RubyToast {
  protected readonly toast = inject(NgpToast);
  protected readonly context = injectToastContextSignal<RubyToastContext>();
  private readonly manager = inject(NgpToastManager);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly contentContext = computed<RubyToastContentContext>(() => ({
    $implicit: this.context().data,
    dismiss: () => this.dismiss(),
  }));
  /** Whether the stack is spread out, read from NgpToast's public `data-expanded` attribute. */
  protected readonly expanded = signal(false);
  private leaving = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.context().dismissed());
    // ng-primitives marks the host `data-exit` as soon as any exit starts: timer, swipe or dismiss.
    this.context().connect?.(() => this.leaving || this.host.hasAttribute('data-exit'));
    if (!this.host.ownerDocument.defaultView?.MutationObserver) {
      return;
    }
    const spread = new MutationObserver(() =>
      this.expanded.set(this.host.getAttribute('data-expanded') === 'true'),
    );
    spread.observe(this.host, { attributes: true, attributeFilter: ['data-expanded'] });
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
      this.host.removeEventListener('focusin', onFocusIn);
      this.host.removeEventListener('focusout', onFocusOut);
    });
  }

  protected runAction(): void {
    const action = this.context().data.action;
    this.dismiss();
    action?.run();
  }

  protected dismiss(): void {
    this.leaving = true;
    this.manager.dismiss(this.toast).catch((error: unknown) => reportError(error));
  }
}
