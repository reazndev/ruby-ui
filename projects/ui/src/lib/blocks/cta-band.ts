import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, contentChild, input } from '@angular/core';
import { RuInView } from '../effects/in-view';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuCard, RuCardAction } from '../layout/card';
import { RuMotionGrid } from '../showpiece/grid/motion-grid';

/**
 * - `grid`: a sunken band (−2) with a dot grid that ripples out from the pointer behind the copy.
 * - `notch`: a raised card whose top-right corner is notched around a round `[ruCardAction]`.
 * - `ruby`: a raised ruby band with light text.
 */
export type RuCtaLook = 'grid' | 'notch' | 'ruby';

/**
 * The closing call to action of a page: a heading, a line of copy and the actions (projected).
 *
 *   <ru-cta-band heading="Start building" text="Free while you try it." look="grid">
 *     <a ruButton variant="primary" href="/start">Get started</a>
 *   </ru-cta-band>
 */
@Component({
  selector: 'ru-cta-band',
  imports: [NgTemplateOutlet, RuCard, RuShape, RuLayer, RuMotionGrid, RuInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-cta-band', '[attr.data-look]': 'look()' },
  template: `
    <ng-template #copy>
      <div class="ru-cta-copy">
        <h2 class="ru-cta-heading">{{ heading() }}</h2>
        @if (text()) {
          <p class="ru-cta-text">{{ text() }}</p>
        }
      </div>
      <div class="ru-cta-actions"><ng-content /></div>
    </ng-template>

    @switch (look()) {
      @case ('notch') {
        <ru-card class="ru-cta-surface" [notchTarget]="action()?.el ?? null" ruInView="rise">
          <ng-container [ngTemplateOutlet]="copy" />
          <ng-container ngProjectAs="[ruCardAction]"><ng-content select="[ruCardAction]" /></ng-container>
        </ru-card>
      }
      @case ('ruby') {
        <div class="ru-cta-surface" ruShape ruLayer="1" ruPaint="primary" ruInView="rise">
          <ng-container [ngTemplateOutlet]="copy" />
        </div>
      }
      @default {
        <div class="ru-cta-surface" ruShape ruLayer="-2" ruInView="rise">
          <ru-motion-grid class="ru-cta-grid" pattern="ripple" cell="dot" [size]="6" [gap]="10" aria-hidden="true" />
          <ng-container [ngTemplateOutlet]="copy" />
        </div>
      }
    }
  `,
  styleUrl: './cta-band.scss',
})
export class RuCtaBand {
  readonly heading = input.required<string>();
  readonly text = input('');
  readonly look = input<RuCtaLook>('grid');

  protected readonly action = contentChild(RuCardAction);
}
