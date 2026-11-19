import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuBreadcrumbs, RuBreadcrumbsVariant, RuCrumb, ruHouse } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const PATH = ['Projects', 'Ruby', 'Components', 'Navigation', 'Breadcrumbs'];

@Component({
  selector: 'sc-nav-breadcrumbs-page',
  imports: [SC_KIT, RuBreadcrumbs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Breadcrumbs" lede="The path here; the middle folds into a menu.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="demo">
              <ru-breadcrumbs [items]="crumbs()" [variant]="v.variant" (navigate)="go($event)" />
              <div class="row">
                <button (click)="depth.set(depth() - 1)" [disabled]="depth() < 2">Up</button>
                <button (click)="depth.set(depth() + 1)" [disabled]="depth() >= path.length">Deeper</button>
              </div>
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .demo { display: grid; gap: 20px; justify-items: start; width: 100%; min-width: 0; }
    ru-breadcrumbs { max-width: 100%; }
    .row { display: flex; gap: 8px; }
    .row button { height: 28px; padding: 0 12px; border: 0; border-radius: 999px; background: var(--hover-fill); color: var(--fg-2); font: 500 12px var(--font); cursor: pointer; }
    .row button:disabled { opacity: 0.4; cursor: default; }
  `,
})
export class NavBreadcrumbsPage {
  protected readonly path = PATH;
  protected readonly depth = signal(PATH.length);
  protected readonly crumbs = computed<RuCrumb[]>(() => [
    { label: 'Home', href: '#', icon: ruHouse },
    ...PATH.slice(0, this.depth()).map((label) => ({ label, href: '#' })),
  ]);
  protected readonly versions: { name: string; label: string; variant: RuBreadcrumbsVariant }[] = [
    { name: 'A', label: 'Quiet text', variant: 'text' },
    { name: 'B', label: 'Raised current', variant: 'tray' },
    { name: 'C', label: 'Back pill', variant: 'back' },
  ];

  protected go(crumb: RuCrumb): void {
    const i = PATH.indexOf(crumb.label);
    this.depth.set(i + 1);
  }
}
