import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { injectDialogRef } from 'ng-primitives/dialog';
import { uniqueId } from 'ng-primitives/utils';

import { closeSurface, growFloat, openTiming } from './float-grow';
import { RubyHotkeys, RubyHotkeyScope } from './hotkeys';
import { cancelAnimations } from '../foundations/dom';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';

@Component({
  selector: 'ruby-modal-surface',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="ruby-float-clip">
      <div class="ruby-modal-content"><ng-content /></div>
    </div>
  `,
  styles: `
    ruby-modal-surface,
    ruby-modal-surface > .ruby-float-clip,
    .ruby-modal-content {
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      max-height: inherit;
      min-height: 0;
      border-radius: inherit;
    }

    ruby-modal-surface {
      position: relative;
      width: 100%;
    }

    .ruby-modal-content {
      flex: none;
      will-change: scale;
    }

    :is(.ruby-dialog, .ruby-cmd)[data-ruby-modal-grow],
    :is(.ruby-dialog, .ruby-cmd)[data-ruby-modal-grow]:is([data-enter], [data-exit]) {
      opacity: 1;
      transform: none;
      transition: none;
    }

    :is(.ruby-dialog, .ruby-cmd)[data-ruby-modal-grow][data-exit] {
      pointer-events: none;
      animation: ruby-modal-hide 0s var(--t-move) forwards;
    }

    @keyframes ruby-modal-hide {
      to {
        visibility: hidden;
      }
    }
  `,
})
export class RubyModalSurface {
  constructor() {
    const trigger = injectDialogRef().config.triggerElement;
    const surface = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(RubyMotion);
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const panel = surface.parentElement;
      if (!panel || trigger?.isConnected !== true || motion.instant()) {
        return;
      }
      panel.setAttribute('data-ruby-modal-grow', '');
      let growth = growFloat(trigger, panel, openTiming(motion.ms(RUBY_DURATION.enter)));
      const observer = new MutationObserver(() => {
        // A sheet swiped away drops the attribute and slides out instead.
        if (panel.hasAttribute('data-exit') && panel.hasAttribute('data-ruby-modal-grow')) {
          growth = closeSurface(growth, motion.ms(RUBY_DURATION.move), (timing) =>
            growFloat(trigger, panel, timing),
          );
        }
      });
      observer.observe(panel, { attributes: true, attributeFilter: ['data-exit'] });
      destroy.onDestroy(() => {
        observer.disconnect();
        cancelAnimations(growth);
      });
    });
  }
}

/**
 * Suspends page shortcuts while a modal panel is open, unless the panel has its own
 * `rubyHotkeyScope`. Call it in the panel's constructor.
 */
export function isolateModalHotkeys(name: string): void {
  if (!inject(RubyHotkeyScope, { self: true, optional: true })) {
    inject(DestroyRef).onDestroy(inject(RubyHotkeys).enter(uniqueId(name)));
  }
}

/** Runs `then` when the decision allows it: right away for a boolean, later for a promise. */
export function whenAllowed(decision: boolean | Promise<boolean>, then: () => void): void {
  if (typeof decision === 'boolean') {
    if (decision) {
      then();
    }
    return;
  }
  decision
    .then((allowed) => {
      if (allowed) {
        then();
      }
    })
    .catch((error: unknown) => reportError(error));
}
