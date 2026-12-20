import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  type ElementRef,
  inject,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  NgpPreviewCard,
  NgpPreviewCardArrow,
  NgpPreviewCardTrigger,
  providePreviewCardConfig,
} from 'ng-primitives/preview-card';

import { arrowShape, redrawOnArrowMove } from './arrow';
import { floatConfig, floatMotion } from './float';
import { RubyFloatGlide } from './float-glide';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';

/**
 * Shows a preview card while the pointer rests on (or keyboard focus is on) a link or avatar.
 *
 *   <a href="…" [rubyHoverCardTrigger]="card">@reazn</a>
 *   <ng-template #card><ruby-hover-card>…</ruby-hover-card></ng-template>
 */
@Directive({
  selector: '[rubyHoverCardTrigger]',
  exportAs: 'rubyHoverCardTrigger',
  providers: [
    floatConfig(providePreviewCardConfig, ({ hoverCard }) => ({
      showDelay: 500,
      hideDelay: 200,
      ...hoverCard,
      offset: 8,
      shift: { crossAxis: true },
    })),
  ],
  hostDirectives: [
    {
      directive: NgpPreviewCardTrigger,
      inputs: [
        'ngpPreviewCardTrigger: rubyHoverCardTrigger',
        'ngpPreviewCardTriggerPlacement: rubyHoverCardTriggerPlacement',
        'ngpPreviewCardTriggerOffset: rubyHoverCardTriggerOffset',
        'ngpPreviewCardTriggerAnchor: rubyHoverCardTriggerAnchor',
        'ngpPreviewCardTriggerContainer: rubyHoverCardTriggerContainer',
        'ngpPreviewCardTriggerDisabled: rubyHoverCardTriggerDisabled',
        'ngpPreviewCardTriggerShowDelay: rubyHoverCardTriggerShowDelay',
        'ngpPreviewCardTriggerHideDelay: rubyHoverCardTriggerHideDelay',
        'ngpPreviewCardTriggerFlip: rubyHoverCardTriggerFlip',
        'ngpPreviewCardTriggerShift: rubyHoverCardTriggerShift',
        'ngpPreviewCardTriggerScrollBehavior: rubyHoverCardTriggerScrollBehavior',
        'ngpPreviewCardTriggerCooldown: rubyHoverCardTriggerCooldown',
        'ngpPreviewCardTriggerContext: rubyHoverCardTriggerContext',
      ],
      outputs: ['ngpPreviewCardTriggerOpenChange: rubyHoverCardTriggerOpenChange'],
    },
  ],
})
export class RubyHoverCardTrigger {
  private readonly trigger = inject(NgpPreviewCardTrigger);

  show(): void {
    this.trigger.show();
  }

  hide(): void {
    this.trigger.hide();
  }
}

/**
 * Hover cards are one box: moving from one trigger to the next within the cooldown glides the open
 * card over, as in a list of people or linked issues.
 */
const glide = new RubyFloatGlide();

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
      #surfaceEl
      class="ruby-float-surface"
      [rubyShape]="arrow() ? arrowShape : ''"
      [rubyShapeTarget]="marker()?.nativeElement"
      rubyLayer="1"
    >
      @if (arrow()) {
        <span
          #marker
          class="ruby-float-arrow"
          ngpPreviewCardArrow
        ></span>
      }
      <div
        #clip
        class="ruby-float-clip ruby-hover-card-clip"
      >
        <div
          #body
          class="ruby-hover-card-body"
          ><ng-content
        /></div>
      </div>
    </div>
  `,
  styleUrl: './hover-card.scss',
})
export class RubyHoverCard {
  readonly arrow = input(true, { transform: booleanAttribute });

  protected readonly arrowShape = arrowShape;
  protected readonly marker = viewChild<ElementRef<HTMLElement>>('marker');
  private readonly surface = viewChild.required(RubyShape);
  private readonly surfaceEl = viewChild.required<ElementRef<HTMLElement>>('surfaceEl');
  private readonly clip = viewChild.required<ElementRef<HTMLElement>>('clip');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  constructor() {
    floatMotion({
      enter: glide.track({
        surface: () => this.surfaceEl().nativeElement,
        clip: () => this.clip().nativeElement,
        body: () => this.body().nativeElement,
      }),
    });
    redrawOnArrowMove(() => this.surface());
  }
}

export const RubyHoverCardImports = [RubyHoverCard, RubyHoverCardTrigger] as const;
