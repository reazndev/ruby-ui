import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  input,
  viewChild,
} from '@angular/core';
import { NgpPreviewCard, NgpPreviewCardArrow, NgpPreviewCardTrigger, providePreviewCardConfig } from 'ng-primitives/preview-card';
import { RuLayer, RuShape } from '../foundations/shape';
import { arrowShape } from './arrow';
import { floatMotion } from './float';
import { redrawOnArrowMove } from './popover';

/**
 * Shows a preview card while the pointer rests on (or keyboard focus is on) a link or avatar.
 *
 *   <a href="…" [ruHoverCardTrigger]="card">@reazn</a>
 *   <ng-template #card><ru-hover-card arrow>…</ru-hover-card></ng-template>
 */
@Directive({
  selector: '[ruHoverCardTrigger]',
  providers: [providePreviewCardConfig({ offset: 8, showDelay: 500, hideDelay: 200 })],
  hostDirectives: [
    {
      directive: NgpPreviewCardTrigger,
      inputs: ['ngpPreviewCardTrigger: ruHoverCardTrigger', 'ngpPreviewCardTriggerPlacement: ruHoverCardTriggerPlacement'],
    },
  ],
})
export class RuHoverCardTrigger {}

/** The preview card: a +2 surface that grows from the link, with an optional bump arrow. */
@Component({
  selector: 'ru-hover-card',
  imports: [RuShape, RuLayer, NgpPreviewCardArrow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpPreviewCard],
  host: { class: 'ru-hover-card ru-float', '[class.ru-float-arrowed]': 'arrow()' },
  template: `
    <div class="ru-float-surface" [ruShape]="arrow() ? arrowShape : ''" [ruShapeTarget]="marker()?.nativeElement" ruLayer="2">
      @if (arrow()) {
        <span #marker class="ru-float-arrow" ngpPreviewCardArrow></span>
      }
      <ng-content />
    </div>
  `,
  styleUrl: './hover-card.scss',
})
export class RuHoverCard {
  readonly arrow = input(false, { transform: booleanAttribute });

  protected readonly arrowShape = arrowShape;
  protected readonly marker = viewChild<ElementRef<HTMLElement>>('marker');
  private readonly surface = viewChild.required(RuShape);

  constructor() {
    floatMotion({ from: 0.94 });
    redrawOnArrowMove(() => this.surface());
  }
}
