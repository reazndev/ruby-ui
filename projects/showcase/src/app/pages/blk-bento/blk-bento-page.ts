import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_KIT } from '../../kit/kit';
import { ScBentoDemo } from '../blk-shared/blk-demos';

@Component({
  selector: 'sc-blk-bento-page',
  imports: [SC_KIT, ScBentoDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Feature bento" lede="Feature cards with live demos inside, on a bento grid.">
      <sc-versions class="stack">
        <sc-version name="A" label="Demo wells"><sc-bento-demo look="well" /></sc-version>
        <sc-version name="B" label="Shared hub"><sc-bento-demo look="hub" /></sc-version>
        <sc-version name="C" label="Corner actions"><sc-bento-demo look="corner" /></sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stack { grid-template-columns: minmax(0, 1fr); }
    sc-bento-demo { width: 100%; }
  `,
})
export class BlkBentoPage {}
