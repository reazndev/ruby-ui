import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation } from '@angular/core';
import { NgpPopover, NgpPopoverTrigger, providePopoverConfig } from 'ng-primitives/popover';
import { RubyLayer, RubyShape } from '../foundations/shape';
import { EDGE_PADDING, floatConfig, floatMotion } from './float';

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
  providers: [floatConfig(providePopoverConfig, { offset: 8, shift: { padding: EDGE_PADDING, crossAxis: true } })],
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
      ],
      outputs: ['ngpPopoverTriggerOpenChange: rubyPopoverTriggerOpenChange'],
    },
  ],
})
export class RubyPopoverTrigger {}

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
    <div class="ruby-float-surface" rubyShape rubyLayer="1">
      <div class="ruby-popover-content"><ng-content /></div>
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
