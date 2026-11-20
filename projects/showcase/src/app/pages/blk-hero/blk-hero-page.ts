import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_KIT } from '../../kit/kit';
import { ScHeroDemo } from '../blk-shared/blk-demos';

@Component({
  selector: 'sc-blk-hero-page',
  imports: [SC_KIT, ScHeroDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hero" lede="The first block of a site: eyebrow, title, lede and actions enter in order.">
      <sc-versions class="stack">
        <sc-version name="A" label="ASCII backdrop"><sc-hero-demo look="ascii" /></sc-version>
        <sc-version name="B" label="Dot headline"><sc-hero-demo look="matrix" /></sc-version>
        <sc-version name="C" label="Device preview"><sc-hero-demo look="device" /></sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stack { grid-template-columns: minmax(0, 1fr); }
    sc-hero-demo { width: 100%; }
  `,
})
export class BlkHeroPage {}
