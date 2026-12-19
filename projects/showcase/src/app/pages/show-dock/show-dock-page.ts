import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  rubyCalendar,
  rubyHouse,
  rubyImage,
  rubyMail,
  rubyMessageCircle,
  rubyMusic,
  rubySettings,
} from '@reazndev/ruby-ui/icons';
import { RubyDock, type RubyDockItem } from '@reazndev/ruby-ui/showpiece';
import { SC_KIT } from '@showcase/kit/kit';

const APPS: RubyDockItem[] = [
  { id: 'home', label: 'Home', icon: rubyHouse },
  { id: 'mail', label: 'Mail', icon: rubyMail, running: true },
  { id: 'messages', label: 'Messages', icon: rubyMessageCircle },
  { id: 'calendar', label: 'Calendar', icon: rubyCalendar },
  { id: 'music', label: 'Music', icon: rubyMusic, running: true },
  { id: 'photos', label: 'Photos', icon: rubyImage },
  { id: 'settings', label: 'Settings', icon: rubySettings },
];

@Component({
  selector: 'sc-show-dock-page',
  imports: [SC_KIT, RubyDock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Dock"
      lede="Icons grow as the pointer approaches."
    >
      <sc-section>
        <ruby-dock
          [items]="apps()"
          aria-label="Apps"
          (activate)="launch($event)"
        />
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-section {
      width: 100%;
    }
  `,
})
export class ShowDockPage {
  protected readonly apps = signal(APPS);

  protected launch(item: RubyDockItem): void {
    this.apps.update((apps) => apps.map((a) => (a.id === item.id ? { ...a, running: true } : a)));
  }
}
