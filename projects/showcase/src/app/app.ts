import { NgTemplateOutlet, ViewportScroller } from '@angular/common';
import {
  afterNextRender,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { RUBY_SPEEDS, RubyConfig, RubyInteractive, RubyMotion, RubyShape } from '@reazndev/ruby-ui';
import { RubyCopyButton } from '@reazndev/ruby-ui/copy-button';
import { RubyKbd, RubySearchImports } from '@reazndev/ruby-ui/fields';
import { RubyIconButton } from '@reazndev/ruby-ui/icon-button';
import { RubyIcon, rubyMenu, rubyPalette, rubySearch } from '@reazndev/ruby-ui/icons';
import { RubyScrollFade } from '@reazndev/ruby-ui/layout';
import { RubyPopoverImports } from '@reazndev/ruby-ui/overlays';
import { RubyThemeToggle } from '@reazndev/ruby-ui/patterns';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { RubySegmentedImports } from '@reazndev/ruby-ui/segmented-control';
import { RubyBreakpoints } from '@reazndev/ruby-ui/services';
import { RubySidebar, RubySidebarImports } from '@reazndev/ruby-ui/sidebar';
import { filter } from 'rxjs';

import { BrowseState } from './browse/browse-state';
import { DocContent } from './kit/doc-content';
import {
  catalogPages,
  COLLECTIONS,
  FAMILY_BY_PATH,
  sectionEntries,
  type SidebarEntry,
} from './pages/catalog';
import { parseAppearance, saveAppearance, withStorage } from './preferences';
import { SitePalette } from './site-palette/site-palette';
import { SitePaletteForm } from './site-palette/site-palette-form';

const COLLAPSED_KEY = 'sc-collapsed-collections';
const CATEGORY_KEY = 'sc-category-open';

/** Categories the reader folded or opened by hand; the rest follow the current page. */
function loadCategoryChoices(): Record<string, boolean> {
  const value: unknown = withStorage((storage): unknown =>
    JSON.parse(storage.getItem(CATEGORY_KEY) ?? 'null'),
  );
  if (typeof value !== 'object' || value === null) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, boolean] => typeof entry[1] === 'boolean',
    ),
  );
}

function loadCollapsed(): string[] {
  const value: unknown = withStorage((storage): unknown =>
    JSON.parse(storage.getItem(COLLAPSED_KEY) ?? 'null'),
  );
  if (Array.isArray(value) && value.every((item: unknown) => typeof item === 'string')) {
    return value;
  }
  return [...COLLECTIONS.filter((name) => name !== 'Core'), 'Foundations'];
}

function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || !!target.closest('input, textarea, select'))
  );
}

