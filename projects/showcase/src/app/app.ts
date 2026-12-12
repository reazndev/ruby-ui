import { Location, NgTemplateOutlet } from '@angular/common';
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
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import {
  RU_SIDEBAR,
  RU_SPEEDS,
  RuBreakpoints,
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
  RuScrollFade,
  RuSegmented,
  RuSidebar,
  RuTheme,
  RuThemeMode,
  RuToggle,
  ruMenu,
  ruMonitor,
  ruMoon,
  ruPalette,
  ruSearch,
  ruSun,
} from '@reazndev/ruby-ui';
import { filter, map } from 'rxjs';
import { BrowseState } from './browse/browse-state';
import { isRecent } from './pages/changelog/changelog-data';
import { LATEST_CHANGES } from './pages/changelog/latest';
import { COLLECTIONS, FAMILY_BY_PATH } from './pages/catalog';
import { SitePalette } from './site-palette/site-palette';
import { SitePaletteForm } from './site-palette/site-palette-form';

const COLLAPSED_KEY = 'sc-collapsed-collections';

function loadCollapsed(): string[] {
  try {
    const saved = localStorage.getItem(COLLAPSED_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return [...COLLECTIONS.filter((name) => name !== 'Core'), 'Foundations'];
}

function isEditable(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || !!target.closest('input, textarea, select'));
}

/** Showcase shell: the library sidebar with a filterable list of pages (a drawer on phones), and theme and motion controls. */
@Component({
  selector: 'ru-root',
  imports: [
    RouterOutlet,
    RouterLink,
    NgTemplateOutlet,
    RU_SIDEBAR,
    RuScrollFade,
    RuSegmented,
    RuToggle,
    RuIcon,
    RuIconButton,
    RuField,
    RuInput,
    RuSearch,
    RuSearchClear,
    RuKbd,
    RuPopover,
    RuPopoverTrigger,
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
    <ru-sidebar class="shell" label="Pages" [collapsible]="false" [(open)]="drawerOpen">
      <a ruSidebarHeader class="brand" routerLink="/"><ng-container [ngTemplateOutlet]="wordmark" /></a>
      <ng-container ruSidebarTop>
        @if (!home() || !narrow()) {
          <ng-container [ngTemplateOutlet]="search" />
        }
      </ng-container>

      @for (group of shownGroups(); track group.name) {
        <ru-sidebar-section [label]="group.name" [open]="isOpen(group.name)" (openChange)="setGroupOpen(group.name, $event)">
          @for (page of group.pages; track page.path) {
            <a
              ruSidebarItem
              [routerLink]="'/' + page.path"
              [label]="page.title"
              [active]="page.path === (query().trim() ? current() : family()?.page?.path)"
              [attr.data-updated]="recentChanges.has(page.path) ? '' : null"
              [attr.aria-label]="recentChanges.has(page.path) ? page.title + ', updated recently' : null"
            ></a>
          }
        </ru-sidebar-section>
      } @empty {
        <p class="none">No pages</p>
      }

      <div ruSidebarFooter class="footer">
        @if (narrow() || home()) {
          <div class="side-controls">
            <ng-container [ngTemplateOutlet]="speedControl" />
            <ng-container [ngTemplateOutlet]="themeControl" />
            @if (!narrow()) {
              <ng-container [ngTemplateOutlet]="paletteControl" />
            }
          </div>
        }
        <div class="side-links">
          <a href="sketch/index.html">Sketch</a>
          <a href="https://www.npmjs.com/package/@reazndev/ruby-ui" target="_blank" rel="noopener">npm</a>
        </div>
      </div>

      <div ruSidebarMain class="main">
        @if (!home() || narrow()) {
          <header class="bar">
            @if (narrow()) {
              <button ruIconButton round ruSidebarTrigger [icon]="menuIcon" aria-label="Open navigation" [attr.aria-expanded]="drawerOpen()"></button>
              <a class="brand" routerLink="/"><ng-container [ngTemplateOutlet]="wordmark" /></a>
              @if (home()) {
                <ng-container [ngTemplateOutlet]="search" />
              }
            } @else {
              <ng-container [ngTemplateOutlet]="speedControl" />
              <ng-container [ngTemplateOutlet]="themeControl" />
            }
            <ng-container [ngTemplateOutlet]="paletteControl" />
          </header>
        }
        <main id="sc-main" class="content" tabindex="-1">
          @if (family(); as active) {
            @if (active.demos.length > 1) {
              <div class="variants" ruScrollFade>
                <ru-segmented [value]="current()" (valueChange)="openDemo($event)" aria-label="Related demos">
                  @for (demo of active.demos; track demo.path) {
                    <button [ruToggle]="demo.path">{{ demo.title }}</button>
                  }
                </ru-segmented>
              </div>
            }
          }
          <router-outlet />
        </main>
      </div>
    </ru-sidebar>

    <ng-template #wordmark>
      <img src="favicon.png" width="20" height="20" alt="" />
      ruby-ui
    </ng-template>

    <ng-template #search>
      <ru-field ruSearch class="filter">
        <ru-icon [icon]="searchIcon" />
        <input
          #filter
          ruInput
          type="search"
          placeholder="Search"
          aria-label="Search pages"
          [value]="query()"
          (input)="filterPages($any($event.target).value)"
          (keydown.enter)="openFirstMatch()"
        />
        <button ruSearchClear (click)="filterPages('')"></button>
        <ru-kbd keys="/" />
      </ru-field>
    </ng-template>

    <ng-template #paletteControl>
      <button
        ruIconButton
        round
        [icon]="paletteIcon"
        aria-label="Colors from a site"
        [ruPopoverTrigger]="palettePanel"
        ruPopoverTriggerPlacement="bottom-end"
      ></button>
    </ng-template>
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
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  protected readonly speeds = RU_SPEEDS;
  protected readonly modes = [
    { value: 'system', label: 'System', icon: ruMonitor },
    { value: 'light', label: 'Light', icon: ruSun },
    { value: 'dark', label: 'Dark', icon: ruMoon },
  ] as const;
  protected readonly searchIcon = ruSearch;
  protected readonly menuIcon = ruMenu;
  protected readonly paletteIcon = ruPalette;

  /** Pages with a changelog entry from the last two weeks get a dot in the sidebar. */
  protected readonly recentChanges = new Set(
    Object.entries(LATEST_CHANGES)
      .filter(([, change]) => isRecent(change.date))
      .map(([path]) => path),
  );

  private readonly browse = inject(BrowseState);
  protected readonly query = this.browse.query;
  private readonly collapsed = signal<string[]>(loadCollapsed());
  protected readonly drawerOpen = signal(false);
  /** The current page's path, without the leading slash. */
  protected readonly current = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.path()),
    ),
    { initialValue: inject(Location).path().split(/[?#]/)[0].slice(1) },
  );
  protected readonly home = computed(() => this.current() === '');
  protected readonly family = computed(() => FAMILY_BY_PATH.get(this.current().split('/')[0]));
  protected readonly narrow = inject(RuBreakpoints).isNarrowShell;

  protected readonly shownGroups = computed(() => {
    const items = this.browse.matches();
    return ['Start', ...COLLECTIONS, 'Foundations'].map((name) => ({
      name,
      pages: items.filter((item) => item.collection === name).map((item) => item.page)
        .sort((a, b) => name === 'Start' ? 0 : a.title.localeCompare(b.title)),
    })).filter((group) => group.pages.length);
  });

  protected openDemo(path: string | null): void {
    if (path) void this.router.navigateByUrl('/' + path);
  }

  private readonly sidebar = viewChild(RuSidebar);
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

  /** While filtering every matching group shows open. */
  protected isOpen(name: string): boolean {
    return !!this.query().trim() || !this.collapsed().includes(name);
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
    const page = this.home() ? this.browse.pages()[0] : this.shownGroups()[0]?.pages[0];
    if (!page) return;
    if (!this.home()) this.query.set('');
    this.drawerOpen.set(false);
    void this.router.navigateByUrl('/' + page.path);
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || isEditable(event.target)) return;
    event.preventDefault();
    const focus = () => this.filterInput()?.nativeElement.focus();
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
    if (this.home()) window.scrollTo({ top: 0 });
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
    const group = this.family()?.collection;
    if (group && this.collapsed().includes(group)) this.setGroupOpen(group, true);
    afterNextRender(() => {
      this.host.querySelector('.ru-side-item[data-active]')?.scrollIntoView({ block: 'nearest' });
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
