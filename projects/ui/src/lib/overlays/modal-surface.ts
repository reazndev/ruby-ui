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

import { closeSurface, growFloat, openTiming } from './float-grow';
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
        if (panel.hasAttribute('data-exit')) {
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
