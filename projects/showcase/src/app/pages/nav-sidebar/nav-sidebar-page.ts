import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyAvatar, RubyBadge } from '@reazndev/ruby-ui/display';
import { RubySearchImports } from '@reazndev/ruby-ui/fields';
import {
  rubyBookOpen,
  rubyCalendar,
  rubyFolder,
  rubyHouse,
  type RubyIconData,
  rubyInbox,
  rubyLayers,
  rubyLifeBuoy,
  rubyMenu,
  rubySettings,
  rubyStar,
  rubyUsers,
} from '@reazndev/ruby-ui/icons';
import {
  RubySidebarImports,
  type RubySidebarMobile,
  type RubySidebarScroll,
} from '@reazndev/ruby-ui/navigation';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

type Side = 'start' | 'end' | 'left' | 'right';
type CollapseMode = 'rail' | 'offscreen';

@Component({
  selector: 'sc-nav-sidebar-page',
  imports: [
    SC_KIT,
    RubySidebarImports,
    RubySearchImports,
    RubyIconButton,
    RubySelect,
    RubySwitch,
    RubyAvatar,
    RubyBadge,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Sidebar"
      lede="Sections, a sliding active item, a rail when collapsed and a drawer on phones."
    >
      <sc-section title="Sidebar">
        <ruby-sidebar
          class="demo tall"
          label="Workspace"
        >
          <span
            rubySidebarHeader
            class="brand"
            ><i></i>Ruby Labs<ruby-badge>Free</ruby-badge></span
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
              @if (i.children) {
                <ruby-sidebar-group>
                  <button
                    rubySidebarItem
                    type="button"
                    [label]="i.label"
                    [icon]="i.icon"
                  ></button>
                  @for (c of i.children; track c) {
                    <a
                      rubySidebarItem
                      href="#"
                      [label]="c"
                      [active]="active() === c"
                      (click)="go($event, c)"
                    ></a>
                  }
                </ruby-sidebar-group>
              } @else {
                <a
                  rubySidebarItem
                  href="#"
                  [label]="i.label"
                  [icon]="i.icon"
                  [active]="active() === i.label"
                  (click)="go($event, i.label)"
                ></a>
              }
            }
          </ruby-sidebar-section>
          <div rubySidebarFooter>
            <a
              rubySidebarItem
              rubySidebarRail
              href="#"
              label="Docs"
              [icon]="docs"
              [active]="active() === 'Docs'"
              (click)="go($event, 'Docs')"
            ></a>
            <a
              rubySidebarItem
              rubySidebarRail
              href="#"
              label="Help"
              [icon]="help"
              [active]="active() === 'Help'"
              (click)="go($event, 'Help')"
            ></a>
          </div>
          <div
            rubySidebarFooter
            class="account"
          >
            <ruby-avatar
              rubySidebarRail
              name="Tess Ruby"
              [size]="28"
            /><span><b>Tess Ruby</b><small>tess&#64;rubylabs.dev</small></span>
          </div>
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
                @if (i.children) {
                  <ruby-sidebar-group>
                    <a
                      rubySidebarItem
                      href="#"
                      [label]="i.label"
                      [icon]="i.icon"
                      [active]="active() === i.label"
                      (click)="go($event, i.label)"
                    ></a>
                    @for (c of i.children; track c) {
                      <a
                        rubySidebarItem
                        href="#"
                        [label]="c"
                        [active]="active() === c"
                        (click)="go($event, c)"
                      ></a>
                    }
                  </ruby-sidebar-group>
                } @else {
                  <a
                    rubySidebarItem
                    href="#"
                    [label]="i.label"
                    [icon]="i.icon"
                    [active]="active() === i.label"
                    (click)="go($event, i.label)"
                  ></a>
                }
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
        [values]="{
          collapsed: collapsed(),
          collapsible: collapsible() && icons(),
          mobile: mobile(),
          scroll: scroll(),
          side: side(),
          collapseMode: collapseMode(),
          query: query(),
          unread: unread(),
          disabled: disabled(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="collapsed">Collapsed</ruby-switch>
          @if (icons()) {
            <ruby-switch [(checked)]="collapsible">Collapsible</ruby-switch>
          }
          <label class="ctrl"
            >Phone
            <ruby-select
              [options]="mobileOptions"
              [value]="mobile()"
              (valueChange)="mobile.set($event ?? 'drawer')"
              aria-label="Phone mode"
          /></label>
          <label class="ctrl"
            >Scroll
            <ruby-select
              [options]="scrollOptions"
              [value]="scroll()"
              (valueChange)="scroll.set($event ?? 'panel')"
              aria-label="Scroll"
          /></label>
          <label class="ctrl"
            >Side
            <ruby-select
              [options]="sideOptions"
              [value]="side()"
              (valueChange)="side.set($event ?? 'start')"
              aria-label="Side"
          /></label>
          <label class="ctrl"
            >Collapse to
            <ruby-select
              [options]="collapseModeOptions"
              [value]="collapseMode()"
              (valueChange)="collapseMode.set($event ?? 'rail')"
              aria-label="Collapse to"
          /></label>
          <ruby-switch
            [(checked)]="search"
            (checkedChange)="$event || query.set('')"
            >Search</ruby-switch
          >
          <ruby-switch [(checked)]="footer">Footer</ruby-switch>
          <ruby-switch [(checked)]="icons">Icons</ruby-switch>
          <ruby-switch [(checked)]="badges">Badges</ruby-switch>
          <ruby-switch [(checked)]="unread">Unread</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="nesting">Nesting</ruby-switch>
          @if (nesting()) {
            <ruby-switch [(checked)]="groupOpen">Children shown</ruby-switch>
          }
        </div>
        <ng-container *rubyLazy>
          <ruby-sidebar
            class="demo"
            [(collapsed)]="collapsed"
            [collapsible]="collapsible() && icons()"
            [mobile]="mobile()"
            [scroll]="scroll()"
            [side]="side()"
            [collapseMode]="collapseMode()"
            [query]="query()"
            label="Workspace"
          >
            <span
              rubySidebarHeader
              class="brand"
              ><i></i>Ruby Labs</span
            >
            @if (search()) {
              <ruby-field
                rubySidebarTop
                rubySearch
              >
                <input
                  rubyInput
                  type="search"
                  placeholder="Search"
                  aria-label="Search pages"
                  [value]="query()"
                  (input)="query.set($any($event.target).value)"
                />
                <button
                  rubySearchClear
                  (click)="query.set('')"
                ></button>
              </ruby-field>
            }
            <ruby-sidebar-section>
              @for (i of top; track i.label) {
                <a
                  rubySidebarItem
                  href="#"
                  [label]="i.label"
                  [icon]="icons() ? i.icon : undefined"
                  [badge]="badges() ? i.badge : undefined"
                  [unread]="unread() && i.unread"
                  [disabled]="disabled() && i.disabled"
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
                @if (i.children && nesting()) {
                  <ruby-sidebar-group [(open)]="groupOpen">
                    <a
                      rubySidebarItem
                      href="#"
                      [label]="i.label"
                      [icon]="icons() ? i.icon : undefined"
                      [active]="active() === i.label"
                      (click)="go($event, i.label)"
                    ></a>
                    @for (c of i.children; track c) {
                      <a
                        rubySidebarItem
                        href="#"
                        [label]="c"
                        [active]="active() === c"
                        (click)="go($event, c)"
                      ></a>
                    }
                  </ruby-sidebar-group>
                } @else {
                  <a
                    rubySidebarItem
                    href="#"
                    [label]="i.label"
                    [icon]="icons() ? i.icon : undefined"
                    [active]="active() === i.label"
                    (click)="go($event, i.label)"
                  ></a>
                }
              }
            </ruby-sidebar-section>
            @if (footer()) {
              <div rubySidebarFooter>
                <a
                  rubySidebarItem
                  href="#"
                  label="Help"
                  [icon]="icons() ? help : undefined"
                  [active]="active() === 'Help'"
                  (click)="go($event, 'Help')"
                ></a>
              </div>
            }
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
      height: 520px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-weight: 650;
      font-size: 14px;
    }
    .tall {
      height: 600px;
    }
    .brand ruby-badge {
      flex: none;
      margin-inline-start: 2px;
    }
    .account {
      display: flex;
      align-items: center;
      gap: 10px;
      /* Centres the avatar in the icon rail, where it stays. */
      padding-inline: 7px;
      font-size: 13px;
    }
    .account span {
      display: grid;
      min-width: 0;
    }
    .account small {
      color: var(--fg-3);
      font-size: 12px;
    }
    .brand i {
      flex: none;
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
  protected readonly collapsible = signal(true);
  protected readonly scroll = signal<RubySidebarScroll>('panel');
  protected readonly scrollOptions = pickOptions<RubySidebarScroll>(['panel', 'page']);
  protected readonly side = signal<Side>('start');
  protected readonly sideOptions = pickOptions<Side>(['start', 'end', 'left', 'right']);
  protected readonly collapseMode = signal<CollapseMode>('rail');
  protected readonly collapseModeOptions = pickOptions<CollapseMode>(['rail', 'offscreen']);
  protected readonly search = signal(false);
  protected readonly query = signal('');
  protected readonly footer = signal(false);
  protected readonly unread = signal(false);
  protected readonly disabled = signal(false);
  protected readonly icons = signal(true);
  protected readonly badges = signal(true);
  protected readonly nesting = signal(true);
  protected readonly groupOpen = signal(true);
  protected readonly help = rubyLifeBuoy;
  protected readonly docs = rubyBookOpen;
  protected readonly projectsOpen = signal(true);
  protected readonly top = [
    { label: 'Home', icon: rubyHouse, badge: undefined },
    { label: 'Inbox', icon: rubyInbox, badge: 4, unread: true },
    { label: 'Calendar', icon: rubyCalendar, badge: undefined },
    { label: 'Team', icon: rubyUsers, badge: undefined, disabled: true },
  ];
  protected readonly projects: ReadonlyArray<{
    label: string;
    icon: RubyIconData;
    children?: readonly string[];
  }> = [
    { label: 'Portfolio', icon: rubyStar },
    { label: 'Design system', icon: rubyLayers, children: ['Tokens', 'Components', 'Patterns'] },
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
