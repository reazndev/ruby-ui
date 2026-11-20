import { Directive, effect } from '@angular/core';
import { injectMenuTriggerState } from 'ng-primitives/menu';
import { injectTooltipTriggerState } from 'ng-primitives/tooltip';
import { previewStage } from './preview';

/**
 * Put on a menu or tooltip trigger inside a preview: its overlay opens inside the card's stage
 * (clipped by it and inert with it) instead of on the page body, and the preview can open and
 * close it with `show()` and `hide()`.
 */
@Directive({ selector: '[scInStage]', exportAs: 'scInStage' })
export class InStage {
  private readonly menu = injectMenuTriggerState({ optional: true });
  private readonly tooltip = injectTooltipTriggerState({ optional: true });

  constructor() {
    const stage = previewStage();
    effect(() => {
      const el = stage();
      if (!el) return;
      this.menu?.()?.setContainer(el);
      this.tooltip?.()?.setContainer(el);
    });
  }

  show(): void {
    this.menu?.()?.show();
    this.tooltip?.()?.show();
  }

  hide(): void {
    this.menu?.()?.hide();
    this.tooltip?.()?.hide();
  }
}
