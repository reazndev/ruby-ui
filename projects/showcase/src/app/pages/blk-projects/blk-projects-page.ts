import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuProjectGrid } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { PROJECTS } from '../blk-shared/blk-data';

@Component({
  selector: 'sc-blk-projects-page',
  imports: [SC_KIT, RuProjectGrid],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Project grid" lede="A portfolio's work: filter by tag, open a project from its card.">
      <sc-versions class="stack">
        <sc-version name="A" label="Tilt covers"><ru-project-grid [projects]="projects" look="covers" /></sc-version>
        <sc-version name="B" label="Index rows"><ru-project-grid [projects]="projects" look="index" /></sc-version>
        <sc-version name="C" label="Expand gallery"><ru-project-grid [projects]="projects" look="gallery" /></sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stack { grid-template-columns: minmax(0, 1fr); }
    ru-project-grid { width: 100%; }
  `,
})
export class BlkProjectsPage {
  protected readonly projects = PROJECTS;
}
