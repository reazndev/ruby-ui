import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyBlockAlign } from '@reazndev/ruby-ui/blocks';
import { SC_KIT } from '../../kit/kit';
import { ScHeroDemo } from '../blk-shared/blk-demos';
import { ScBlockSettings } from '../blk-shared/blk-settings';

@Component({
  selector: 'sc-blk-hero-page',
  imports: [SC_KIT, ScHeroDemo, ScBlockSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hero" lede="The first block of a site: an ASCII field behind the copy, which enters in order.">
      <sc-block-settings [layouts]="false" [(align)]="align" />
      <sc-section title="ASCII backdrop">
        <sc-hero-demo class="wide" [align]="align()" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide { width: 100%; }
  `,
})
export class BlkHeroPage {
  protected readonly align = signal<RubyBlockAlign>('center');
}
