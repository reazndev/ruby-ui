import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, contentChild, input } from '@angular/core';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuCard, RuCardAction } from '../layout/card';
import { RuCorner } from '../layout/kinds';

/**
 * - `well`: the demo sits on a sunken stage (−2) at the top of the card, the copy below it.
 * - `bare`: the demo sits straight on the card, the copy below it.
 */
export type RuFeatureStage = 'well' | 'bare';

/**
 * A bento card that sells one feature with a live demo: the demo first, then a short title and
 * one line of copy. Put it in a `ru-bento` with `ruBentoItem`. A `[ruCardAction]` child (or
 * `notchTarget`, for a hub shared by several cards) notches the card's `notch` corner around it.
 *
 *   <ru-feature-card ruBentoItem cols="2" heading="Springs" text="Every toggle lands softly.">
 *     <ru-switch [(checked)]="on" />
 *   </ru-feature-card>
 */
@Component({
  selector: 'ru-feature-card',
  imports: [NgTemplateOutlet, RuCard, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-feature-card', '[attr.data-stage]': 'stage()' },
  template: `
    <ru-card [notch]="notch()" [notchTarget]="target()">
      @if (stage() === 'well') {
        <div class="ru-feature-demo" ruShape ruLayer="-2"><ng-container [ngTemplateOutlet]="demo" /></div>
      } @else {
        <div class="ru-feature-demo"><ng-container [ngTemplateOutlet]="demo" /></div>
      }
      <div class="ru-feature-copy">
        <h3 class="ru-feature-title">{{ heading() }}</h3>
        @if (text()) {
          <p class="ru-feature-text">{{ text() }}</p>
        }
      </div>
      <ng-container ngProjectAs="[ruCardAction]"><ng-content select="[ruCardAction]" /></ng-container>
    </ru-card>
    <ng-template #demo><ng-content /></ng-template>
  `,
  styleUrl: './feature-card.scss',
})
export class RuFeatureCard {
  readonly heading = input.required<string>();
  readonly text = input<string>('');
  readonly stage = input<RuFeatureStage>('well');
  readonly notch = input<RuCorner>('top-right');
  readonly notchTarget = input<HTMLElement | null>(null);

  private readonly action = contentChild(RuCardAction);
  protected readonly target = computed(() => this.notchTarget() ?? this.action()?.el ?? null);
}
