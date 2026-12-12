import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyTabBar, RubyTabBarItem, RubyToggle, rubyBell, rubyHouse, rubyMessageCircle, rubySearch, rubyUser } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-tab-bar-page',
  imports: [SC_KIT, RubyTabBar, RubySegmented, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Mobile tab bar" lede="Three to five destinations at the bottom of a phone.">
      <sc-section title="Interactive">
        <div class="controls">
          <ruby-segmented [value]="String(count())" (valueChange)="pickCount($event)" aria-label="Destinations">
            <button rubyToggle="3">3 items</button>
            <button rubyToggle="4">4 items</button>
            <button rubyToggle="5">5 items</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="showBadge">Badge</ruby-switch>
        </div>
        <div class="phone"><ruby-tab-bar [items]="shown()" [(value)]="tab" /></div>
      </sc-section>
      <sc-section title="Three destinations">
        <div class="phone"><ruby-tab-bar [items]="all.slice(0, 3)" value="search" /></div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }
    .phone { display: flex; flex-direction: column; justify-content: flex-end; width: 100%; max-width: 360px; height: 200px; border-radius: 22px; background: var(--page); box-shadow: inset 0 0 0 1px var(--row-line); overflow: hidden; }
  `,
})
export class NavTabBarPage {
  protected readonly String = String;
  protected readonly count = signal(5);
  protected readonly showBadge = signal(true);
  protected readonly tab = signal('home');
  protected readonly all: RubyTabBarItem[] = [
    { value: 'home', label: 'Home', icon: rubyHouse },
    { value: 'search', label: 'Search', icon: rubySearch },
    { value: 'inbox', label: 'Messages', icon: rubyMessageCircle, badge: 3 },
    { value: 'alerts', label: 'Alerts', icon: rubyBell },
    { value: 'me', label: 'Profile', icon: rubyUser },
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
