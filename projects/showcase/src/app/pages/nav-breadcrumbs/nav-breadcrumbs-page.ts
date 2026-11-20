import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuBreadcrumbs, RuButton, RuCrumb, ruHouse } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const PATH = ['Projects', 'Ruby', 'Components', 'Navigation', 'Breadcrumbs'];

@Component({
  selector: 'sc-nav-breadcrumbs-page',
  imports: [SC_KIT, RuBreadcrumbs, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Breadcrumbs" lede="The path here; the middle folds into a menu.">
      <sc-section title="Trail">
        <div class="demo">
          <ru-breadcrumbs [items]="crumbs()" (navigate)="go($event)" />
          <div class="row">
            <button ruButton size="sm" (click)="depth.set(depth() - 1)" [disabled]="depth() < 2">Up</button>
            <button ruButton size="sm" (click)="depth.set(depth() + 1)" [disabled]="depth() >= path.length">Deeper</button>
          </div>
        </div>
      </sc-section>
      <sc-section title="Short trail">
        <ru-breadcrumbs [items]="short" />
      </sc-section>
      <sc-section title="Folded into a menu (max 3)">
        <ru-breadcrumbs [items]="crumbs()" [max]="3" (navigate)="go($event)" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { display: grid; gap: 20px; justify-items: start; width: 100%; min-width: 0; }
    ru-breadcrumbs { max-width: 100%; }
    .row { display: flex; gap: 8px; }
  `,
})
export class NavBreadcrumbsPage {
  protected readonly path = PATH;
  protected readonly depth = signal(PATH.length);
  protected readonly crumbs = computed<RuCrumb[]>(() => [
    { label: 'Home', href: '#', icon: ruHouse },
    ...PATH.slice(0, this.depth()).map((label) => ({ label, href: '#' })),
  ]);
  protected readonly short: RuCrumb[] = [{ label: 'Home', href: '#', icon: ruHouse }, { label: 'Settings' }];

  protected go(crumb: RuCrumb): void {
    const i = PATH.indexOf(crumb.label);
    this.depth.set(i + 1);
  }
}
