import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_SIDEBAR, RuIconButton, ruCalendar, ruFolder, ruHouse, ruInbox, ruLayers, ruMenu, ruSettings, ruStar, ruUsers } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-nav-sidebar-page',
  imports: [SC_KIT, RU_SIDEBAR, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Sidebar" lede="Sections, a sliding active item, a rail when collapsed and a drawer on phones.">
      @for (d of demos; track d.title) {
        <sc-section [title]="d.title">
          <ru-sidebar class="demo" [collapsed]="d.collapsed" [label]="'Workspace ' + d.title">
            <span ruSidebarHeader class="brand"><i></i>Acme</span>
            <ru-sidebar-section>
              @for (i of top; track i.label) {
                <a ruSidebarItem href="#" [label]="i.label" [icon]="i.icon" [badge]="i.badge" [active]="active() === i.label" (click)="go($event, i.label)"></a>
              }
            </ru-sidebar-section>
            <ru-sidebar-section label="Projects">
              @for (i of projects; track i.label) {
                <a ruSidebarItem href="#" [label]="i.label" [icon]="i.icon" [active]="active() === i.label" (click)="go($event, i.label)"></a>
              }
            </ru-sidebar-section>
            <div ruSidebarMain class="main">
              <header><button ruIconButton ruSidebarTrigger [icon]="menu" aria-label="Open navigation"></button><h3>{{ active() }}</h3></header>
              <p>Nothing new here.</p>
            </div>
          </ru-sidebar>
        </sc-section>
      }
    </sc-page>
  `,
  styles: `
    sc-section { max-width: 720px; }
    .demo { width: 100%; height: 420px; }
    .brand { display: inline-flex; align-items: center; gap: 8px; font-weight: 650; font-size: 14px; }
    .brand i { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(var(--pri-top), var(--pri-bot)); }
    .main header { display: flex; align-items: center; gap: 8px; }
    .main h3 { margin: 0; font-size: 15px; font-weight: 600; }
    .main p { margin: 6px 0 0; color: var(--fg-3); font-size: 13px; }
  `,
})
export class NavSidebarPage {
  protected readonly demos = [
    { title: 'Expanded', collapsed: false },
    { title: 'Collapsed to a rail', collapsed: true },
  ];
  protected readonly top = [
    { label: 'Home', icon: ruHouse, badge: undefined },
    { label: 'Inbox', icon: ruInbox, badge: 4 },
    { label: 'Calendar', icon: ruCalendar, badge: undefined },
    { label: 'Team', icon: ruUsers, badge: undefined },
  ];
  protected readonly projects = [
    { label: 'Portfolio', icon: ruStar },
    { label: 'Design system', icon: ruLayers },
    { label: 'Archive', icon: ruFolder },
    { label: 'Settings', icon: ruSettings },
  ];
  protected readonly active = signal('Inbox');
  protected readonly menu = ruMenu;

  protected go(event: Event, label: string): void {
    event.preventDefault();
    this.active.set(label);
  }
}
