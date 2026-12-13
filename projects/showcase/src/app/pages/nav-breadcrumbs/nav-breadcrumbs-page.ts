import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { rubyHouse } from '@reazndev/ruby-ui/icons';
import { RubyBreadcrumbs, RubyCrumb } from '@reazndev/ruby-ui/navigation';
import { SC_KIT } from '../../kit/kit';

const PATH = ['Projects', 'Ruby', 'Components', 'Navigation', 'Breadcrumbs'];

@Component({
  selector: 'sc-nav-breadcrumbs-page',
  imports: [SC_KIT, RubyBreadcrumbs, RubyButton, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Breadcrumbs" lede="The path here; the middle folds into a menu.">
      <sc-section title="Trail">
        <div class="row controls">
          <button rubyButton size="sm" (click)="depth.set(depth() - 1)" [disabled]="depth() < 2">Up</button>
          <button rubyButton size="sm" (click)="depth.set(depth() + 1)" [disabled]="depth() >= path.length">Deeper</button>
          <ruby-segmented [value]="String(max())" (valueChange)="pickMax($event)" aria-label="Max items">
            <button rubyToggle="2">Max 2</button>
            <button rubyToggle="3">Max 3</button>
            <button rubyToggle="4">Max 4</button>
            <button rubyToggle="6">Max 6</button>
          </ruby-segmented>
        </div>
        <div class="demo">
          <ruby-breadcrumbs [items]="crumbs()" [max]="max()" (navigate)="go($event)" />
        </div>
      </sc-section>
      <sc-section title="Short trail">
        <ruby-breadcrumbs [items]="short" />
      </sc-section>
      <sc-section title="Folded into a menu (max 3)">
        <ruby-breadcrumbs [items]="crumbs()" [max]="3" (navigate)="go($event)" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { display: grid; gap: 16px; justify-items: start; width: 100%; min-width: 0; }
    ruby-breadcrumbs { max-width: 100%; }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  `,
})
export class NavBreadcrumbsPage {
  protected readonly String = String;
  protected readonly path = PATH;
  protected readonly depth = signal(PATH.length);
  protected readonly max = signal(4);
  protected readonly crumbs = computed<RubyCrumb[]>(() => [
    { label: 'Home', icon: rubyHouse },
    ...PATH.slice(0, this.depth()).map((label) => ({ label })),
  ]);
  protected readonly short: RubyCrumb[] = [{ label: 'Home', icon: rubyHouse }, { label: 'Settings' }];

  protected pickMax(value: string | null): void {
    const n = Number(value);
    if (n >= 2) this.max.set(n);
  }

  protected go(crumb: RubyCrumb): void {
    const i = PATH.indexOf(crumb.label);
    if (i >= 0) this.depth.set(i + 1);
  }
}
