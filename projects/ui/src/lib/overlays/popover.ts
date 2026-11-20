import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation } from '@angular/core';
import { NgpPopover, NgpPopoverTrigger, providePopoverConfig } from 'ng-primitives/popover';
import { RuLayer, RuShape } from '../foundations/shape';
import { floatConfig, floatMotion } from './float';

/**
 * Opens a popover from this element.
 *
 *   <button [ruPopoverTrigger]="panel" ruPopoverTriggerPlacement="bottom">Share</button>
 *   <ng-template #panel><ru-popover>…</ru-popover></ng-template>
 *
 * Positioning, focus, Escape and outside clicks come from ng-primitives (floating-ui).
 */
@Directive({
  selector: '[ruPopoverTrigger]',
  exportAs: 'ruPopoverTrigger',
  providers: [floatConfig(providePopoverConfig, { offset: 8 })],
  hostDirectives: [
    {
      directive: NgpPopoverTrigger,
      inputs: [
        'ngpPopoverTrigger: ruPopoverTrigger',
        'ngpPopoverTriggerPlacement: ruPopoverTriggerPlacement',
        'ngpPopoverTriggerOffset: ruPopoverTriggerOffset',
        'ngpPopoverTriggerDisabled: ruPopoverTriggerDisabled',
        'ngpPopoverTriggerShowDelay: ruPopoverTriggerShowDelay',
        'ngpPopoverTriggerHideDelay: ruPopoverTriggerHideDelay',
        'ngpPopoverTriggerContext: ruPopoverTriggerContext',
      ],
      outputs: ['ngpPopoverTriggerOpenChange: ruPopoverTriggerOpenChange'],
    },
  ],
})
export class RuPopoverTrigger {}

/**
 * A floating panel on layer +2. Once floating-ui has placed it, it springs in from a slight scale
 * with its transform origin on the trigger, so it grows out of what opened it.
 */
@Component({
  selector: 'ru-popover',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpPopover],
  host: { class: 'ru-popover ru-float' },
  template: `<div class="ru-float-surface" ruShape ruLayer="2"><ng-content /></div>`,
  styleUrl: './popover.scss',
})
export class RuPopover {
  constructor() {
    floatMotion();
  }
}
