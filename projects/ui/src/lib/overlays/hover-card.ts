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
import { arrowShape, redrawOnArrowMove } from './arrow';
import { floatConfig, floatMotion } from './float';

/**
 * Shows a preview card while the pointer rests on (or keyboard focus is on) a link or avatar.
 *
 *   <a href="…" [ruHoverCardTrigger]="card">@reazn</a>
 *   <ng-template #card><ru-hover-card>…</ru-hover-card></ng-template>
 */
@Directive({
  selector: '[ruHoverCardTrigger]',
  providers: [floatConfig(providePreviewCardConfig, { offset: 8, showDelay: 500, hideDelay: 200 })],
  hostDirectives: [
    {
      directive: NgpPreviewCardTrigger,
      inputs: ['ngpPreviewCardTrigger: ruHoverCardTrigger', 'ngpPreviewCardTriggerPlacement: ruHoverCardTriggerPlacement'],
    },
  ],
})
export class RuHoverCardTrigger {}

/**
 * The preview card: a +1 surface that grows from the link. By default a bump on its edge points at
 * the link; `[arrow]="false"` drops it for a plain card, such as a link preview with a thumbnail.
 */
@Component({
  selector: 'ru-hover-card',
  imports: [RuShape, RuLayer, NgpPreviewCardArrow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpPreviewCard],
  host: { class: 'ru-hover-card ru-float', '[class.ru-float-arrowed]': 'arrow()' },
  template: `
    <div class="ru-float-surface" [ruShape]="arrow() ? arrowShape : ''" [ruShapeTarget]="marker()?.nativeElement" ruLayer="1">
      @if (arrow()) {
        <span #marker class="ru-float-arrow" ngpPreviewCardArrow></span>
      }
      <ng-content />
    </div>
  `,
  styleUrl: './hover-card.scss',
})
export class RuHoverCard {
  readonly arrow = input(true, { transform: booleanAttribute });

  protected readonly arrowShape = arrowShape;
  protected readonly marker = viewChild<ElementRef<HTMLElement>>('marker');
  private readonly surface = viewChild.required(RuShape);

  constructor() {
    floatMotion();
    redrawOnArrowMove(() => this.surface());
  }
}
