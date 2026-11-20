import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_KIT } from '../../kit/kit';
import { ScHeroDemo } from '../blk-shared/blk-demos';

@Component({
  selector: 'sc-blk-hero-page',
  imports: [SC_KIT, ScHeroDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hero" lede="The first block of a site: an ASCII field behind the copy, which enters in order.">
      <sc-section title="ASCII backdrop">
        <sc-hero-demo class="wide" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide { width: 100%; }
  `,
})
export class BlkHeroPage {}
