import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuTabBar, RuTabBarItem, RuTabBarVariant, ruBell, ruHouse, ruMessageCircle, ruSearch, ruUser } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-tab-bar-page',
  imports: [SC_KIT, RuTabBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Mobile tab bar" lede="Three to five destinations at the bottom of a phone.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="phone">
              <ru-tab-bar [items]="items" [variant]="v.variant" value="home" />
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .phone { display: flex; flex-direction: column; justify-content: flex-end; width: 100%; max-width: 360px; height: 200px; padding-bottom: 8px; border-radius: 22px; background: var(--page); box-shadow: inset 0 0 0 1px var(--row-line); overflow: hidden; }
    ru-tab-bar[data-variant='dot'] { margin: 0 8px; }
  `,
})
export class NavTabBarPage {
  protected readonly items: RuTabBarItem[] = [
    { value: 'home', label: 'Home', icon: ruHouse },
    { value: 'search', label: 'Search', icon: ruSearch },
    { value: 'inbox', label: 'Messages', icon: ruMessageCircle, badge: 3 },
    { value: 'alerts', label: 'Alerts', icon: ruBell },
    { value: 'me', label: 'Profile', icon: ruUser },
  ];
  protected readonly versions: { name: string; label: string; variant: RuTabBarVariant }[] = [
    { name: 'A', label: 'Icon pill', variant: 'pill' },
    { name: 'B', label: 'Ruby dock', variant: 'dock' },
    { name: 'C', label: 'Sliding dot', variant: 'dot' },
  ];
}
