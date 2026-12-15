import { NgTemplateOutlet, ViewportScroller } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import {
  RUBY_SPEEDS,
  RubyInteractive,
  RubyShape,
  RubyMotion,
  RubyTheme,
  RubyThemeMode,
} from '@reazndev/ruby-ui';
import { RubyCopyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySegmentedImports } from '@reazndev/ruby-ui/choice';
import { RubySearchImports, RubyKbd } from '@reazndev/ruby-ui/fields';
import {
  RubyIcon,
  rubyMenu,
  rubyMoon,
  rubyPalette,
  rubySearch,
  rubySun,
} from '@reazndev/ruby-ui/icons';
import { RubyScrollFade } from '@reazndev/ruby-ui/layout';
import { RubySidebarImports, RubySidebar } from '@reazndev/ruby-ui/navigation';
import { RubyPopoverImports } from '@reazndev/ruby-ui/overlays';
import { RubyBreakpoints } from '@reazndev/ruby-ui/services';
import { filter } from 'rxjs';
import { BrowseState } from './browse/browse-state';
import { DocContent } from './kit/doc-content';
import { COLLECTIONS, FAMILY_BY_PATH, PAGE_BY_PATH, Section, sectionOf, sidebarPages } from './pages/catalog';
import { SECTIONS, ShowcasePage } from './pages/registry';
import { SitePalette } from './site-palette/site-palette';
import { SitePaletteForm } from './site-palette/site-palette-form';

const COLLAPSED_KEY = 'sc-collapsed-sections';

