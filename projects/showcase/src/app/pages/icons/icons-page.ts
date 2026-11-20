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
  RU_ICONS,
  RuHoverZone,
  RuIcon,
  RuIconData,
  RuIconState,
  RuIconStatus,
  RuIndicator,
  RuInteractive,
  RuLayer,
  RuShape,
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
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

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
/** How long a finished state shows before the icon returns to idle. */
const SETTLE_MS = 1600;

@Component({
  selector: 'sc-icons-page',
  imports: [SC_KIT, RuIcon, RuIconState, RuInteractive, RuHoverZone, RuIndicator, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Icons"
      [lede]="count + ' Lucide icons, redrawn so any icon morphs into any other.'"
    >
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="pairs" [class]="v.name" ruHoverZone=".pair">
              @for (pair of pairs; track $index; let i = $index) {
                <button
                  class="pair"
                  ruInteractive
                  [attr.aria-label]="pair[flips()[i] % 2].name"
                  (click)="flip(i)"
                >
                  <ru-icon [icon]="pair[flips()[i] % 2]" [morph]="v.morph" [badge]="v.badge" />
                </button>
              }
            </div>
          </sc-version>
        }
      </sc-versions>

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
          <div class="stage" ruShape ruLayer="-2">
            <ru-icon class="hero" [icon]="current()" />
            <span class="name">{{ current().name }}</span>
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
            <label class="search" ruShape ruLayer="-1">
              <ru-icon [icon]="search" />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search icons"
                [value]="query()"
                (input)="query.set($any($event.target).value)"
              />
            </label>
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
                  </button>
                }
              </div>
            } @else {
              <p class="empty">No icons match.</p>
            }
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-versions {
      width: 100%;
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
    .B .pair {
      --icon-stroke: 2;
    }
    .C .pair {
      font-size: 18px;
      color: var(--fg);
    }
    .C .pair:is([data-hover], [data-hot]) {
      background: transparent;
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
    .search {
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
  protected readonly count = RU_ICONS.length;
  protected readonly pairs = PAIRS;
  protected readonly versions = [
    { name: 'A', label: 'Fine ease', morph: 'ease', badge: false },
    { name: 'B', label: 'Bold spring', morph: 'spring', badge: false },
    { name: 'C', label: 'Round badge', morph: 'ease', badge: true },
    { name: 'D', label: 'Stagger draw', morph: 'stagger', badge: false },
  ] as const;
  protected readonly runs = RUNS;
  protected readonly reacts = REACTS;
  protected readonly states = signal<RuIconStatus[]>(RUNS.map(() => 'idle'));
  protected readonly play = ruPlay;
  protected readonly pause = ruPause;
  protected readonly search = ruSearch;

  /** How often each pair has been flipped; even shows the first icon. */
  protected readonly flips = signal(PAIRS.map(() => 0));
  protected readonly auto = signal(true);
  protected readonly current = signal<RuIconData>(ruMenu);
  protected readonly query = signal('');
  protected readonly shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? RU_ICONS.filter((i) => i.name.includes(q)) : RU_ICONS;
  });

  private readonly tiles = viewChildren('tile', { read: ElementRef<HTMLElement> });
  protected readonly selectedTile = computed(
    () => this.tiles()[this.shown().indexOf(this.current())] ?? null,
  );

  constructor() {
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
