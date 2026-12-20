import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { NgpPopover, NgpPopoverTrigger, providePopoverConfig } from 'ng-primitives/popover';

import { floatConfig, floatMotion, reopenOnClick } from './float';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';

/**
 * Opens a popover from this element.
 *
 *   <button [rubyPopoverTrigger]="panel" rubyPopoverTriggerPlacement="bottom">Share</button>
 *   <ng-template #panel><ruby-popover>…</ruby-popover></ng-template>
 *
 * Positioning, focus, Escape and outside clicks come from ng-primitives (floating-ui).
 */
@Directive({
  selector: '[rubyPopoverTrigger]',
  exportAs: 'rubyPopoverTrigger',
  providers: [floatConfig(providePopoverConfig, { offset: 8, shift: { crossAxis: true } })],
  hostDirectives: [
    {
      directive: NgpPopoverTrigger,
      inputs: [
        'ngpPopoverTrigger: rubyPopoverTrigger',
        'ngpPopoverTriggerPlacement: rubyPopoverTriggerPlacement',
        'ngpPopoverTriggerOffset: rubyPopoverTriggerOffset',
        'ngpPopoverTriggerDisabled: rubyPopoverTriggerDisabled',
        'ngpPopoverTriggerShowDelay: rubyPopoverTriggerShowDelay',
        'ngpPopoverTriggerHideDelay: rubyPopoverTriggerHideDelay',
        'ngpPopoverTriggerContext: rubyPopoverTriggerContext',
        'ngpPopoverTriggerAnchor: rubyPopoverTriggerAnchor',
        'ngpPopoverTriggerContainer: rubyPopoverTriggerContainer',
        'ngpPopoverTriggerFlip: rubyPopoverTriggerFlip',
        'ngpPopoverTriggerShift: rubyPopoverTriggerShift',
        'ngpPopoverTriggerCloseOnEscape: rubyPopoverTriggerCloseOnEscape',
        'ngpPopoverTriggerCloseOnOutsideClick: rubyPopoverTriggerCloseOnOutsideClick',
        'ngpPopoverTriggerModal: rubyPopoverTriggerModal',
        'ngpPopoverTriggerKeepMounted: rubyPopoverTriggerKeepMounted',
        'ngpPopoverTriggerScrollBehavior: rubyPopoverTriggerScrollBehavior',
        'ngpPopoverTriggerTrackPosition: rubyPopoverTriggerTrackPosition',
        'ngpPopoverTriggerCooldown: rubyPopoverTriggerCooldown',
      ],
      outputs: ['ngpPopoverTriggerOpenChange: rubyPopoverTriggerOpenChange'],
    },
  ],
})
export class RubyPopoverTrigger {
  private readonly trigger = inject(NgpPopoverTrigger);

  constructor() {
    reopenOnClick(() => {
      this.show().catch((error: unknown) => reportError(error));
    });
  }

  show(): Promise<void> {
    return this.trigger.show();
  }

  hide(): Promise<void> {
    return this.trigger.hide();
  }
}

/**
 * A floating panel on layer +1. Once floating-ui has placed it, it springs in from a slight scale
 * with its transform origin on the trigger, so it grows out of what opened it.
 */
@Component({
  selector: 'ruby-popover',
  imports: [RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpPopover],
  host: { class: 'ruby-popover ruby-float' },
  template: `
    <div
      class="ruby-float-surface"
      rubyShape
      rubyLayer="1"
    >
      <div
        class="ruby-float-clip"
        style="border-radius: inherit"
      >
        <div class="ruby-popover-content"><ng-content /></div>
      </div>
    </div>
  `,
  styleUrl: './popover.scss',
})
export class RubyPopover {
  constructor() {
    floatMotion();
  }
}

export const RubyPopoverImports = [RubyPopover, RubyPopoverTrigger] as const;
