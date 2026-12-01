import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuBlock, RuBlockAlign, RuBlockLayout } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { ScBentoDemo } from '../blk-shared/blk-demos';
import { ScBlockSettings } from '../blk-shared/blk-settings';

@Component({
  selector: 'sc-blk-bento-page',
  imports: [SC_KIT, RuBlock, ScBentoDemo, ScBlockSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Feature bento" lede="A block section holding a bento of feature cards, each with a live demo in a well.">
      <sc-block-settings [(layout)]="layout" [(align)]="align" />
      <sc-section title="Demo wells">
        <ru-block class="wide" eyebrow="Features" heading="Small parts you feel everywhere" [layout]="layout()" [align]="align()">
          <sc-bento-demo />
        </ru-block>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide { width: 100%; }
  `,
})
export class BlkBentoPage {
  protected readonly layout = signal<RuBlockLayout>('stacked');
  protected readonly align = signal<RuBlockAlign>('center');
}
