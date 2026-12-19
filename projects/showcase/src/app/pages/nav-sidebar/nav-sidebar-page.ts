import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  rubyCalendar,
  rubyFolder,
  rubyHouse,
  rubyInbox,
  rubyLayers,
  rubyMenu,
  rubySettings,
  rubyStar,
  rubyUsers,
} from '@reazndev/ruby-ui/icons';
import { RubySidebarImports, type RubySidebarMobile } from '@reazndev/ruby-ui/navigation';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-nav-sidebar-page',
  imports: [SC_KIT, RubySidebarImports, RubyIconButton, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Sidebar"
      lede="Sections, a sliding active item, a rail when collapsed and a drawer on phones."
    >
      <sc-section title="Sidebar">
        <ruby-sidebar
          class="demo"
          label="Workspace"
        >
          <span
            rubySidebarHeader
            class="brand"
            ><i></i>Ruby Labs</span
          >
          <ruby-sidebar-section>
            @for (i of top; track i.label) {
              <a
                rubySidebarItem
                href="#"
                [label]="i.label"
                [icon]="i.icon"
                [badge]="i.badge"
                [active]="active() === i.label"
                (click)="go($event, i.label)"
              ></a>
            }
          </ruby-sidebar-section>
          <ruby-sidebar-section
            label="Projects"
            [(open)]="projectsOpen"
          >
            @for (i of projects; track i.label) {
              <a
                rubySidebarItem
                href="#"
                [label]="i.label"
                [icon]="i.icon"
                [active]="active() === i.label"
                (click)="go($event, i.label)"
              ></a>
            }
          </ruby-sidebar-section>
          <div
            rubySidebarMain
            class="main"
          >
            <header
              ><button
                rubyIconButton
                rubySidebarTrigger
                [icon]="menu"
                aria-label="Open navigation"
              ></button
              ><h3>{{ active() }}</h3></header
            >
            <p>Nothing new here.</p>
          </div>
        </ruby-sidebar>
      </sc-section>

      <sc-section title="Collapsed to a rail">
        <ng-container *rubyLazy>
          <ruby-sidebar
            class="demo"
            [collapsed]="true"
            mobile="rail"
            label="Workspace rail"
          >
            <span
              rubySidebarHeader
              class="brand"
              ><i></i>Ruby Labs</span
            >
            <ruby-sidebar-section>
              @for (i of top; track i.label) {
                <a
                  rubySidebarItem
                  href="#"
                  [label]="i.label"
                  [icon]="i.icon"
                  [badge]="i.badge"
                  [active]="active() === i.label"
                  (click)="go($event, i.label)"
                ></a>
              }
            </ruby-sidebar-section>
            <ruby-sidebar-section label="Projects">
              @for (i of projects; track i.label) {
                <a
                  rubySidebarItem
                  href="#"
                  [label]="i.label"
                  [icon]="i.icon"
                  [active]="active() === i.label"
                  (click)="go($event, i.label)"
                ></a>
              }
            </ruby-sidebar-section>
            <div
              rubySidebarMain
              class="main"
            >
              <header
                ><h3>{{ active() }}</h3></header
              >
              <p>Nothing new here.</p>
            </div>
          </ruby-sidebar>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ collapsed: collapsed(), mobile: mobile() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="collapsed">Collapsed</ruby-switch>
          <label class="ctrl"
            >Phone
            <ruby-select
              [options]="mobileOptions"
              [value]="mobile()"
              (valueChange)="mobile.set($event ?? 'drawer')"
              aria-label="Phone mode"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-sidebar
            class="demo"
            [(collapsed)]="collapsed"
            [mobile]="mobile()"
            label="Workspace"
          >
            <span
              rubySidebarHeader
              class="brand"
              ><i></i>Ruby Labs</span
            >
            <ruby-sidebar-section>
              @for (i of top; track i.label) {
                <a
                  rubySidebarItem
                  href="#"
                  [label]="i.label"
                  [icon]="i.icon"
                  [badge]="i.badge"
                  [active]="active() === i.label"
                  (click)="go($event, i.label)"
                ></a>
              }
            </ruby-sidebar-section>
            <ruby-sidebar-section
              label="Projects"
              [(open)]="projectsOpen"
            >
              @for (i of projects; track i.label) {
                <a
                  rubySidebarItem
                  href="#"
                  [label]="i.label"
                  [icon]="i.icon"
                  [active]="active() === i.label"
                  (click)="go($event, i.label)"
                ></a>
              }
            </ruby-sidebar-section>
            <div
              rubySidebarMain
              class="main"
            >
              <header
                ><button
                  rubyIconButton
                  rubySidebarTrigger
                  [icon]="menu"
                  aria-label="Open navigation"
                ></button
                ><h3>{{ active() }}</h3></header
              >
              <p>Nothing new here.</p>
            </div>
          </ruby-sidebar>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-section:not(:last-of-type) {
      max-width: 720px;
    }
    .ctrl {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--fg-2);
    }
    .demo {
      width: 100%;
      height: 420px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-weight: 650;
      font-size: 14px;
    }
    .brand i {
      width: 18px;
      height: 18px;
      border-radius: 6px;
      background: linear-gradient(var(--pri-top), var(--pri-bot));
    }
    .main header {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .main h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
    }
    .main p {
      margin: 6px 0 0;
      color: var(--fg-3);
      font-size: 13px;
    }
  `,
})
export class NavSidebarPage {
  protected readonly collapsed = signal(false);
  protected readonly mobile = signal<RubySidebarMobile>('drawer');
  protected readonly mobileOptions = pickOptions<RubySidebarMobile>(['drawer', 'rail']);
  protected readonly projectsOpen = signal(true);
  protected readonly top = [
    { label: 'Home', icon: rubyHouse, badge: undefined },
    { label: 'Inbox', icon: rubyInbox, badge: 4 },
    { label: 'Calendar', icon: rubyCalendar, badge: undefined },
    { label: 'Team', icon: rubyUsers, badge: undefined },
  ];
  protected readonly projects = [
    { label: 'Portfolio', icon: rubyStar },
    { label: 'Design system', icon: rubyLayers },
    { label: 'Archive', icon: rubyFolder },
    { label: 'Settings', icon: rubySettings },
  ];
  protected readonly active = signal('Inbox');
  protected readonly menu = rubyMenu;

  protected go(event: Event, label: string): void {
    event.preventDefault();
    this.active.set(label);
  }
}