function loadCollapsed(): string[] {
  try {
    const saved = localStorage.getItem(COLLAPSED_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return COLLECTIONS.filter((name) => name !== 'Core');
}

function byTitle(pages: ShowcasePage[]): ShowcasePage[] {
  return [...pages].sort((a, b) => a.title.localeCompare(b.title));
}

function isEditable(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || !!target.closest('input, textarea, select'));
}

/** Showcase shell: the library sidebar with a filterable list of pages (a drawer on phones), and theme and motion controls. */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector -- index.html mounts <ruby-root>
  selector: 'ruby-root',
  imports: [
    RouterOutlet,
    RouterLink,
    NgTemplateOutlet,
    RubySidebarImports,
    RubyCopyButton,
    RubyScrollFade,
    RubySegmentedImports,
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
    <a class="skip" href="#sc-main" (click)="skipToContent($event)">Skip to content</a>
    <ruby-sidebar
      class="shell"
      label="Pages"
      [collapsible]="false"
      [(open)]="drawerOpen">
      <a rubySidebarHeader class="brand" routerLink="/"><ng-container [ngTemplateOutlet]="wordmark" /></a>
      <ng-container rubySidebarTop>
        @if (!home() || !narrow()) {
          <ng-container [ngTemplateOutlet]="search" />
        }
      </ng-container>

      @for (group of shownGroups(); track group.name) {
        <ruby-sidebar-section [label]="group.name" [open]="isOpen(group.name)" (openChange)="setGroupOpen(group.name, $event)">
          @for (sub of group.subsections; track sub.name) {
            <ruby-sidebar-section [label]="sub.label" [open]="isOpen(sub.name)" (openChange)="setGroupOpen(sub.name, $event)">
              @for (page of sub.pages; track page.path) {
                <a
                  rubySidebarItem
                  [routerLink]="'/' + page.path"
                  [label]="page.title"
                  [active]="page.path === currentPath()"
                ></a>
              }
            </ruby-sidebar-section>
          }
        </ruby-sidebar-section>
      } @empty {
        <p class="none">No pages</p>
      }

      <div rubySidebarFooter class="footer">
        <div class="side-controls">
          <ruby-segmented [value]="motion.speed()" (valueChange)="setSpeed($event)" aria-label="Motion speed">
            @for (s of speeds; track s.name; let i = $index) {
              <button [rubyToggle]="i">{{ s.name }}</button>
            }
          </ruby-segmented>
          <ruby-segmented [value]="theme.mode()" (valueChange)="setMode($event)" aria-label="Theme">
            @for (m of modes; track m.value) {
              <button [rubyToggle]="m.value" [attr.aria-label]="m.label" [title]="m.label"><ruby-icon [icon]="m.icon" /></button>
            }
          </ruby-segmented>
          <button
            class="palette-field"
            type="button"
            rubyShape
            data-layer="-1"
            rubyInteractive
            [rubyPopoverTrigger]="palettePanel"
            rubyPopoverTriggerPlacement="top-start"
          >
            <ruby-icon [icon]="paletteIcon" />
            <span>Try your site's colors</span>
          </button>
        </div>
        <div class="side-links">
          <a href="https://www.npmjs.com/package/@reazndev/ruby-ui" target="_blank" rel="noopener">npm</a>
        </div>
      </div>

      @if (showBar()) {
        <header rubySidebarBar class="bar">
          <div class="bar-inner">
            @if (narrow()) {
              <button
                rubyIconButton
                round
                rubySidebarTrigger
                [icon]="menuIcon"
                aria-label="Open navigation"
                [attr.aria-expanded]="drawerOpen()"></button>
              <a class="brand" routerLink="/"><ng-container [ngTemplateOutlet]="wordmark" /></a>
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
                  announce="Copied documentation for AI">Copy for AI</button>
              }
            }
          </div>
        </header>
      }
      <div rubySidebarMain class="main">
        <main id="sc-main" class="content" tabindex="-1">
          @if (narrow()) {
            <ng-container [ngTemplateOutlet]="variants" />
          }
          <router-outlet />
        </main>
      </div>
    </ruby-sidebar>

    <ng-template #wordmark>
      <img
        src="favicon.png"
        width="20"
        height="20"
        alt="" />
      ruby-ui
    </ng-template>

    <ng-template #search>
      <ruby-field rubySearch class="filter">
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
        <button rubySearchClear (click)="filterPages('')"></button>
        <ruby-kbd keys="/" />
      </ruby-field>
    </ng-template>

    <ng-template #palettePanel>
      <ruby-popover><sc-site-palette-form /></ruby-popover>
    </ng-template>

    <ng-template #variants>
      @if (family(); as active) {
        @if (active.demos.length > 1) {
          <div class="variants" rubyScrollFade>
            <ruby-segmented [value]="current()" (valueChange)="openDemo($event)" aria-label="Related demos">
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
  protected readonly motion = inject(RubyMotion);
  protected readonly theme = inject(RubyTheme);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  protected readonly speeds = RUBY_SPEEDS;
  protected readonly modes = [
    { value: 'light', label: 'Light', icon: rubySun },
    { value: 'dark', label: 'Dark', icon: rubyMoon },
  ] as const;
  protected readonly searchIcon = rubySearch;
  protected readonly menuIcon = rubyMenu;
  protected readonly paletteIcon = rubyPalette;

  private readonly browse = inject(BrowseState);
  protected readonly query = this.browse.query;
  private readonly collapsed = signal<string[]>(loadCollapsed());
  protected readonly drawerOpen = signal(false);
  protected readonly docs = inject(DocContent);
  protected readonly current = this.docs.current;
  protected readonly home = computed(() => this.current() === '');
  protected readonly currentPath = computed(() => this.current().split('/')[0]);
  protected readonly family = computed(() => FAMILY_BY_PATH.get(this.currentPath()));
  protected readonly showBar = computed(() =>
    this.narrow() || this.docs.canCopy() || this.docs.reference.isLoading() || (this.family()?.demos.length ?? 0) > 1,
  );
  protected readonly narrow = inject(RubyBreakpoints).isNarrowShell;

  // On narrow Home the filter is outside the drawer, so it only filters the gallery.
  protected readonly filteringSidebar = computed(() => !!this.query().trim() && !(this.home() && this.narrow()));
  protected readonly shownGroups = computed(() => {
    const searching = this.filteringSidebar();
    const items = sidebarPages(searching ? this.query() : '');
    const names = searching ? [...new Set(items.map((item) => item.collection))] : Object.keys(SECTIONS) as Section[];
    return names.map((name) => {
      const pages = items.filter((item) => item.collection === name).map((item) => item.page);
      const groups: readonly string[] = SECTIONS[name];
      // Search results keep their ranking; a section of one group lists its pages without a sub-heading.
      const subsections = searching || groups.length === 1
        ? [{ name, label: undefined, pages: name === 'Start' || searching ? pages : byTitle(pages) }]
        : groups.map((group) => ({ name: group, label: group, pages: byTitle(pages.filter((page) => page.group === group)) }));
      return { name, subsections: subsections.filter((sub) => sub.pages.length) };
    }).filter((section) => section.subsections.length);
  });

  protected openDemo(path: string | null): void {
    if (path) void this.router.navigateByUrl('/' + path);
  }

  private readonly sidebar = viewChild(RubySidebar);
  private readonly scroller = inject(ViewportScroller);
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filter');

  constructor() {
    // Created at start so a palette picked on an earlier visit applies before the popover opens.
    inject(SitePalette);
    // Router fragment jumps bypass the document's scroll padding.
    this.scroller.setOffset(() => {
      const root = this.host.ownerDocument.documentElement;
      // Only phones scroll the window under the bar; on wide screens the panel scrolls below it.
      return [0, this.showBar() && this.narrow() ? parseFloat(getComputedStyle(root).scrollPaddingTop) || 0 : 0];
    });
    effect(() => !this.narrow() && this.drawerOpen.set(false));

    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.drawerOpen.set(false);
      this.revealActive();
    });
  }

  /** While filtering every matching group shows open. */
  protected isOpen(name: string): boolean {
    return this.filteringSidebar() || !this.collapsed().includes(name);
  }

  protected setGroupOpen(name: string, open: boolean): void {
    const others = this.collapsed().filter((n) => n !== name);
    this.setCollapsed(open ? others : [...others, name]);
  }

  private setCollapsed(names: string[]): void {
    this.collapsed.set(names);
    try {
      localStorage.setItem(COLLAPSED_KEY, JSON.stringify(names));
    } catch {
      // Storage blocked: collapse state lasts for this visit only.
    }
  }

  protected openFirstMatch(): void {
    const page = this.home() ? this.browse.pages()[0] : this.shownGroups()[0]?.subsections[0].pages[0];
    if (!page) return;
    if (!this.home()) this.query.set('');
    this.drawerOpen.set(false);
    void this.router.navigateByUrl('/' + page.path).then(() => {
      this.host.querySelector<HTMLElement>('#sc-main')?.focus({ preventScroll: true });
    });
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || isEditable(event.target)) return;
    event.preventDefault();
    const focus = () => {
      const input = this.filterInput()?.nativeElement;
      input?.focus();
      input?.select();
    };
    if (!this.narrow()) return focus();
    // Home keeps search in the bar. Wait for the drawer to restore focus before moving it.
    this.sidebar()?.setOpen(!this.home());
    setTimeout(focus);
  }

  /** The router owns the URL, so the skip link moves focus itself instead of changing the hash. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    document.getElementById('sc-main')?.focus();
  }

  protected filterPages(query: string): void {
    this.query.set(query);
    if (this.home()) this.scroller.scrollToPosition([0, 0]);
  }

  protected setSpeed(value: unknown): void {
    if (typeof value === 'number') this.motion.setSpeed(value);
  }

  protected setMode(value: unknown): void {
    if (value) this.theme.mode.set(value as RubyThemeMode);
  }

  /** Expands the active page's group and scrolls its link into view in the sidebar. */
  private revealActive(): void {
    const page = PAGE_BY_PATH.get(this.currentPath());
    const hiding: string[] = page ? [sectionOf(page), page.group] : [];
    if (hiding.some((name) => this.collapsed().includes(name))) this.setCollapsed(this.collapsed().filter((name) => !hiding.includes(name)));
    afterNextRender(() => {
      this.host.querySelector('.ruby-side-item[data-active]')?.scrollIntoView({ block: 'nearest' });
      const strip = this.host.querySelector<HTMLElement>('.variants');
      const selected = strip?.querySelector<HTMLElement>('[data-selected]');
      if (strip && selected) {
        const item = selected.getBoundingClientRect();
        const box = strip.getBoundingClientRect();
        if (item.left < box.left || item.right > box.right) {
          strip.scrollLeft += item.left - box.left - (box.width - item.width) / 2;
        }
      }
    }, { injector: this.injector });
  }
}