/** Showcase shell: the library sidebar with a filterable list of pages (a drawer on phones), and appearance, theme and motion controls. */
@Component({
  selector: 'ruby-root',
  imports: [
    RouterOutlet,
    RouterLink,
    NgTemplateOutlet,
    RubySidebarImports,
    RubyCopyButton,
    RubyScrollFade,
    RubySegmentedImports,
    RubySelect,
    RubyThemeToggle,
    RubyIcon,
    RubyIconButton,
    RubySearchImports,
    RubyInteractive,
    RubyShape,
    RubyKbd,
    RubyPopoverImports,
    SitePaletteForm,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss',
  host: {
    '[class.narrow]': 'narrow()',
    '[class.home]': 'home()',
    '(document:keydown)': 'onKey($event)',
  },
  template: `
    <a
      class="skip"
      href="#sc-main"
      (click)="skipToContent($event)"
      >Skip to content</a
    >
    <ruby-sidebar
      class="shell"
      label="Pages"
      [collapsible]="false"
      [(open)]="drawerOpen"
    >
      <a
        rubySidebarHeader
        class="brand"
        routerLink="/"
        ><ng-container [ngTemplateOutlet]="wordmark"
      /></a>
      <ng-container rubySidebarTop>
        @if (!home() || !narrow()) {
          <ng-container [ngTemplateOutlet]="search" />
        }
      </ng-container>

      @for (group of shownGroups(); track group.name) {
        <ruby-sidebar-section
          [label]="group.name"
          [open]="isOpen(group.name)"
          (openChange)="setGroupOpen(group.name, $event)"
        >
          @for (
            entry of group.entries;
            track entry.kind === 'page' ? entry.page.path : entry.name
          ) {
            @if (entry.kind === 'category') {
              <ruby-sidebar-group
                [open]="isCategoryOpen(entry.name)"
                (openChange)="setCategoryOpen(entry.name, $event)"
              >
                <button
                  rubySidebarItem
                  type="button"
                  [label]="entry.name"
                  [icon]="entry.icon"
                ></button>
                @for (page of entry.pages; track page.path) {
                  <a
                    rubySidebarItem
                    [routerLink]="'/' + page.path"
                    [label]="page.title"
                    [active]="page.path === family()?.page?.path"
                  ></a>
                }
              </ruby-sidebar-group>
            } @else {
              <a
                rubySidebarItem
                [routerLink]="'/' + entry.page.path"
                [label]="entry.page.title"
                [icon]="entry.icon"
                [active]="
                  entry.page.path === (filteringSidebar() ? current() : family()?.page?.path)
                "
              ></a>
            }
          }
        </ruby-sidebar-section>
      } @empty {
        <p class="none">No pages</p>
      }

      <div
        rubySidebarFooter
        class="footer"
      >
        <div class="side-controls">
          @defer (on immediate) {
            <ng-container [ngTemplateOutlet]="appearance" />
            <ruby-select
              class="side-speed"
              label="Motion speed"
              [options]="speeds"
              [value]="motion.speed()"
              (valueChange)="setSpeed($event)"
              placement="top-start"
              aria-label="Motion speed"
            />
            <div class="side-row">
              <button
                class="side-field"
                type="button"
                rubyShape
                data-layer="-1"
                rubyInteractive
                [rubyPopoverTrigger]="palettePanel"
                rubyPopoverTriggerPlacement="top-start"
                [attr.aria-label]="siteDomain() ? 'Site colors from ' + siteDomain() : null"
              >
                <ruby-icon [icon]="paletteIcon" />
                <span class="ruby-truncate">{{ siteDomain() ?? "Try your site's colors" }}</span>
              </button>
              <button
                rubyThemeToggle
                title="Dark theme"
              ></button>
            </div>
            <ng-template #palettePanel>
              <ruby-popover><sc-site-palette-form /></ruby-popover>
            </ng-template>
          } @placeholder {
            <span
              class="side-controls-space"
              aria-hidden="true"
            ></span>
          }
          <div class="side-links">
            @for (link of links; track link.href) {
              <a
                class="side-field"
                [href]="link.href"
                target="_blank"
                rel="noopener"
                rubyShape
                data-layer="-1"
                rubyInteractive
              >
                <svg
                  class="brand-icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  [style.color]="link.color"
                >
                  <path [attr.d]="link.path" />
                </svg>
                <span>{{ link.label }}</span>
              </a>
            }
          </div>
        </div>
      </div>

      @if (showBar()) {
        <header
          rubySidebarBar
          class="bar"
        >
          <div class="bar-inner">
            @if (narrow()) {
              <button
                rubyIconButton
                round
                rubySidebarTrigger
                [icon]="menuIcon"
                aria-label="Open navigation"
                [attr.aria-expanded]="drawerOpen()"
              ></button>
              <a
                class="brand"
                routerLink="/"
                ><ng-container [ngTemplateOutlet]="wordmark"
              /></a>
              @if (home()) {
                <ng-container [ngTemplateOutlet]="search" />
              }
            } @else {
              <ng-container [ngTemplateOutlet]="variants" />
            }
            @if (docs.canCopy()) {
              <!-- Reset the copied state when switching components. -->
              @for (page of [docs.page()]; track page?.path) {
                <button
                  rubyCopyButton
                  class="copy-ai"
                  [value]="docs.forAI()"
                  [disabled]="!docs.forAI()"
                  announce="Copied documentation for AI"
                  >Copy for AI</button
                >
              }
            }
          </div>
        </header>
      }
      <div
        rubySidebarMain
        class="main"
      >
        <main
          id="sc-main"
          class="content"
          tabindex="-1"
        >
          @if (narrow()) {
            <ng-container [ngTemplateOutlet]="variants" />
          }
          <router-outlet (activate)="pages.tick()" />
        </main>
      </div>
    </ruby-sidebar>

    <ng-template #wordmark>
      <img
        src="favicon.png"
        width="20"
        height="20"
        alt=""
      />
      ruby-ui
    </ng-template>

    <ng-template #search>
      <ruby-field
        rubySearch
        class="filter"
      >
        <ruby-icon [icon]="searchIcon" />
        <input
          #filter
          rubyInput
          type="search"
          placeholder="Search"
          aria-label="Search pages"
          [value]="query()"
          (input)="filterPages($any($event.target).value)"
          (keydown.enter)="openFirstMatch()"
        />
        <button
          rubySearchClear
          (click)="filterPages('')"
        ></button>
        <ruby-kbd keys="/" />
      </ruby-field>
    </ng-template>

    <!-- Declare outside the sidebar so arrow keys stay in this horizontal group. -->
    <ng-template #appearance>
      <ruby-segmented
        class="side-appearance"
        [value]="config.appearance()"
        (valueChange)="setAppearance($event)"
        aria-label="Appearance"
      >
        <button rubyToggle="base">Base</button>
        <button rubyToggle="ruby">Ruby</button>
      </ruby-segmented>
    </ng-template>

    <ng-template #variants>
      @if (family(); as active) {
        @if (active.demos.length > 1) {
          <div
            class="variants"
            rubyScrollFade
          >
            <ruby-segmented
              [value]="current()"
              (valueChange)="openDemo($event)"
              aria-label="Related demos"
            >
              @for (demo of active.demos; track demo.path) {
                <button [rubyToggle]="demo.path">{{ demo.title }}</button>
              }
            </ruby-segmented>
          </div>
        }
      }
    </ng-template>
  `,
})
export class App {
  protected readonly config = inject(RubyConfig);
  protected readonly motion = inject(RubyMotion);
  // Created at start so a palette picked on an earlier visit applies before the popover opens.
  protected readonly siteDomain = inject(SitePalette).domain;
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  /** Renders a page the moment the router creates it. Angular's own render can come after the browser has drawn a frame of the page without its text. */
  protected readonly pages = inject(ApplicationRef);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly speeds: Array<RubyPickOption<number>> = RUBY_SPEEDS.map((s, i) => ({
    value: i,
    label: s.name,
  }));
  protected readonly searchIcon = rubySearch;
  protected readonly menuIcon = rubyMenu;
  protected readonly paletteIcon = rubyPalette;
  // Brand marks from Simple Icons (CC0). GitHub's own near-black would vanish on the dark ground.
  protected readonly links = [
    {
      label: 'GitHub',
      href: 'https://github.com/reazndev/ruby-ui',
      color: 'var(--fg)',
      path: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
    },
    {
      label: 'npm',
      href: 'https://www.npmjs.com/package/@reazndev/ruby-ui',
      color: '#cb3837',
      path: 'M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z',
    },
  ];

  private readonly browse = inject(BrowseState);
  protected readonly query = this.browse.query;
  private readonly collapsed = signal<string[]>(loadCollapsed());
  private readonly categoryChoices = signal(loadCategoryChoices());
  protected readonly drawerOpen = signal(false);
  protected readonly docs = inject(DocContent);
  protected readonly current = this.docs.current;
  protected readonly home = computed(() => this.current() === '');
  protected readonly family = computed(() => FAMILY_BY_PATH.get(this.current().split('/')[0]));
  protected readonly showBar = computed(
    () =>
      this.narrow() ||
      this.docs.canCopy() ||
      (this.docs.needsReference() && this.docs.reference.isLoading()) ||
      (this.family()?.demos.length ?? 0) > 1,
  );
  protected readonly narrow = inject(RubyBreakpoints).isNarrowShell;

  // On narrow Home the filter is outside the drawer, so it only filters the gallery.
  protected readonly filteringSidebar = computed(
    () => this.query().trim() !== '' && !(this.home() && this.narrow()),
  );
  protected readonly shownGroups = computed(() => {
    const searching = this.filteringSidebar();
    const items = searching ? this.browse.matches() : catalogPages('');
    const groups = searching
      ? [...new Set(items.map((item) => item.collection))]
      : ['Start', 'Foundations', ...COLLECTIONS];
    return groups
      .map((name) => {
        const pages = items.filter((item) => item.collection === name).map((item) => item.page);
        // Results keep their score order, so they stay one flat list.
        const entries = searching
          ? pages.map((page): SidebarEntry => ({ kind: 'page', page }))
          : sectionEntries(name, pages);
        return { name, pages, entries };
      })
      .filter((group) => group.pages.length > 0);
  });

  private readonly sidebar = viewChild(RubySidebar);
  private readonly scroller = inject(ViewportScroller);
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filter');

  constructor() {
    // Router fragment jumps bypass the document's scroll padding.
    this.scroller.setOffset(() => {
      const root = this.host.ownerDocument.documentElement;
      // Only phones scroll the window under the bar; on wide screens the panel scrolls below it.
      const padding =
        this.showBar() && this.narrow() ? parseFloat(getComputedStyle(root).scrollPaddingTop) : 0;
      return [0, Number.isNaN(padding) ? 0 : padding];
    });
    effect(() => !this.narrow() && this.drawerOpen.set(false));
    // Before the first render, so the sidebar doesn't fold open under the reader after it.
    this.openActiveGroup();

    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.drawerOpen.set(false);
      this.revealActive();
    });
  }

  protected openDemo(path: string | null): void {
    if (path !== null && path !== '') {
      this.router.navigateByUrl('/' + path).catch(reportError);
    }
  }

  /** While filtering every matching group shows open. */
  protected isOpen(name: string): boolean {
    return this.filteringSidebar() || !this.collapsed().includes(name);
  }

  protected setGroupOpen(name: string, open: boolean): void {
    const others = this.collapsed().filter((n) => n !== name);
    this.setCollapsed(open ? others : [...others, name]);
  }

  /** Only the current page's category starts open; a fold or open by hand is remembered. */
  protected isCategoryOpen(name: string): boolean {
    return this.categoryChoices()[name] ?? name === this.family()?.page.group;
  }

  protected setCategoryOpen(name: string, open: boolean): void {
    this.setCategoryChoices({ ...this.categoryChoices(), [name]: open });
  }

  private setCategoryChoices(choices: Record<string, boolean>): void {
    this.categoryChoices.set(choices);
    withStorage((storage) => storage.setItem(CATEGORY_KEY, JSON.stringify(choices)));
  }

  private setCollapsed(names: string[]): void {
    this.collapsed.set(names);
    withStorage((storage) => storage.setItem(COLLAPSED_KEY, JSON.stringify(names)));
  }

  protected openFirstMatch(): void {
    const page = this.home() ? this.browse.pages().at(0) : this.shownGroups().at(0)?.pages.at(0);
    if (!page) {
      return;
    }
    if (!this.home()) {
      this.query.set('');
    }
    this.drawerOpen.set(false);
    this.router
      .navigateByUrl('/' + page.path)
      .then(() => {
        this.host.querySelector<HTMLElement>('#sc-main')?.focus({ preventScroll: true });
      })
      .catch(reportError);
  }

  protected onKey(event: KeyboardEvent): void {
    if (
      event.key !== '/' ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      isEditable(event.target)
    ) {
      return;
    }
    event.preventDefault();
    const focus = () => {
      const input = this.filterInput()?.nativeElement;
      input?.focus({ preventScroll: true });
      input?.select();
    };
    if (!this.narrow()) {
      focus();
      return;
    }
    this.prepareMobileSearch();
    afterNextRender(focus, { injector: this.injector });
  }

  private prepareMobileSearch(): void {
    // Home keeps search in the bar. Wait for the drawer to restore focus before moving it.
    const trigger = this.host.querySelector<HTMLButtonElement>('[rubySidebarTrigger]');
    if (!this.home() && !this.drawerOpen()) {
      if (this.host.ownerDocument.activeElement === this.host.ownerDocument.body) {
        trigger?.focus({ preventScroll: true });
      }
      this.sidebar()?.setOpen(true);
    } else if (this.home()) {
      this.sidebar()?.setOpen(false);
    }
  }

  /** The router owns the URL, so the skip link moves focus itself instead of changing the hash. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    document.getElementById('sc-main')?.focus();
  }

  protected filterPages(query: string): void {
    this.query.set(query);
    if (this.home()) {
      this.scroller.scrollToPosition([0, 0]);
    }
  }

  protected setAppearance(value: unknown): void {
    const appearance = parseAppearance(value);
    if (appearance === null) {
      return;
    }
    this.config.setAppearance(appearance);
    saveAppearance(appearance);
  }

  protected setSpeed(value: unknown): void {
    if (typeof value === 'number') {
      this.motion.setSpeed(value);
    }
  }

  private openActiveGroup(): void {
    const group = this.family()?.collection;
    if (group !== undefined && this.collapsed().includes(group)) {
      this.setGroupOpen(group, true);
    }
  }

  /** Expands the active page's group and scrolls its link into view in the sidebar. */
  private revealActive(): void {
    this.openActiveGroup();
    const category = this.family()?.page.group;
    if (category !== undefined && this.categoryChoices()[category] === false) {
      this.setCategoryChoices(
        Object.fromEntries(
          Object.entries(this.categoryChoices()).filter(([name]) => name !== category),
        ),
      );
    }
    afterNextRender(
      () => {
        this.host
          .querySelector('.ruby-side-item[data-active]')
          ?.scrollIntoView({ block: 'nearest' });
        const strip = this.host.querySelector<HTMLElement>('.variants');
        const selected = strip?.querySelector<HTMLElement>('[data-selected]');
        if (strip && selected) {
          const item = selected.getBoundingClientRect();
          const box = strip.getBoundingClientRect();
          if (item.left < box.left || item.right > box.right) {
            strip.scrollLeft += item.left - box.left - (box.width - item.width) / 2;
          }
        }
      },
      { injector: this.injector },
    );
  }
}
