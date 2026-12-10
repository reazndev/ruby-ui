import { A11yModule } from '@angular/cdk/a11y';
import { Location, NgTemplateOutlet } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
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
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  RU_SPEEDS,
  RuAnimateHeight,
  RuButton,
  RuField,
  RuIcon,
  RuIconButton,
  RuInput,
  RuKbd,
  RuMotion,
  RuPopover,
  RuPopoverTrigger,
  RuSearch,
  RuSearchClear,
  RuSegmented,
  RuTheme,
  RuThemeMode,
  RuToggle,
  ruChevronRight,
  ruMenu,
  ruMonitor,
  ruMoon,
  ruPalette,
  ruSearch,
  ruSun,
} from '@reazndev/ruby-ui';
import { filter, map } from 'rxjs';
import { BROWSE_SEARCH_ID } from './browse/search-id';
import { isRecent } from './pages/changelog/changelog-data';
import { LATEST_CHANGES } from './pages/changelog/latest';
import { PAGES, PAGE_GROUPS, ShowcasePage } from './pages/registry';
import { SitePalette } from './site-palette/site-palette';
import { SitePaletteForm } from './site-palette/site-palette-form';

const COLLAPSED_KEY = 'sc-collapsed';
const NARROW = '(max-width: 760px)';

function loadCollapsed(): string[] {
  try {
    return JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function isEditable(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || !!target.closest('input, textarea, select'));
}

/** Showcase shell: a filterable sidebar of pages (a drawer on phones) and theme and motion controls. */
@Component({
  selector: 'ru-root',
  imports: [
    RouterOutlet,
    RouterLink,
    NgTemplateOutlet,
    RouterLinkActive,
    A11yModule,
    RuSegmented,
    RuToggle,
    RuIcon,
    RuIconButton,
    RuField,
    RuInput,
    RuSearch,
    RuSearchClear,
    RuKbd,
    RuAnimateHeight,
    RuButton,
    RuPopover,
    RuPopoverTrigger,
    SitePaletteForm,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss',
  host: {
    '[class.narrow]': 'narrow()',
    '[class.drawer-open]': 'drawerOpen()',
    '[class.home]': 'home()',
    '(document:keydown)': 'onKey($event)',
  },
  template: `
    <a class="skip" href="#sc-main" (click)="skipToContent($event)">Skip to content</a>
    @if (!home()) {
    <aside
      #side
      id="sc-side"
      class="side"
      [cdkTrapFocus]="drawerOpen()"
      [attr.role]="narrow() ? 'dialog' : null"
      [attr.aria-modal]="drawerOpen() || null"
      aria-label="Pages"
    >
      <a class="brand" routerLink="/">ruby-ui</a>
      <ru-field ruSearch class="filter">
        <ru-icon [icon]="searchIcon" />
        <input
          #filter
          ruInput
          type="search"
          placeholder="Filter"
          aria-label="Filter pages"
          [value]="query()"
          (input)="query.set($any($event.target).value)"
          (keydown.enter)="openFirstMatch()"
        />
        <button ruSearchClear (click)="query.set('')"></button>
        <ru-kbd keys="/" />
      </ru-field>

      <div class="groups">
        @for (group of shownGroups(); track group.name) {
          <nav class="group" [attr.aria-label]="group.name">
            <button
              class="group-head"
              type="button"
              [attr.aria-expanded]="isOpen(group.name)"
              (click)="toggleGroup(group.name)"
            >
              <ru-icon class="chevron" [icon]="chevron" />
              <span>{{ group.name }}</span>
              @if (!isOpen(group.name)) {
                <span class="count">{{ group.pages.length }}</span>
              }
            </button>
            <div class="links" ruAnimateHeight>
              @if (isOpen(group.name)) {
                @for (page of group.pages; track page.path) {
                  <a [routerLink]="'/' + page.path" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
                    {{ page.title }}
                    @if (recentChanges.has(page.path)) {
                      <span class="updated" aria-hidden="true"></span>
                      <span class="cdk-visually-hidden">, updated recently</span>
                    }
                  </a>
                }
              }
            </div>
          </nav>
        } @empty {
          <p class="none">No pages</p>
        }
      </div>

      @if (narrow()) {
        <div class="drawer-controls">
          <ng-container [ngTemplateOutlet]="speedControl" />
          <ng-container [ngTemplateOutlet]="themeControl" />
        </div>
      }
      <div class="side-links">
        <a href="sketch/index.html">Sketch</a>
        <a href="https://www.npmjs.com/package/@reazndev/ruby-ui" target="_blank" rel="noopener">npm</a>
      </div>
    </aside>
    }
    @if (drawerOpen()) {
      <button class="scrim" type="button" aria-label="Close navigation" tabindex="-1" (click)="drawerOpen.set(false)"></button>
    }

    <div class="main">
      <header class="bar">
        @if (home()) {
          <a class="bar-brand" routerLink="/">ruby-ui</a>
          <button class="search-hint" type="button" (click)="focusSearch()">
            <ru-icon [icon]="searchIcon" />
            <span>Search</span>
            <ru-kbd keys="/" />
          </button>
          @if (!narrow()) {
            <ng-container [ngTemplateOutlet]="speedControl" />
            <ng-container [ngTemplateOutlet]="themeControl" />
          }
          <a ruButton size="sm" variant="primary" [routerLink]="'/' + firstComponent">Components</a>
        } @else if (narrow()) {
          <button
            ruIconButton
            round
            [icon]="menuIcon"
            aria-label="Open navigation"
            aria-controls="sc-side"
            [attr.aria-expanded]="drawerOpen()"
            (click)="openDrawer()"
          ></button>
          <a class="bar-brand" routerLink="/">ruby-ui</a>
        } @else {
          <ng-container [ngTemplateOutlet]="speedControl" />
          <ng-container [ngTemplateOutlet]="themeControl" />
        }
        <button
          ruIconButton
          round
          [icon]="paletteIcon"
          aria-label="Colors from a site"
          [ruPopoverTrigger]="palettePanel"
          ruPopoverTriggerPlacement="bottom-end"
        ></button>
      </header>
      <main id="sc-main" class="content" tabindex="-1"><router-outlet /></main>
    </div>

    <ng-template #palettePanel>
      <ru-popover><sc-site-palette-form /></ru-popover>
    </ng-template>
    <ng-template #speedControl>
      <ru-segmented class="speed" [value]="motion.speed()" (valueChange)="setSpeed($event)" aria-label="Motion speed">
        @for (s of speeds; track s.name; let i = $index) {
          <button [ruToggle]="i">{{ s.name }}</button>
        }
      </ru-segmented>
    </ng-template>
    <ng-template #themeControl>
      <ru-segmented [value]="theme.mode()" (valueChange)="setMode($event)" aria-label="Theme">
        @for (m of modes; track m.value) {
          <button [ruToggle]="m.value" [attr.aria-label]="m.label" [title]="m.label"><ru-icon [icon]="m.icon" /></button>
        }
      </ru-segmented>
    </ng-template>
  `,
})
export class App {
  protected readonly motion = inject(RuMotion);
  protected readonly theme = inject(RuTheme);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);

  protected readonly speeds = RU_SPEEDS;
  protected readonly modes = [
    { value: 'system', label: 'System', icon: ruMonitor },
    { value: 'light', label: 'Light', icon: ruSun },
    { value: 'dark', label: 'Dark', icon: ruMoon },
  ] as const;
  protected readonly searchIcon = ruSearch;
  protected readonly chevron = ruChevronRight;
  protected readonly menuIcon = ruMenu;
  protected readonly paletteIcon = ruPalette;

  private readonly groups = PAGE_GROUPS.map((name) => ({ name, pages: PAGES.filter((p) => p.group === name) })).filter(
    (g) => g.pages.length,
  );

  /** Pages with a changelog entry from the last two weeks get a dot in the sidebar. */
  protected readonly recentChanges = new Set(
    Object.entries(LATEST_CHANGES)
      .filter(([, change]) => isRecent(change.date))
      .map(([path]) => path),
  );

  protected readonly query = signal('');
  private readonly collapsed = signal<string[]>(loadCollapsed());
  protected readonly drawerOpen = signal(false);
  /** The browse page runs full width with a slim bar; every other page sits in the sidebar shell. */
  protected readonly home = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.path() === ''),
    ),
    { initialValue: inject(Location).path().split(/[?#]/)[0] === '' },
  );
  protected readonly firstComponent = PAGES.find((p) => p.group === 'Actions')?.path ?? '';
  protected readonly narrow = toSignal(inject(BreakpointObserver).observe(NARROW).pipe(map((s) => s.matches)), {
    initialValue: false,
  });

  /** Groups whose name or page titles match the filter, holding only the matching pages. */
  protected readonly shownGroups = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.groups;
    return this.groups
      .map((g) => (g.name.toLowerCase().includes(q) ? g : { ...g, pages: g.pages.filter((p) => p.title.toLowerCase().includes(q)) }))
      .filter((g) => g.pages.length);
  });

  private readonly side = viewChild<ElementRef<HTMLElement>>('side');
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filter');

  constructor() {
    // Created at start so a palette picked on an earlier visit applies before the popover opens.
    inject(SitePalette);
    effect(() => !this.narrow() && this.drawerOpen.set(false));

    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.drawerOpen.set(false);
      this.revealActive();
    });
  }

  protected isOpen(name: string): boolean {
    return !!this.query().trim() || !this.collapsed().includes(name);
  }

  protected toggleGroup(name: string): void {
    if (this.query().trim()) return;
    this.setCollapsed(this.collapsed().includes(name) ? this.collapsed().filter((n) => n !== name) : [...this.collapsed(), name]);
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
    const page = this.shownGroups()[0]?.pages[0];
    if (!page) return;
    this.query.set('');
    void this.router.navigateByUrl('/' + page.path);
  }

  protected openDrawer(): void {
    this.drawerOpen.set(true);
    afterNextRender(() => this.filterInput()?.nativeElement.focus(), { injector: this.injector });
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.drawerOpen()) {
      this.drawerOpen.set(false);
    } else if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !isEditable(event.target)) {
      event.preventDefault();
      if (this.home()) return this.focusSearch();
      if (this.narrow()) this.drawerOpen.set(true);
      this.filterInput()?.nativeElement.focus();
    }
  }

  /** The router owns the URL, so the skip link moves focus itself instead of changing the hash. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    document.getElementById('sc-main')?.focus();
  }

  /** Focuses the browse page's search field (it owns the id). */
  protected focusSearch(): void {
    const search = document.getElementById(BROWSE_SEARCH_ID);
    search?.scrollIntoView({ block: 'center', behavior: this.motion.instant() ? 'auto' : 'smooth' });
    search?.focus({ preventScroll: true });
  }

  private path(): string {
    return this.router.url.split(/[?#]/)[0].slice(1);
  }

  protected setSpeed(value: unknown): void {
    if (typeof value === 'number') this.motion.setSpeed(value);
  }

  protected setMode(value: unknown): void {
    if (value) this.theme.mode.set(value as RuThemeMode);
  }

  /** Expands the active page's group and scrolls its link into view in the sidebar. */
  private revealActive(): void {
    const path = this.path();
    const group = PAGES.find((p: ShowcasePage) => p.path === path)?.group;
    if (group && this.collapsed().includes(group)) this.setCollapsed(this.collapsed().filter((n) => n !== group));
    afterNextRender(() => this.side()?.nativeElement.querySelector('a.active')?.scrollIntoView({ block: 'nearest' }), {
      injector: this.injector,
    });
  }
}
