import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  RuCopyButton,
  RuField,
  RuHoverZone,
  RuIcon,
  RuIconData,
  RuIconDrawing,
  RuIconSet,
  RuIconSource,
  RuInput,
  RuInteractive,
  RuLayer,
  RuSearch,
  RuSearchClear,
  RuSegmented,
  RuShape,
  RuToggle,
  ruSearch,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { drawingPaths, exportName, loadIcons } from './icon-data';

/** Tiles drawn at first, and added each time the end of the grid scrolls into view. */
const PAGE = 300;

type Filter = 'all' | 'both' | 'lucide' | 'hugeicons';
const FILTERS: Record<Filter, (i: RuIconData) => boolean> = {
  all: () => true,
  both: (i) => !!(i.lucide && i.hugeicons),
  lucide: (i) => !i.hugeicons,
  hugeicons: (i) => !i.lucide,
};

const SOURCES: readonly { key: RuIconSource; label: string; short: string }[] = [
  { key: 'lucide', label: 'Lucide', short: 'L' },
  { key: 'hugeicons', label: 'Hugeicons', short: 'H' },
];

/**
 * The whole icon set: every icon with its Lucide and Hugeicons drawings side by side, and a panel
 * for the selected one (its exports, both drawings, and the morph between them). The selected
 * icon is in the URL (`?icon=house`), so each icon has a link of its own.
 */
