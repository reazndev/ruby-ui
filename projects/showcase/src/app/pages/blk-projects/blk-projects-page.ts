import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  type RubyBlockAlign,
  type RubyBlockLayout,
  RubyProjectGrid,
} from '@reazndev/ruby-ui/blocks';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { PROJECTS } from '@showcase/pages/blk-shared/blk-data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

type Look = 'gallery' | 'covers' | 'index';

@Component({
  selector: 'sc-blk-projects-page',
  imports: [SC_KIT, RubyProjectGrid, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Project grid"
      lede="A portfolio's work: filter by tag, open a project from its card."
    >
      <sc-section title="Expand gallery">
        <ruby-project-grid
          class="wide"
          heading="Selected work"
          [projects]="projects"
        />
      </sc-section>

      <sc-section title="Tilt covers">
        <ng-container *rubyLazy>
          <ruby-project-grid
            class="wide"
            heading="Selected work"
            [projects]="projects"
            look="covers"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Index rows">
        <ng-container *rubyLazy>
          <ruby-project-grid
            class="wide"
            heading="Selected work"
            [projects]="projects"
            look="index"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Aside heading">
        <ng-container *rubyLazy>
          <ruby-project-grid
            class="wide"
            heading="Selected work"
            [projects]="projects"
            layout="aside"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Start aligned">
        <ng-container *rubyLazy>
          <ruby-project-grid
            class="wide"
            heading="Selected work"
            [projects]="projects"
            align="start"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Without filters">
        <ng-container *rubyLazy>
          <ruby-project-grid
            class="wide"
            heading="Selected work"
            [projects]="projects"
            [filters]="false"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ look: look(), layout: layout(), align: align(), filters: filters() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'gallery')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >Layout
            <ruby-select
              [options]="layoutOptions"
              [value]="layout()"
              (valueChange)="layout.set($event ?? 'stacked')"
              aria-label="Layout"
          /></label>
          <label class="ctrl"
            >Align
            <ruby-select
              [options]="alignOptions"
              [value]="align()"
              (valueChange)="align.set($event ?? 'center')"
              aria-label="Align"
          /></label>
          <ruby-switch [(checked)]="filters">Filters</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-project-grid
            class="wide"
            heading="Selected work"
            [projects]="projects"
            [look]="look()"
            [layout]="layout()"
            [align]="align()"
            [filters]="filters()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide {
      width: 100%;
    }
  `,
})
export class BlkProjectsPage {
  protected readonly projects = PROJECTS;
  protected readonly look = signal<Look>('gallery');
  protected readonly layout = signal<RubyBlockLayout>('stacked');
  protected readonly align = signal<RubyBlockAlign>('center');
  protected readonly filters = signal(true);
  protected readonly lookOptions = pickOptions<Look>(['gallery', 'covers', 'index']);
  protected readonly layoutOptions = pickOptions<RubyBlockLayout>(['stacked', 'aside']);
  protected readonly alignOptions = pickOptions<RubyBlockAlign>(['center', 'start']);
}
