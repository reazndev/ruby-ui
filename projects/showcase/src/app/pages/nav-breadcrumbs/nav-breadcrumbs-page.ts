import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { rubyHouse } from '@reazndev/ruby-ui/icons';
import { RubyBreadcrumbs, RubyCrumb } from '@reazndev/ruby-ui/navigation';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '../../kit/kit';

const HOME: RubyCrumb = { label: 'Home', icon: rubyHouse };

@Component({
  selector: 'sc-nav-breadcrumbs-page',
  imports: [SC_KIT, RubyBreadcrumbs, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Breadcrumbs" lede="The path here; the middle folds into a menu.">
      <sc-section title="Trail">
        <ruby-breadcrumbs [items]="trail" />
      </sc-section>
      <sc-section title="Short trail">
        <ng-container *rubyLazy>
          <ruby-breadcrumbs [items]="short" />
        </ng-container>
      </sc-section>
      <sc-section title="Folded into a menu">
        <ng-container *rubyLazy>
          <ruby-breadcrumbs [items]="trail" [max]="3" />
        </ng-container>
      </sc-section>
      <sc-section title="Folded to two">
        <ng-container *rubyLazy>
          <ruby-breadcrumbs [items]="trail" [max]="2" />
        </ng-container>
      </sc-section>

      <sc-section title="Playground" [values]="{ max: max() }">
        <div *rubyLazy class="controls">
          <label class="ctrl">Max <ruby-select
            [options]="maxOptions"
            [value]="max()"
            (valueChange)="max.set($event ?? 4)"
            aria-label="Max" /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-breadcrumbs [items]="trail" [max]="max()" />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    ruby-breadcrumbs { max-width: 100%; }
    .ctrl { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg-2); }
  `,
})
export class NavBreadcrumbsPage {
  protected readonly trail: RubyCrumb[] = [HOME, ...['Projects', 'Ruby', 'Components', 'Navigation', 'Breadcrumbs'].map((label) => ({ label }))];
  protected readonly short: RubyCrumb[] = [HOME, { label: 'Settings' }];
  protected readonly max = signal(4);
  protected readonly maxOptions = [2, 3, 4, 6].map((value) => ({ value, label: String(value) }));
}
