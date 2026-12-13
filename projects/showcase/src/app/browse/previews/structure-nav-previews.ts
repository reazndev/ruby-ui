import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import {
  RuBreadcrumbs,
  RuCrumb,
  RuIcon,
  RuIconButton,
  RuNavContent,
  RuNavItem,
  RuNavLink,
  RuNavMenu,
  RuPagination,
  RuSidebar,
  RuSidebarItem,
  RuSidebarSection,
  RuStep,
  RuStepper,
  RuStepTrack,
  RuTabBar,
  RuTabBarItem,
  RuToc,
  RuTocItem,
  RuTopBar,
  ruBell,
  ruBookmark,
  ruBox,
  ruFileText,
  ruFolder,
  ruHouse,
  ruInbox,
  ruLayers,
  ruSearch,
  ruTerminal,
  ruUser,
  ruUsers,
  ruZap,
} from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';
import { trackSteps } from '../../pages/nav-step-track/step-track-data';

/**
 * The one panel slides and resizes from Products to Docs, swapping its content in the direction of
 * travel. It is driven by trigger clicks: setting `[value]` flips the chevron but shows no panel.
 */
@Component({
  selector: 'sc-nav-menu-preview',
  imports: [RuNavMenu, RuNavItem, RuNavContent, RuNavLink, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-nav-menu aria-label="Main">
      <ru-nav-item label="Products">
        <ng-template ruNavContent>
          <div class="grid">
            @for (p of products; track p.title) {
              <a ruNavLink>
                <ru-icon [icon]="p.icon" />
                <span class="text"><b>{{ p.title }}</b><small>{{ p.text }}</small></span>
              </a>
            }
          </div>
        </ng-template>
      </ru-nav-item>
      <ru-nav-item label="Docs">
        <ng-template ruNavContent>
          <div class="col">
            @for (d of docs; track d.title) {
              <a ruNavLink><ru-icon [icon]="d.icon" />{{ d.title }}</a>
            }
          </div>
        </ng-template>
      </ru-nav-item>
      <ru-nav-item label="Pricing" href="#" />
    </ru-nav-menu>
  `,
  styles: `
    :host { align-self: start; font-size: 13px; }
    .grid { display: grid; grid-template-columns: repeat(2, 168px); gap: 2px; }
    .col { display: grid; gap: 2px; width: 150px; }
    .text { display: grid; }
    small { color: var(--fg-2); font-size: 11px; }
  `,
})
export class NavMenuPreview {
  protected readonly products = [
    { title: 'Sites', text: 'Ship static pages', icon: ruLayers },
    { title: 'Functions', text: 'Code at the edge', icon: ruZap },
    { title: 'Storage', text: 'Files and blobs', icon: ruBox },
    { title: 'Terminal', text: 'A shell in the tab', icon: ruTerminal },
  ];
  protected readonly docs = [
    { title: 'Guides', icon: ruBookmark },
    { title: 'Reference', icon: ruFileText },
  ];
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private open: string | null = null;

  constructor() {
    previewLoop([null, 'Products', 'Docs', 'Products'].map((label) => () => this.show(label)));
  }

  private show(label: string | null): void {
    const target = label ?? this.open;
    if (target === null || (label !== null && label === this.open)) return;
    const triggers = [...this.host.querySelectorAll<HTMLElement>(".ru-nav-trigger")];
    // Not bubbling: the card around the preview is a link.
    triggers.find((t) => t.textContent?.trim() === target)?.dispatchEvent(new MouseEvent('click', { cancelable: true }));
    this.open = label;
  }
}

/** The sunken active item slides down the list, then the sidebar folds to its icon rail and back. */
@Component({
  selector: 'sc-sidebar-preview',
  imports: [RuSidebar, RuSidebarSection, RuSidebarItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-sidebar [collapsed]="collapsed()" mobile="rail" label="Workspace">
      <span ruSidebarHeader class="brand">Acme</span>
      <ru-sidebar-section>
        @for (i of items; track i.label) {
          <button ruSidebarItem [label]="i.label" [icon]="i.icon" [badge]="i.badge" [active]="active() === i.label"></button>
        }
      </ru-sidebar-section>
      <div ruSidebarMain class="main">
        <b>{{ active() }}</b>
        <span class="line" style="width: 80%"></span>
        <span class="line" style="width: 55%"></span>
        <span class="line" style="width: 68%"></span>
      </div>
    </ru-sidebar>
  `,
  styles: `
    :host { position: absolute; inset: 10px; }
    ru-sidebar { height: 100%; font-size: 13px; }
    .brand { font-weight: 650; }
    .main { display: grid; align-content: start; gap: 10px; padding: 14px; }
    .line { height: 6px; border-radius: 3px; background: var(--fg-3); opacity: 0.3; }
  `,
})
export class SidebarPreview {
  protected readonly items = [
    { label: 'Inbox', icon: ruInbox, badge: 4 },
    { label: 'Projects', icon: ruFolder, badge: undefined },
    { label: 'Team', icon: ruUsers, badge: undefined },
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
  imports: [RuTopBar, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #page class="page">
      <ru-top-bar [scrollTarget]="page">
        <b>Acme</b>
        <button ruIconButton size="sm" [icon]="search" aria-label="Search"></button>
      </ru-top-bar>
      @for (w of lines; track $index) {
        <span class="line" [style.width.%]="w"></span>
      }
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 0; }
    .page { display: grid; align-content: start; gap: 14px; height: 100%; padding: 0 14px 14px; box-sizing: border-box; overflow: hidden; font-size: 13px; }
    ru-top-bar { margin-bottom: 4px; }
    ru-top-bar button { margin-left: auto; }
    .line { height: 8px; border-radius: 4px; background: var(--fg-3); opacity: 0.3; }
  `,
})
export class TopBarPreview {
  protected readonly search = ruSearch;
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
  imports: [RuBreadcrumbs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-breadcrumbs [items]="crumbs()" />`,
  styles: ':host { font-size: 13px; }',
})
export class BreadcrumbsPreview {
  private readonly path: RuCrumb[] = [{ label: 'Home', icon: ruHouse }, { label: 'Ruby' }, { label: 'Docs' }, { label: 'Motion' }, { label: 'Blur' }];
  private readonly depth = signal(2);
  protected readonly crumbs = computed(() => this.path.slice(0, this.depth()));

  constructor() {
    previewLoop([2, 3, 4, 5, 3].map((d) => () => this.depth.set(d)));
  }
}

/** The current page slides along the tray; the ends fold into ellipses as it travels. */
@Component({
  selector: 'sc-pagination-preview',
  imports: [RuPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-pagination [pageCount]="12" [size]="5" [page]="page()" />`,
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
  imports: [RuStepper, RuStep],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-stepper [selectedIndex]="step()">
      @for (s of steps; track s.label) {
        <ru-step [label]="s.label"><p>{{ s.text }}</p></ru-step>
      }
    </ru-stepper>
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

/** Grooves fill one by one as setup steps get done. */
@Component({
  selector: 'sc-step-track-preview',
  imports: [RuStepTrack],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-step-track [steps]="steps()" aria-label="Setup steps" />`,
  styles: ':host { width: min(100%, 220px); }',
})
export class StepTrackPreview {
  private readonly done = signal(1);
  protected readonly steps = computed(() => trackSteps(this.done()));

  constructor() {
    previewLoop([1, 2, 3, 4, 0].map((n) => () => this.done.set(n)));
  }
}

/** The −1 pill slides behind the active icon along the bar. */
@Component({
  selector: 'sc-tab-bar-preview',
  imports: [RuTabBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-tab-bar [items]="items" [value]="tab()" />`,
  styles: ':host { width: min(100%, 260px); }',
})
export class TabBarPreview {
  protected readonly items: RuTabBarItem[] = [
    { value: 'home', label: 'Home', icon: ruHouse },
    { value: 'alerts', label: 'Alerts', icon: ruBell, badge: 3 },
    { value: 'me', label: 'Profile', icon: ruUser },
  ];
  protected readonly tab = signal('home');

  constructor() {
    previewLoop(['home', 'alerts', 'me', 'alerts'].map((v) => () => this.tab.set(v)));
  }
}

/** A short article scrolls; the ruby thumb follows the section passing the top third. */
@Component({
  selector: 'sc-toc-preview',
  imports: [RuToc],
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
    <ru-toc [items]="sections" [scrollRoot]="article" />
  `,
  styles: `
    :host { position: absolute; inset: 16px; display: grid; grid-template: minmax(0, 1fr) / 1fr auto; gap: 14px; font-size: 12px; }
    .article { display: grid; align-content: start; gap: 7px; overflow: hidden; padding-bottom: 120px; }
    .h { margin: 6px 0 0; font-weight: 650; color: var(--fg); }
    .line { height: 6px; border-radius: 3px; background: var(--fg-3); opacity: 0.3; }
    ru-toc { align-self: start; }
  `,
})
export class TocPreview {
  protected readonly sections: RuTocItem[] = [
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
