import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChild } from '@angular/core';
import {
  RubyBreadcrumbs,
  RubyCrumb,
  RubyIcon,
  RubyIconButton,
  RubyNavContent,
  RubyNavItem,
  RubyNavLink,
  RubyNavMenu,
  RubyPagination,
  RubySidebar,
  RubySidebarItem,
  RubySidebarSection,
  RubyStep,
  RubyStepper,
  RubyTabBar,
  RubyTabBarItem,
  RubyToc,
  RubyTocItem,
  RubyTopBar,
  rubyBell,
  rubyBookmark,
  rubyBox,
  rubyFileText,
  rubyFolder,
  rubyHouse,
  rubyInbox,
  rubyLayers,
  rubySearch,
  rubyTerminal,
  rubyUser,
  rubyUsers,
  rubyZap,
} from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';

@Component({
  selector: 'sc-nav-menu-preview',
  imports: [RubyNavMenu, RubyNavItem, RubyNavContent, RubyNavLink, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-nav-menu aria-label="Main">
      <ruby-nav-item label="Products">
        <ng-template rubyNavContent>
          <div class="grid">
            @for (p of products; track p.title) {
              <a rubyNavLink>
                <ruby-icon [icon]="p.icon" />
                <span class="text"><b>{{ p.title }}</b><small>{{ p.text }}</small></span>
              </a>
            }
          </div>
        </ng-template>
      </ruby-nav-item>
      <ruby-nav-item label="Docs">
        <ng-template rubyNavContent>
          <div class="col">
            @for (d of docs; track d.title) {
              <a rubyNavLink><ruby-icon [icon]="d.icon" />{{ d.title }}</a>
            }
          </div>
        </ng-template>
      </ruby-nav-item>
      <ruby-nav-item label="Pricing" href="#" (click)="$event.preventDefault()" />
    </ruby-nav-menu>
  `,
  styles: `
    :host { width: 100%; align-self: start; margin-top: 32px; container-type: inline-size; }
    ruby-nav-menu { width: 100%; }
    :host ::ng-deep .ruby-nav-list { justify-content: center; }
    :host ::ng-deep .ruby-nav-viewport { transform: translateX(clamp(0px, var(--x, 0px), 100cqi - 100%)); }
    .grid { display: grid; grid-template-columns: repeat(2, min(168px, 50cqi - 9px)); gap: 2px; }
    @container (max-width: 305px) {
      :host ::ng-deep .ruby-nav-trigger { padding-inline: 7px; }
      .grid a { gap: 5px; padding-inline: 5px; }
      .text small { display: none; }
    }
    .col { display: grid; gap: 2px; width: 150px; }
    .text { display: grid; }
    small { color: var(--fg-2); font-size: 11px; }
  `,
})
export class NavMenuPreview {
  protected readonly products = [
    { title: 'Sites', text: 'Ship static pages', icon: rubyLayers },
    { title: 'Functions', text: 'Code at the edge', icon: rubyZap },
    { title: 'Storage', text: 'Files and blobs', icon: rubyBox },
    { title: 'Terminal', text: 'A shell in the tab', icon: rubyTerminal },
  ];
  protected readonly docs = [
    { title: 'Guides', icon: rubyBookmark },
    { title: 'Reference', icon: rubyFileText },
  ];
}

/** The sunken active item slides down the list, then the sidebar folds to its icon rail and back. */
@Component({
  selector: 'sc-sidebar-preview',
  imports: [RubySidebar, RubySidebarSection, RubySidebarItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-sidebar [(collapsed)]="collapsed" mobile="rail" label="Workspace">
      <span rubySidebarHeader class="brand">Ruby Labs</span>
      <ruby-sidebar-section>
        @for (i of items; track i.label) {
          <button rubySidebarItem [label]="i.label" [icon]="i.icon" [badge]="i.badge" [active]="active() === i.label" (click)="active.set(i.label)"></button>
        }
      </ruby-sidebar-section>
      <div rubySidebarMain class="main">
        <b>{{ active() }}</b>
        <span class="line" style="width: 80%"></span>
        <span class="line" style="width: 55%"></span>
        <span class="line" style="width: 68%"></span>
      </div>
    </ruby-sidebar>
  `,
  styles: `
    :host { position: absolute; inset: 10px; }
    ruby-sidebar { --side-w: 146px; height: 100%; font-size: 13px; }
    .brand { font-weight: 650; }
    .main { display: grid; align-content: start; gap: 10px; padding: 14px; }
    .line { height: 6px; border-radius: 3px; background: var(--fg-3); opacity: 0.3; }
  `,
})
export class SidebarPreview {
  protected readonly items = [
    { label: 'Inbox', icon: rubyInbox, badge: 4 },
    { label: 'Projects', icon: rubyFolder, badge: undefined },
    { label: 'Team', icon: rubyUsers, badge: undefined },
  ];
  protected readonly active = signal('Inbox');
  protected readonly collapsed = signal(false);

  constructor() {
    previewLoop([
      () => {
        this.active.set('Inbox');
        this.collapsed.set(false);
      },
      () => this.active.set('Projects'),
      () => this.active.set('Team'),
      () => this.collapsed.set(true),
      () => this.active.set('Projects'),
    ]);
  }
}

/** A page scrolls under the floating pill: it hides on the way down and comes back on the way up. */
@Component({
  selector: 'sc-top-bar-preview',
  imports: [RubyTopBar, RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #page class="page">
      <ruby-top-bar [scrollTarget]="page">
        <b>Ruby Labs</b>
        <button rubyIconButton size="sm" [icon]="search" aria-label="Search"></button>
      </ruby-top-bar>
      @for (w of lines; track $index) {
        <span class="line" [style.width.%]="w"></span>
      }
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 0; }
    .page { display: grid; align-content: start; gap: 14px; height: 100%; padding: 0 14px 14px; box-sizing: border-box; overflow-y: auto; font-size: 13px; }
    ruby-top-bar { margin-bottom: 4px; }
    ruby-top-bar button { margin-left: auto; }
    .line { height: 8px; border-radius: 4px; background: var(--fg-3); opacity: 0.3; }
  `,
})
export class TopBarPreview {
  protected readonly search = rubySearch;
  protected readonly lines = Array.from({ length: 24 }, (_, i) => 40 + ((i * 37) % 55));
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  constructor() {
    const scroll = (top: number) => () => this.page().nativeElement.scrollTo({ top, behavior: 'smooth' });
    previewLoop([scroll(0), scroll(180), scroll(320), scroll(200), scroll(0)]);
  }
}

/** Each step deeper slides a new crumb in from the right; past four the middle folds into a menu. */
@Component({
  selector: 'sc-breadcrumbs-preview',
  imports: [RubyBreadcrumbs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-breadcrumbs [items]="crumbs()" (navigate)="depth.set(path.indexOf($event) + 1)" />`,
  styles: ':host { font-size: 13px; }',
})
export class BreadcrumbsPreview {
  protected readonly path: RubyCrumb[] = [{ label: 'Home', icon: rubyHouse }, { label: 'Ruby' }, { label: 'Docs' }, { label: 'Motion' }, { label: 'Blur' }];
  protected readonly depth = signal(2);
  protected readonly crumbs = computed(() => this.path.slice(0, this.depth()));

  constructor() {
    previewLoop([2, 3, 4, 5, 3].map((d) => () => this.depth.set(d)));
  }
}

/** The current page slides along the tray; the ends fold into ellipses as it travels. */
@Component({
  selector: 'sc-pagination-preview',
  imports: [RubyPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-pagination [pageCount]="12" [size]="5" [(page)]="page" />`,
})
export class PaginationPreview {
  protected readonly page = signal(1);

  constructor() {
    previewLoop([1, 2, 3, 6, 12, 11].map((p) => () => this.page.set(p)));
  }
}

/** Grooves fill one by one; Back arrives once and Continue turns into Finish in place. */
@Component({
  selector: 'sc-stepper-preview',
  imports: [RubyStepper, RubyStep],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-stepper [(selectedIndex)]="step" (finish)="step.set(0)">
      @for (s of steps; track s.label) {
        <ruby-step [label]="s.label"><p>{{ s.text }}</p></ruby-step>
      }
    </ruby-stepper>
  `,
  styles: ':host { width: min(100%, 260px); font-size: 13px; } p { margin: 0; color: var(--fg-2); }',
})
export class StepperPreview {
  protected readonly steps = [
    { label: 'Account', text: 'Pick a name for the workspace.' },
    { label: 'Team', text: 'Invite the people you work with.' },
    { label: 'Deploy', text: 'Connect a repository.' },
  ];
  protected readonly step = signal(0);

  constructor() {
    previewLoop([0, 1, 2, 1].map((i) => () => this.step.set(i)));
  }
}

/** The −1 pill slides behind the active icon along the bar. */
@Component({
  selector: 'sc-tab-bar-preview',
  imports: [RubyTabBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-tab-bar [items]="items" [(value)]="tab" />`,
  styles: ':host { width: min(100%, 260px); }',
})
export class TabBarPreview {
  protected readonly items: RubyTabBarItem[] = [
    { value: 'home', label: 'Home', icon: rubyHouse },
    { value: 'alerts', label: 'Alerts', icon: rubyBell, badge: 3 },
    { value: 'me', label: 'Profile', icon: rubyUser },
  ];
  protected readonly tab = signal('home');

  constructor() {
    previewLoop(['home', 'alerts', 'me', 'alerts'].map((v) => () => this.tab.set(v)));
  }
}

/** A short article scrolls; the ruby thumb follows the section passing the top third. */
@Component({
  selector: 'sc-toc-preview',
  imports: [RubyToc],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #article class="article">
      @for (s of sections; track s.id) {
        <p class="h" [id]="s.id">{{ s.label }}</p>
        @for (w of [90, 70, 82, 60, 76]; track $index) {
          <span class="line" [style.width.%]="w"></span>
        }
      }
    </div>
    <ruby-toc [items]="sections" [scrollRoot]="article" />
  `,
  styles: `
    :host { position: absolute; inset: 16px; display: grid; grid-template: minmax(0, 1fr) / 1fr auto; gap: 14px; font-size: 12px; }
    .article { display: grid; align-content: start; gap: 7px; overflow: auto; padding-bottom: 120px; }
    .h { margin: 6px 0 0; font-weight: 650; color: var(--fg); }
    .line { height: 6px; border-radius: 3px; background: var(--fg-3); opacity: 0.3; }
    ruby-toc { align-self: start; }
  `,
})
export class TocPreview {
  protected readonly sections: RubyTocItem[] = [
    { id: 'sc-toc-preview-origin', label: 'Origin' },
    { id: 'sc-toc-preview-direction', label: 'Direction' },
    { id: 'sc-toc-preview-blur', label: 'Blur', level: 2 },
    { id: 'sc-toc-preview-speed', label: 'Speed' },
  ];
  private readonly article = viewChild.required<ElementRef<HTMLElement>>('article');

  constructor() {
    const to = (i: number) => () => {
      const article = this.article().nativeElement;
      const heading = article.querySelector<HTMLElement>(`#${this.sections[i].id}`);
      article.scrollTo({ top: i === 0 ? 0 : (heading?.offsetTop ?? 0) - article.offsetTop - 6, behavior: 'smooth' });
    };
    previewLoop([to(0), to(1), to(2), to(3)]);
  }
}
