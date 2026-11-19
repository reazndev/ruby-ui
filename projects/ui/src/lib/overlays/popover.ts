import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  input,
  viewChild,
} from '@angular/core';
import {
  NgpPopover,
  NgpPopoverArrow,
  NgpPopoverTrigger,
  providePopoverConfig,
} from 'ng-primitives/popover';
import { injectOverlay } from 'ng-primitives/portal';
import { RuLayer, RuShape } from '../foundations/shape';
import { arrowShape } from './arrow';
import { floatMotion } from './float';

/**
 * Opens a popover from this element.
 *
 *   <button [ruPopoverTrigger]="panel" ruPopoverTriggerPlacement="bottom">Share</button>
 *   <ng-template #panel><ru-popover arrow>…</ru-popover></ng-template>
 *
 * Positioning, focus, Escape and outside clicks come from ng-primitives (floating-ui).
 */
@Directive({
  selector: '[ruPopoverTrigger]',
  exportAs: 'ruPopoverTrigger',
  providers: [providePopoverConfig({ offset: 8 })],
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
 * A floating panel on layer +2. It springs in from its trigger and, with `arrow`, grows a convex
 * bump that points at the trigger (drawn by the shape engine, `arrowShape`).
 */
@Component({
  selector: 'ru-popover',
  imports: [RuShape, RuLayer, NgpPopoverArrow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpPopover],
  host: {
    class: 'ru-popover ru-float',
    '[class.ru-float-arrowed]': 'arrow()',
  },
  template: `
    <div class="ru-float-surface" [ruShape]="arrow() ? arrowShape : ''" [ruShapeTarget]="marker()?.nativeElement" ruLayer="2">
      @if (arrow()) {
        <span #marker class="ru-float-arrow" ngpPopoverArrow></span>
      }
      <ng-content />
    </div>
  `,
  styleUrl: './popover.scss',
})
export class RuPopover {
  /** Draws a bump that points at the trigger. */
  readonly arrow = input(false, { transform: booleanAttribute });

  protected readonly arrowShape = arrowShape;
  protected readonly marker = viewChild<ElementRef<HTMLElement>>('marker');
  private readonly surface = viewChild.required(RuShape);

  constructor() {
    floatMotion();
    redrawOnArrowMove(() => this.surface());
  }
}

/**
 * The shape only redraws on resize, so follow floating-ui's arrow and placement by hand. The
 * marker's inset is written after this effect runs, so draw on the next frame.
 */
export function redrawOnArrowMove(shape: () => RuShape): void {
  const overlay = injectOverlay();
  afterRenderEffect((onCleanup) => {
    overlay.arrowPosition();
    overlay.finalPlacement();
    const frame = requestAnimationFrame(() => shape().redraw());
    onCleanup(() => cancelAnimationFrame(frame));
  });
}
