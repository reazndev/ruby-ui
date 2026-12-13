import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyBlockAlign, RubyBlockLayout, RubyProjectGrid } from '@reazndev/ruby-ui/blocks';
import { SC_KIT } from '../../kit/kit';
import { PROJECTS } from '../blk-shared/blk-data';
import { ScBlockSettings } from '../blk-shared/blk-settings';

@Component({
  selector: 'sc-blk-projects-page',
  imports: [SC_KIT, RubyProjectGrid, ScBlockSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Project grid" lede="A portfolio's work: filter by tag, open a project from its card.">
      <sc-block-settings [(layout)]="layout" [(align)]="align" />
      <sc-versions class="stack">
        <sc-version name="gallery" label="Expand gallery, default">
          <ruby-project-grid class="wide" heading="Selected work" [layout]="layout()" [align]="align()" [projects]="projects" />
        </sc-version>
        <sc-version name="covers" label="Tilt covers">
          <ruby-project-grid class="wide" heading="Selected work" [layout]="layout()" [align]="align()" [projects]="projects" look="covers" />
        </sc-version>
        <sc-version name="index" label="Index rows">
          <ruby-project-grid class="wide" heading="Selected work" [layout]="layout()" [align]="align()" [projects]="projects" look="index" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stack { grid-template-columns: minmax(0, 1fr); }
    .wide { width: 100%; }
  `,
})
export class BlkProjectsPage {
  protected readonly projects = PROJECTS;
  protected readonly layout = signal<RubyBlockLayout>('stacked');
  protected readonly align = signal<RubyBlockAlign>('center');
}
