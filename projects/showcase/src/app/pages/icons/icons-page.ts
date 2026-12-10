import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import {
  RuIconMorph,
  RuButton,
  RuHoverZone,
  RuIcon,
  RuIconData,
  RuIconSet,
  RuIconSource,
  RuIconState,
  RuIconStatus,
  RuIndicator,
  RuInteractive,
  RuLayer,
  RuSegmented,
  RuShape,
  RuSwitch,
  RuToggle,
  ruBell,
  ruBellOff,
  ruCheck,
  ruCopy,
  ruEye,
  ruEyeOff,
  ruHeart,
  ruMenu,
  ruMic,
  ruMicOff,
  ruPause,
  ruPlay,
  ruPlus,
  ruRefreshCw,
  ruSave,
  ruSearch,
  ruSend,
  ruUpload,
  ruVolume2,
  ruVolumeX,
  ruX,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { loadIcons } from './icon-data';

const PAIRS: readonly (readonly [RuIconData, RuIconData])[] = [
  [ruMenu, ruX],
  [ruPlay, ruPause],
  [ruPlus, ruX],
  [ruCopy, ruCheck],
  [ruEye, ruEyeOff],
  [ruBell, ruBellOff],
  [ruMic, ruMicOff],
  [ruVolume2, ruVolumeX],
];

/** State demos: the idle icon and how a run ends. */
const RUNS: readonly { icon: RuIconData; ends: RuIconStatus; wait: number }[] = [
  { icon: ruCopy, ends: 'done', wait: 0 },
  { icon: ruUpload, ends: 'done', wait: 1400 },
  { icon: ruSave, ends: 'error', wait: 1400 },
];
const REACTS = [ruSend, ruRefreshCw, ruBell, ruHeart] as const;

const AUTO_MS = 1800;
/** Tiles drawn at first, and added by each "Show more". */
const PAGE = 240;

type Filter = 'all' | 'both' | 'lucide' | 'hugeicons';
const FILTERS: Record<Filter, (i: RuIconData) => boolean> = {
  all: () => true,
  both: (i) => !!(i.lucide && i.hugeicons),
  lucide: (i) => !i.hugeicons,
  hugeicons: (i) => !i.lucide,
};

/** How long a finished state shows before the icon returns to idle. */
const SETTLE_MS = 1600;

@Component({
  selector: 'sc-icons-page',
  imports: [SC_KIT, RuButton, RuIcon, RuIconState, RuInteractive, RuHoverZone, RuIndicator, RuShape, RuLayer, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Icons"
      [lede]="lede()"
    >
      <div class="controls">
        <ru-segmented aria-label="Icon set" [value]="iconSet.set()" (valueChange)="$event && iconSet.set.set($any($event))">
          <button ruToggle="lucide">Lucide</button>
          <button ruToggle="hugeicons">Hugeicons</button>
        </ru-segmented>
        <ru-segmented aria-label="Morph style" [value]="morph()" (valueChange)="$event && morph.set($any($event))">
          <button ruToggle="ease">Ease</button>
          <button ruToggle="spring">Spring</button>
          <button ruToggle="stagger">Stagger</button>
        </ru-segmented>
        <ru-switch [(checked)]="badge">Badge</ru-switch>
      </div>

      <sc-section title="Pairs">
        <div class="pairs" ruHoverZone=".pair">
          @for (pair of pairs; track $index; let i = $index) {
            <button
              class="pair"
              ruInteractive
              [attr.aria-label]="pair[flips()[i] % 2].name"
              (click)="flip(i)"
            >
              <ru-icon [icon]="pair[flips()[i] % 2]" [morph]="morph()" [badge]="badge()" />
            </button>
          }
        </div>
      </sc-section>

      <sc-section title="States">
        <div class="pairs" ruHoverZone=".pair">
          @for (run of runs; track $index; let i = $index) {
            <button
              class="pair"
              ruInteractive
              [attr.aria-label]="run.icon.name + ', ' + states()[i]"
              (click)="start(i)"
            >
              <ru-icon-state [icon]="run.icon" [state]="states()[i]" />
            </button>
          }
          @for (icon of reacts; track icon.name) {
            <button class="pair" ruInteractive [attr.aria-label]="icon.name" (click)="glyph.play()">
              <ru-icon-state #glyph [icon]="icon" />
            </button>
          }
        </div>
      </sc-section>

      <sc-section title="Morph">
        <div class="play">
          <div class="stage" ruShape ruLayer="-1">
            <ru-icon class="hero" [icon]="current()" [morph]="morph()" />
            <span class="name">{{ current().name }}</span>
            <span class="sources">
              @for (s of sources; track s.key) {
                <span class="source" [class.on]="drawnFrom() === s.key" [class.none]="!current()[s.key]">
                  {{ s.label }} <b>{{ current()[s.key]?.ref ?? '—' }}</b>
                </span>
              }
            </span>
            <button
              class="auto"
              ruInteractive
              [attr.aria-label]="auto() ? 'Pause' : 'Play'"
              (click)="auto.set(!auto())"
            >
              <ru-icon [icon]="auto() ? pause : play" />
            </button>
          </div>
          <div class="pick">
            <div class="find">
            <label class="search" ruShape ruLayer="-1">
              <ru-icon [icon]="search" />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search icons"
                [value]="query()"
                (input)="query.set($any($event.target).value); limit.set(page)"
              />
            </label>
            <ru-segmented aria-label="Source" [value]="filter()" (valueChange)="setFilter($event)">
              <button ruToggle="all">All</button>
              <button ruToggle="both">Both</button>
              <button ruToggle="lucide">Lucide only</button>
              <button ruToggle="hugeicons">Hugeicons only</button>
            </ru-segmented>
            </div>
            <p class="legend">{{ matches().length }} icons · <b>L</b> Lucide · <b>H</b> Hugeicons</p>
            @if (shown().length) {
              <div class="grid" ruHoverZone=".tile">
                <span class="thumb" ruShape ruLayer="-1" [ruIndicator]="selectedTile()"></span>
                @for (icon of shown(); track icon.name) {
                  <button
                    #tile
                    class="tile"
                    ruInteractive
                    [class.on]="icon === current()"
                    [attr.aria-label]="icon.name"
                    [attr.aria-pressed]="icon === current()"
                    [title]="icon.name"
                    (click)="pick(icon)"
                  >
                    <ru-icon [icon]="icon" />
                    <span class="src" aria-hidden="true">{{ tag(icon) }}</span>
                  </button>
                }
              </div>
              @if (shown().length < matches().length) {
                <button ruButton variant="ghost" class="more" (click)="limit.set(limit() + page)">
                  Show more ({{ matches().length - shown().length }} left)
                </button>
              }
            } @else {
              <p class="empty">No icons match.</p>
            }
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 18px;
    }
    .pairs {
      display: grid;
      grid-template-columns: repeat(4, auto);
      gap: 8px;
    }
    .pair {
      display: grid;
      place-items: center;
      width: 52px;
      height: 52px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      background: transparent;
      color: var(--fg-2);
      font-size: 22px;
      cursor: pointer;
      transition:
        background-color var(--t-hover) var(--ease-out),
        color var(--t-hover) var(--ease-out),
        transform var(--t-move) var(--ease-spring);
    }
    .pair:is([data-hover], [data-hot]) {
      background: var(--hover-fill);
      color: var(--fg);
    }

    .play {
      display: grid;
      grid-template-columns: minmax(240px, 300px) 1fr;
      align-items: start;
      gap: 24px;
      width: 100%;
    }
    .stage {
      position: sticky;
      top: 24px;
      display: grid;
      place-items: center;
      align-content: center;
      gap: 16px;
      height: 300px;
      border-radius: var(--r-card);
    }
    .hero {
      font-size: 120px;
      color: var(--fg);
      --icon-stroke: 1;
    }
    .name {
      font-size: 13px;
      color: var(--fg-3);
    }
    .sources {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      font-size: 12px;
      color: var(--fg-3);
    }
    .source b {
      font-weight: 500;
    }
    .source.on {
      color: var(--fg);
    }
    .source.none {
      opacity: 0.5;
    }
    .auto {
      position: absolute;
      right: 10px;
      bottom: 10px;
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border: 0;
      border-radius: var(--r);
      background: transparent;
      color: var(--fg-3);
      font-size: 18px;
      cursor: pointer;
      transition:
        background-color var(--t-hover) var(--ease-out),
        color var(--t-hover) var(--ease-out),
        transform var(--t-move) var(--ease-spring);
    }
    .auto[data-hover] {
      background: var(--hover-fill);
      color: var(--fg);
    }

    .pick {
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-width: 0;
    }
    .find {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }
    .legend {
      margin: 0;
      font-size: 12px;
      color: var(--fg-3);
    }
    .legend b {
      font-weight: 600;
      color: var(--fg-2);
    }
    .more {
      align-self: center;
    }
    .search {
      flex: 1 1 200px;
      display: flex;
      align-items: center;
      gap: 8px;
      max-width: 320px;
      height: 38px;
      padding: 0 14px;
      border-radius: var(--r);
      color: var(--fg-3);
      font-size: 16px;
    }
    .search input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      color: var(--fg);
      font: inherit;
      font-size: 14px;
    }
    .search input::placeholder { color: var(--fg-3); }
    .search:focus-within {
      outline: var(--focus-width) solid var(--focus);
      outline-offset: var(--focus-offset);
    }

    .grid {
      position: relative;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
      gap: 4px;
    }
    .thumb {
      border-radius: 12px;
    }
    .tile {
      position: relative;
      display: grid;
      place-items: center;
      height: 44px;
      padding: 0;
      border: 0;
      border-radius: 12px;
      background: transparent;
      color: var(--fg-2);
      font-size: 20px;
      cursor: pointer;
      transition:
        background-color var(--t-hover) var(--ease-out),
        color var(--t-hover) var(--ease-out),
        transform var(--t-move) var(--ease-spring);
    }
    .tile:is([data-hover], [data-hot]):not(.on) {
      background: var(--hover-fill);
      color: var(--fg);
    }
    .tile.on {
      color: var(--fg);
    }
    .src {
      position: absolute;
      right: 4px;
      bottom: 2px;
      font-size: 8px;
      font-weight: 600;
      letter-spacing: 0.04em;
      line-height: 1;
      color: var(--fg-3);
    }
    .empty {
      margin: 0;
      color: var(--fg-3);
      font-size: 14px;
    }

    @media (max-width: 720px) {
      .pairs {
        grid-template-columns: repeat(4, auto);
        gap: 4px;
      }
      .play {
        grid-template-columns: 1fr;
      }
      .stage {
        position: relative;
        top: 0;
        height: 220px;
      }
      .hero {
        font-size: 96px;
      }
    }
  `,
})
export class IconsPage {
  /**
   * Every icon, fetched as data: importing RU_ICONS would put the whole set (several MB) in the
   * showcase's main bundle. tools/icons/build.mjs writes the file.
   */
  private readonly all = signal<readonly RuIconData[]>([]);
  protected readonly lede = computed(() => {
    const all = this.all();
    if (!all.length) return 'Lucide and Hugeicons, redrawn so any icon morphs into any other.';
    const both = all.filter(FILTERS.both).length;
    return `${all.length} icons from Lucide and Hugeicons, redrawn so any icon morphs into any other. ${both} exist in both sets, paired: switch the set and every icon morphs into its other drawing.`;
  });
  protected readonly iconSet = inject(RuIconSet);
  protected readonly page = PAGE;
  protected readonly sources: readonly { key: RuIconSource; label: string }[] = [
    { key: 'lucide', label: 'Lucide' },
    { key: 'hugeicons', label: 'Hugeicons' },
  ];
  protected readonly pairs = PAIRS;
  protected readonly runs = RUNS;
  protected readonly reacts = REACTS;
  protected readonly states = signal<RuIconStatus[]>(RUNS.map(() => 'idle'));
  protected readonly play = ruPlay;
  protected readonly pause = ruPause;
  protected readonly search = ruSearch;

  /** How often each pair has been flipped; even shows the first icon. */
  protected readonly flips = signal(PAIRS.map(() => 0));
  protected readonly morph = signal<RuIconMorph>('ease');
  protected readonly badge = signal(false);
  protected readonly auto = signal(true);
  protected readonly current = signal<RuIconData>(ruMenu);
  protected readonly query = signal('');
  protected readonly filter = signal<Filter>('all');
  protected readonly limit = signal(PAGE);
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
  /** The set the stage's icon is drawn from: the active one, or the other if it has none there. */
  protected readonly drawnFrom = computed<RuIconSource>(() => {
    const set = this.iconSet.set();
    return this.current()[set] ? set : set === 'lucide' ? 'hugeicons' : 'lucide';
  });

  private readonly tiles = viewChildren('tile', { read: ElementRef<HTMLElement> });
  protected readonly selectedTile = computed(
    () => this.tiles()[this.shown().indexOf(this.current())] ?? null,
  );

  constructor() {
    loadIcons().then((icons) => {
        this.all.set(icons);
        // The stage starts on the imported icon; switch to the fetched one so its tile is selected.
        const name = this.current().name;
        this.current.set(icons.find((i) => i.name === name) ?? this.current());
      });
    const timer = setInterval(() => {
      if (!this.auto()) return;
      this.flips.update((f) => f.map((n) => n + 1));
      const pool = this.shown().filter((i) => i !== this.current());
      if (pool.length) this.current.set(pool[Math.floor(Math.random() * pool.length)]);
    }, AUTO_MS);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      this.timers.forEach(clearTimeout);
    });
  }

  protected setFilter(value: unknown): void {
    if (!value) return;
    this.filter.set(value as Filter);
    this.limit.set(PAGE);
  }

  /** The sets an icon is drawn in: L, H or LH. */
  protected tag(icon: RuIconData): string {
    return (icon.lucide ? 'L' : '') + (icon.hugeicons ? 'H' : '');
  }

  /** Runs a state demo: busy for a while (unless it finishes at once), then its end, then idle. */
  protected start(i: number): void {
    if (this.states()[i] !== 'idle') return;
    const { ends, wait } = RUNS[i];
    const set = (state: RuIconStatus) =>
      this.states.update((s) => s.map((v, j) => (j === i ? state : v)));
    if (wait) set('busy');
    this.later(() => {
      set(ends);
      this.later(() => set('idle'), SETTLE_MS);
    }, wait);
  }

  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private later(run: () => void, ms: number): void {
    const id = setTimeout(() => {
      this.timers.delete(id);
      run();
    }, ms);
    this.timers.add(id);
  }

  protected flip(i: number): void {
    this.auto.set(false);
    this.flips.update((f) => f.map((n, j) => (j === i ? n + 1 : n)));
  }

  protected pick(icon: RuIconData): void {
    this.auto.set(false);
    this.current.set(icon);
  }
}
