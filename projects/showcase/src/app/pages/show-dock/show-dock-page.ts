import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuDock, RuDockItem, ruCalendar, ruHouse, ruImage, ruMail, ruMessageCircle, ruMusic, ruSettings } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

const APPS: RuDockItem[] = [
  { id: 'home', label: 'Home', icon: ruHouse },
  { id: 'mail', label: 'Mail', icon: ruMail, running: true },
  { id: 'messages', label: 'Messages', icon: ruMessageCircle },
  { id: 'calendar', label: 'Calendar', icon: ruCalendar },
  { id: 'music', label: 'Music', icon: ruMusic, running: true },
  { id: 'photos', label: 'Photos', icon: ruImage },
  { id: 'settings', label: 'Settings', icon: ruSettings },
];

@Component({
  selector: 'sc-show-dock-page',
  imports: [SC_KIT, RuDock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dock" lede="Icons swell toward the pointer; a click launches with a hop.">
      <sc-section>
        <ru-dock [items]="apps()" aria-label="Apps" (activate)="launch($event)" />
      </sc-section>
    </sc-page>
  `,
  styles: `sc-section { width: 100%; }`,
})
export class ShowDockPage {
  protected readonly apps = signal(APPS);

  protected launch(item: RuDockItem): void {
    this.apps.update((apps) => apps.map((a) => (a.id === item.id ? { ...a, running: true } : a)));
  }
}
