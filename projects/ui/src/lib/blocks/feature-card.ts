import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuCard } from '../layout/card';

/**
 * A bento card that sells one feature with a live demo: the demo on a sunken stage (−2) at the
 * top, then a short title and one line of copy. Put it in a `ru-bento` with `ruBentoItem`.
 *
 *   <ru-feature-card ruBentoItem cols="2" heading="Springs" text="Every toggle lands softly.">
 *     <ru-switch [(checked)]="on" />
 *   </ru-feature-card>
 */
@Component({
  selector: 'ru-feature-card',
  imports: [RuCard, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-feature-card' },
  template: `
    <ru-card>
      <div class="ru-feature-demo" ruShape ruLayer="-2"><ng-content /></div>
      <div class="ru-feature-copy">
        <h3 class="ru-feature-title">{{ heading() }}</h3>
        @if (text()) {
          <p class="ru-feature-text">{{ text() }}</p>
        }
      </div>
    </ru-card>
  `,
  styleUrl: './feature-card.scss',
})
export class RuFeatureCard {
  readonly heading = input.required<string>();
  readonly text = input<string>('');
}
