import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuSegmented, RuSwitch, RuTabBar, RuTabBarItem, RuToggle, ruBell, ruHouse, ruMessageCircle, ruSearch, ruUser } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-tab-bar-page',
  imports: [SC_KIT, RuTabBar, RuSegmented, RuSwitch, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Mobile tab bar" lede="Three to five destinations at the bottom of a phone.">
      <sc-section title="Interactive">
        <div class="controls">
          <ru-segmented [value]="String(count())" (valueChange)="pickCount($event)" aria-label="Destinations">
            <button ruToggle="3">3 items</button>
            <button ruToggle="4">4 items</button>
            <button ruToggle="5">5 items</button>
          </ru-segmented>
          <ru-switch [(checked)]="showBadge">Badge</ru-switch>
        </div>
        <div class="phone"><ru-tab-bar [items]="shown()" [(value)]="tab" /></div>
      </sc-section>
      <sc-section title="Three destinations">
        <div class="phone"><ru-tab-bar [items]="all.slice(0, 3)" value="search" /></div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }
    .phone { display: flex; flex-direction: column; justify-content: flex-end; width: 100%; max-width: 360px; height: 200px; padding-bottom: 8px; border-radius: 22px; background: var(--page); box-shadow: inset 0 0 0 1px var(--row-line); overflow: hidden; }
  `,
})
export class NavTabBarPage {
  protected readonly String = String;
  protected readonly count = signal(5);
  protected readonly showBadge = signal(true);
  protected readonly tab = signal('home');
  protected readonly all: RuTabBarItem[] = [
    { value: 'home', label: 'Home', icon: ruHouse },
    { value: 'search', label: 'Search', icon: ruSearch },
    { value: 'inbox', label: 'Messages', icon: ruMessageCircle, badge: 3 },
    { value: 'alerts', label: 'Alerts', icon: ruBell },
    { value: 'me', label: 'Profile', icon: ruUser },
  ];
  protected readonly shown = computed(() =>
    this.all.slice(0, this.count()).map((i) => (this.showBadge() ? i : { ...i, badge: undefined })),
  );

  protected pickCount(v: string | null): void {
    const n = Number(v);
    if (n >= 3 && n <= 5) {
      this.count.set(n);
      if (!this.all.slice(0, n).some((i) => i.value === this.tab())) this.tab.set('home');
    }
  }
}
