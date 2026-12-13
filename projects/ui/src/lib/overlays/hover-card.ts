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
import { RubyLayer, RubyShape } from '../foundations/shape';
import { arrowShape, redrawOnArrowMove } from './arrow';
import { floatConfig, floatMotion } from './float';

/**
 * Shows a preview card while the pointer rests on (or keyboard focus is on) a link or avatar.
 *
 *   <a href="…" [rubyHoverCardTrigger]="card">@reazn</a>
 *   <ng-template #card><ruby-hover-card>…</ruby-hover-card></ng-template>
 */
@Directive({
  selector: '[rubyHoverCardTrigger]',
  providers: [floatConfig(providePreviewCardConfig, { offset: 8, showDelay: 500, hideDelay: 200 })],
  hostDirectives: [
    {
      directive: NgpPreviewCardTrigger,
      inputs: ['ngpPreviewCardTrigger: rubyHoverCardTrigger', 'ngpPreviewCardTriggerPlacement: rubyHoverCardTriggerPlacement'],
    },
  ],
})
export class RubyHoverCardTrigger {}

/**
 * The preview card: a +1 surface that grows from the link. By default a bump on its edge points at
 * the link; `[arrow]="false"` drops it for a plain card, such as a link preview with a thumbnail.
 */
@Component({
  selector: 'ruby-hover-card',
  imports: [RubyShape, RubyLayer, NgpPreviewCardArrow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpPreviewCard],
  host: { class: 'ruby-hover-card ruby-float', '[class.ruby-float-arrowed]': 'arrow()' },
  template: `
    <div
      class="ruby-float-surface"
      [rubyShape]="arrow() ? arrowShape : ''"
      [rubyShapeTarget]="marker()?.nativeElement"
      rubyLayer="1">
      @if (arrow()) {
        <span #marker class="ruby-float-arrow" ngpPreviewCardArrow></span>
      }
      <ng-content />
    </div>
  `,
  styleUrl: './hover-card.scss',
})
export class RubyHoverCard {
  readonly arrow = input(true, { transform: booleanAttribute });

  protected readonly arrowShape = arrowShape;
  protected readonly marker = viewChild<ElementRef<HTMLElement>>('marker');
  private readonly surface = viewChild.required(RubyShape);

  constructor() {
    floatMotion();
    redrawOnArrowMove(() => this.surface());
  }
}

export const RubyHoverCardImports = [RubyHoverCard, RubyHoverCardTrigger] as const;