@Component({
  selector: 'sc-icon-library-page',
  imports: [
    SC_KIT,
    RuCopyButton,
    RuField,
    RuHoverZone,
    RuIcon,
    RuInput,
    RuInteractive,
    RuLayer,
    RuSearch,
    RuSearchClear,
    RuSegmented,
    RuShape,
    RuToggle,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Icon library" [lede]="lede()">
      <div class="controls">
        <ru-field ruSearch="/" class="search">
          <ru-icon [icon]="searchIcon" />
          <input
            ruInput
            type="search"
            placeholder="Search names"
            aria-label="Search icons"
            [value]="query()"
            (input)="setQuery($any($event.target).value)"
          />
          <button ruSearchClear (click)="setQuery('')"></button>
        </ru-field>
        <ru-segmented aria-label="Which icons" [value]="filter()" (valueChange)="setFilter($event)">
          <button ruToggle="all">All</button>
          <button ruToggle="both">In both</button>
          <button ruToggle="lucide">Lucide only</button>
          <button ruToggle="hugeicons">Hugeicons only</button>
        </ru-segmented>
        <span class="count">{{ matches().length }} icons</span>
      </div>

      <div class="library">
        <div class="list">
          @if (!all().length) {
            <p class="empty">Loading icons…</p>
          } @else if (!matches().length) {
            <p class="empty">No icons match.</p>
          } @else {
            <div class="grid" ruHoverZone=".tile" role="list">
              @for (icon of shown(); track icon.name) {
                <button
                  class="tile"
                  role="listitem"
                  ruInteractive
                  [class.on]="icon === selected()"
                  [attr.aria-pressed]="icon === selected()"
                  [attr.aria-label]="icon.name"
                  (click)="select(icon)"
                >
                  <span class="pair">
                    @for (s of sources; track s.key) {
                      <span class="half" [class.none]="!icon[s.key]">
                        @if (icon[s.key]; as d) {
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            @for (p of paths(d); track $index) {
                              <path [attr.d]="p" />
                            }
                          </svg>
                        } @else {
                          <span class="dash" aria-hidden="true"></span>
                        }
                        <span class="src" aria-hidden="true">{{ s.short }}</span>
                      </span>
                    }
                  </span>
                  <span class="name">{{ icon.name }}</span>
                </button>
              }
            </div>
            <div #more class="more" aria-hidden="true"></div>
          }
        </div>

        <aside class="detail" ruShape ruLayer="1" aria-live="polite">
          @if (selected(); as icon) {
            <div class="stage" ruShape ruLayer="-2">
              <ru-icon class="hero" [icon]="icon" [set]="shownSet()" morph="stagger" />
            </div>
            <ru-segmented aria-label="Drawing" [value]="shownSet()" (valueChange)="setSet($event)">
              @for (s of sources; track s.key) {
                <button [ruToggle]="s.key" [disabled]="!icon[s.key]">{{ s.label }}</button>
              }
            </ru-segmented>
            <h2>{{ icon.name }}</h2>
            <div class="code">
              <code>{{ exportOf(icon) }}</code>
              <button ruCopyButton [value]="importOf(icon)" aria-label="Copy import"></button>
            </div>
            <dl>
              @for (s of sources; track s.key) {
                <div class="row" [class.none]="!icon[s.key]">
                  <dt>{{ s.label }}</dt>
                  <dd>
                    @if (icon[s.key]; as d) {
                      {{ d.ref }} <span class="meta">· {{ paths(d).length }} strokes</span>
                    } @else {
                      not in this set
                    }
                  </dd>
                </div>
              }
            </dl>
            <code class="usage">&lt;ru-icon [icon]="{{ exportOf(icon) }}" /&gt;</code>
          } @else {
            <p class="empty">Pick an icon.</p>
          }
        </aside>
      </div>
    </sc-page>
  `,
  styles: `
    /* The library uses the whole width; other pages stop at 1180px. */
    sc-page {
      max-width: none;
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 16px;
    }
    .search {
      flex: 1 1 280px;
      max-width: 480px;
    }
    .count {
      font-size: 14px;
      color: var(--fg-3);
    }

    .library {
      display: grid;
      grid-template-columns: 1fr 400px;
      align-items: start;
      gap: 32px;
    }
    .list {
      min-width: 0;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
      gap: 6px;
    }
    .tile {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      min-width: 0;
      padding: 20px 10px 14px;
      border: 0;
      border-radius: 18px;
      background: transparent;
      color: var(--fg-2);
      font: inherit;
      cursor: pointer;
      transition:
        background-color var(--t-hover) var(--ease-out),
        color var(--t-hover) var(--ease-out),
        transform var(--t-move) var(--ease-spring);
    }
    .tile:is([data-hover], [data-hot]),
    .tile.on {
      background: var(--hover-fill);
      color: var(--fg);
    }
    .pair {
      display: flex;
      gap: 24px;
    }
    .half {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .half svg,
    .dash {
      width: 40px;
      height: 40px;
    }
    .half svg {
      overflow: visible;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.5;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .dash {
      display: grid;
      place-items: center;
    }
    .dash::before {
      content: '';
      width: 12px;
      height: 2px;
      border-radius: 1px;
      background: var(--fg-3);
      opacity: 0.5;
    }
    .src {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: var(--fg-3);
    }
    .half.none .src {
      opacity: 0.4;
    }
    .name {
      max-width: 100%;
      overflow: hidden;
      font-size: 13px;
      color: var(--fg-3);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tile.on .name {
      color: var(--fg-2);
    }
    .more {
      height: 1px;
    }
    .empty {
      margin: 0;
      font-size: 15px;
      color: var(--fg-3);
    }

    .detail {
      position: sticky;
      top: 24px;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 18px;
      padding: 20px;
      border-radius: var(--r-card);
    }
    .stage {
      display: grid;
      place-items: center;
      height: 280px;
      border-radius: calc(var(--r-card) - 6px);
    }
    .hero {
      font-size: 168px;
      color: var(--fg);
      --icon-stroke: 1;
    }
    .detail ru-segmented {
      align-self: center;
    }
    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      overflow-wrap: anywhere;
    }
    .code {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    code {
      font-family: var(--font-mono, ui-monospace, monospace);
      font-size: 14px;
      color: var(--fg-2);
      overflow-wrap: anywhere;
    }
    dl {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 0;
    }
    .row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 14px;
    }
    dt {
      color: var(--fg-3);
    }
    dd {
      margin: 0;
      color: var(--fg);
      text-align: right;
      overflow-wrap: anywhere;
    }
    .row.none dd,
    .meta {
      color: var(--fg-3);
    }
    .usage {
      font-size: 13px;
      color: var(--fg-3);
    }

    @media (max-width: 1400px) {
      .library {
        grid-template-columns: 1fr 320px;
      }
      .stage {
        height: 220px;
      }
      .hero {
        font-size: 128px;
      }
    }
    @media (max-width: 860px) {
      .library {
        grid-template-columns: 1fr;
      }
      .detail {
        position: relative;
        top: 0;
        order: -1;
      }
      .grid {
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      }
      .half svg,
      .dash {
        width: 32px;
        height: 32px;
      }
    }
  `,
})
export class IconLibraryPage {
  protected readonly sources = SOURCES;
  protected readonly searchIcon = ruSearch;
  protected readonly paths = drawingPaths;
  protected readonly exportOf = (icon: RuIconData) => exportName(icon.name);
  protected readonly importOf = (icon: RuIconData) =>
    `import { ${exportName(icon.name)} } from '@reazndev/ruby-ui';`;

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly iconSet = inject(RuIconSet);

  protected readonly all = signal<readonly RuIconData[]>([]);
  protected readonly query = signal('');
  protected readonly filter = signal<Filter>('all');
  protected readonly limit = signal(PAGE);
  protected readonly selected = signal<RuIconData | undefined>(undefined);
  /** The drawing the panel shows; starts on the app's set, or the one the icon has. */
  private readonly preferred = signal<RuIconSource | undefined>(undefined);

  protected readonly lede = computed(() => {
    const all = this.all();
    if (!all.length) return 'Every icon, with its Lucide and Hugeicons drawings side by side.';
    const both = all.filter(FILTERS.both).length;
    return `Every icon, with its Lucide (L) and Hugeicons (H) drawings side by side: ${all.length} icons, ${both} in both sets. Pick one for its export and the morph between its two drawings.`;
  });
  protected readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    const fits = FILTERS[this.filter()];
    return this.all().filter(
      (i) =>
        fits(i) &&
        (!q || i.name.includes(q) || !!i.lucide?.ref.includes(q) || !!i.hugeicons?.ref.includes(q)),
    );
  });
  protected readonly shown = computed(() => this.matches().slice(0, this.limit()));
  protected readonly shownSet = computed<RuIconSource>(() => {
    const icon = this.selected();
    const set = this.preferred() ?? this.iconSet.set();
    if (!icon || icon[set]) return set;
    return set === 'lucide' ? 'hugeicons' : 'lucide';
  });

  private readonly more = viewChild<ElementRef<HTMLElement>>('more');

  constructor() {
    loadIcons().then((icons) => {
      this.all.set(icons);
      const name = this.route.snapshot.queryParamMap.get('icon');
      this.selected.set(icons.find((i) => i.name === name) ?? icons.find((i) => i.name === 'house'));
    });

    // Adds a page of tiles whenever the end of the grid comes near the viewport.
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting) && this.limit() < this.matches().length)
                this.limit.update((n) => n + PAGE);
            },
            { rootMargin: '600px' },
          );
    effect(() => {
      const el = this.more()?.nativeElement;
      observer?.disconnect();
      if (el) observer?.observe(el);
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }

  protected select(icon: RuIconData): void {
    this.selected.set(icon);
    this.router.navigate([], { queryParams: { icon: icon.name }, replaceUrl: true });
  }

  protected setSet(value: unknown): void {
    if (value) this.preferred.set(value as RuIconSource);
  }

  protected setQuery(value: string): void {
    this.query.set(value);
    this.limit.set(PAGE);
  }

  protected setFilter(value: unknown): void {
    if (!value) return;
    this.filter.set(value as Filter);
    this.limit.set(PAGE);
  }
}
