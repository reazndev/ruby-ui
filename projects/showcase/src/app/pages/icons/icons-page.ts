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
import { RubyHoverZone, RubyInteractive, RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyCopyButton, RubyToggleButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySlider, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';
import { RubyField, RubyInput, RubySearch, RubySearchClear } from '@reazndev/ruby-ui/fields';
import {
  RubyIcon,
  RubyIconData,
  RubyIconMorph,
  RubyIconSet,
  RubyIconSource,
  RubyIconState,
  RubyIconStatus,
  rubyBell,
  rubyBellOff,
  rubyCheck,
  rubyCopy,
  rubyEye,
  rubyEyeOff,
  rubyHeart,
  rubyMenu,
  rubyMic,
  rubyMicOff,
  rubyPause,
  rubyPlay,
  rubyPlus,
  rubyRefreshCw,
  rubySave,
  rubySearch,
  rubySend,
  rubyUpload,
  rubyVolume2,
  rubyVolumeX,
  rubyX,
} from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';
import { drawingPaths, exportName, loadIcons } from './icon-data';

const PAIRS: readonly (readonly [RubyIconData, RubyIconData])[] = [
  [rubyMenu, rubyX],
  [rubyPlay, rubyPause],
  [rubyPlus, rubyX],
  [rubyCopy, rubyCheck],
  [rubyEye, rubyEyeOff],
  [rubyBell, rubyBellOff],
  [rubyMic, rubyMicOff],
  [rubyVolume2, rubyVolumeX],
];

/** State demos: the idle icon and how a run ends. */
const RUNS: readonly { icon: RubyIconData; ends: RubyIconStatus; wait: number }[] = [
  { icon: rubyCopy, ends: 'done', wait: 0 },
  { icon: rubyUpload, ends: 'done', wait: 1400 },
  { icon: rubySave, ends: 'error', wait: 1400 },
];
const REACTS = [rubySend, rubyRefreshCw, rubyBell, rubyHeart] as const;

/** How long a finished state shows before the icon returns to idle. */
const SETTLE_MS = 1600;
/** Tiles drawn at first, and added each time the end of the grid scrolls into view. */
const PAGE = 300;
/** `ruby-icon`'s own stroke width; the usage snippet only names a stroke that differs from it. */
const DEFAULT_STROKE = 1.5;

const inBoth = (i: RubyIconData) => !!(i.lucide && i.hugeicons);

const SOURCES: readonly { key: RubyIconSource; label: string; short: string }[] = [
  { key: 'lucide', label: 'Lucide', short: 'L' },
  { key: 'hugeicons', label: 'Hugeicons', short: 'H' },
];

/**
 * The icon set in one place: the morph and state demos on top, then every icon with its Lucide
 * and Hugeicons drawings side by side, and a panel for the selected one. The panel's set, stroke
 * and morph style reach every icon on the page. The selected icon is in the
 * URL (`?icon=house`), so each icon has a link of its own.
 */
@Component({
  selector: 'sc-icons-page',
  imports: [
    SC_KIT,
    RubyCodeBlock,
    RubyCopyButton,
    RubyField,
    RubyHoverZone,
    RubyIcon,
    RubyIconState,
    RubyInput,
    RubyInteractive,
    RubyLayer,
    RubySearch,
    RubySearchClear,
    RubySegmented,
    RubyShape,
    RubySlider,
    RubyToggle,
    RubyToggleButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Icons" [lede]="lede()" [style.--icon-stroke]="stroke()">
      <div class="demos">
        <sc-section title="Pairs">
          <div class="row" rubyHoverZone=".demo">
            @for (pair of pairs; track $index; let i = $index) {
              <button
                class="demo"
                rubyInteractive
                [attr.aria-label]="pair[flips()[i] % 2].name"
                (click)="flip(i)"
              >
                <ruby-icon [icon]="pair[flips()[i] % 2]" [morph]="morph()" />
              </button>
            }
          </div>
        </sc-section>

        <sc-section title="States">
          <div class="row" rubyHoverZone=".demo">
            @for (run of runs; track $index; let i = $index) {
              <button
                class="demo"
                rubyInteractive
                [attr.aria-label]="run.icon.name + ', ' + states()[i]"
                (click)="start(i)"
              >
                <ruby-icon-state [icon]="run.icon" [state]="states()[i]" />
              </button>
            }
            @for (icon of reacts; track icon.name) {
              <button
                class="demo"
                rubyInteractive
                [attr.aria-label]="icon.name"
                (click)="glyph.play()">
                <ruby-icon-state #glyph [icon]="icon" />
              </button>
            }
          </div>
        </sc-section>
      </div>

      <div class="find">
        <ruby-field rubySearch="/" class="search">
          <ruby-icon [icon]="searchIcon" />
          <input
            rubyInput
            type="search"
            placeholder="Search names"
            aria-label="Search icons"
            [value]="query()"
            (input)="setQuery($any($event.target).value)"
          />
          <button rubySearchClear (click)="setQuery('')"></button>
        </ruby-field>
        <button rubyToggleButton [selected]="bothOnly()" (selectedChange)="setBothOnly($event)">In both sets</button>
        <span class="count">{{ matches().length }} icons</span>
      </div>

      <div class="library">
        <div class="list">
          @if (!all().length) {
            <p class="empty">Loading icons…</p>
          } @else if (!matches().length) {
            <p class="empty">No icons match.</p>
          } @else {
            <div class="grid" rubyHoverZone=".tile" role="list">
              @for (icon of shown(); track icon.name) {
                <button
                  class="tile"
                  role="listitem"
                  rubyInteractive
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

        <aside
          class="detail"
          rubyShape
          rubyLayer="-1"
          aria-live="polite">
          @if (selected(); as icon) {
            <div class="stage" rubyShape rubyLayer="-1">
              <ruby-icon
                class="hero"
                [icon]="icon"
                [set]="shownSet()"
                [morph]="morph()" />
            </div>
            <ruby-segmented aria-label="Icon set" [value]="shownSet()" (valueChange)="setSet($event)">
              @for (s of sources; track s.key) {
                <button [rubyToggle]="s.key" [disabled]="!icon[s.key]">{{ s.label }}</button>
              }
            </ruby-segmented>
            <div class="settings">
              <span aria-hidden="true">Stroke</span>
              <ruby-slider
                [(value)]="stroke"
                [min]="0.5"
                [max]="3"
                [step]="0.25"
                label="Stroke" />
              <span aria-hidden="true">Morph</span>
              <ruby-segmented aria-label="Morph style" [value]="morph()" (valueChange)="$event && morph.set($any($event))">
                <button rubyToggle="ease">Ease in and out</button>
                <button rubyToggle="spring">Ease out</button>
                <button rubyToggle="stagger">Stagger</button>
              </ruby-segmented>
            </div>
            <h2>{{ icon.name }}</h2>
            <div class="code">
              <code>{{ exportOf(icon) }}</code>
              <button rubyCopyButton [value]="importOf(icon)" aria-label="Copy import"></button>
            </div>
            <dl>
              @for (s of sources; track s.key) {
                <div class="ref" [class.none]="!icon[s.key]">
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
            <ruby-code-block lang="html" [lineNumbers]="false" [code]="usage()" />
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
    .find {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 16px;
    }
    .settings {
      display: grid;
      grid-template-columns: auto 1fr;
      align-items: center;
      gap: 12px;
      font-size: 14px;
      color: var(--fg-3);
    }
    .detail .settings ruby-segmented {
      justify-self: start;
    }
    .search {
      flex: 1 1 280px;
      max-width: 480px;
    }
    .count {
      font-size: 14px;
      color: var(--fg-3);
    }

    .demos {
      display: flex;
      flex-wrap: wrap;
      gap: 24px 48px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .demo {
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
        scale var(--t-move) var(--ease-out);
    }
    .demo:is([data-hover], [data-hot]) {
      background: var(--hover-fill);
      color: var(--fg);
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
        scale var(--t-move) var(--ease-out);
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
      stroke-width: var(--icon-stroke, 1.5);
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
      width: 100%;
      overflow: hidden;
      text-align: center;
      font-size: 13px;
      color: var(--fg-3);
      white-space: nowrap;
      /* Full width, so only a name long enough to reach the edge fades. */
      mask-image: linear-gradient(to left, transparent, #000 16px);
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
    }
    .detail ruby-segmented {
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
    .ref {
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
    .ref.none dd,
    .meta {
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
export class IconsPage {
  protected readonly sources = SOURCES;
  protected readonly pairs = PAIRS;
  protected readonly runs = RUNS;
  protected readonly reacts = REACTS;
  protected readonly searchIcon = rubySearch;
  protected readonly paths = drawingPaths;
  protected readonly exportOf = (icon: RubyIconData) => exportName(icon.name);
  protected readonly importOf = (icon: RubyIconData) =>
    `import { ${exportName(icon.name)} } from '@reazndev/ruby-ui';`;

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly iconSet = inject(RubyIconSet);

  protected readonly stroke = signal(DEFAULT_STROKE);
  protected readonly morph = signal<RubyIconMorph>('ease');
  /** How often each pair has been flipped; even shows the first icon. */
  protected readonly flips = signal(PAIRS.map(() => 0));
  protected readonly states = signal<RubyIconStatus[]>(RUNS.map(() => 'idle'));

  /**
   * Every icon, fetched as data: importing RUBY_ICONS would put the whole set (several MB) in the
   * showcase's main bundle. tools/icons/build.mjs writes the file.
   */
  protected readonly all = signal<readonly RubyIconData[]>([]);
  protected readonly query = signal('');
  protected readonly bothOnly = signal(false);
  protected readonly limit = signal(PAGE);
  protected readonly selected = signal<RubyIconData | undefined>(undefined);

  protected readonly lede = computed(() => {
    const all = this.all();
    if (!all.length) return 'Lucide and Hugeicons, redrawn so any icon morphs into any other.';
    const both = all.filter(inBoth).length;
    return `${all.length} icons from Lucide (L) and Hugeicons (H), redrawn so any icon morphs into any other. ${both} exist in both sets: switch the set and every icon morphs into its other drawing. Pick one for its export.`;
  });
  protected readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    const both = this.bothOnly();
    return this.all().filter(
      (i) =>
        (!both || inBoth(i)) &&
        (!q || i.name.includes(q) || !!i.lucide?.ref.includes(q) || !!i.hugeicons?.ref.includes(q)),
    );
  });
  protected readonly shown = computed(() => this.matches().slice(0, this.limit()));
  /** The page's set, or the other one when the selected icon has no drawing there. */
  protected readonly shownSet = computed<RubyIconSource>(() => {
    const icon = this.selected();
    const set = this.iconSet.set();
    if (!icon || icon[set]) return set;
    return set === 'lucide' ? 'hugeicons' : 'lucide';
  });

  /**
   * The selected icon as the panel shows it, naming only what differs from `ruby-icon`'s defaults.
   * The set is named only when the icon has both drawings; otherwise it falls back on its own.
   */
  protected readonly usage = computed(() => {
    const icon = this.selected();
    if (!icon) return '';
    const set = this.shownSet();
    const attrs = [
      `[icon]="${exportName(icon.name)}"`,
      this.morph() !== 'ease' && `morph="${this.morph()}"`,
      set !== 'lucide' && icon.lucide && icon.hugeicons && `set="${set}"`,
      this.stroke() !== DEFAULT_STROKE && `style="--icon-stroke: ${this.stroke()}"`,
    ].filter(Boolean);
    return attrs.length === 1
      ? `<ruby-icon ${attrs[0]} />`
      : `<ruby-icon\n${attrs.map((a) => `  ${a}`).join('\n')}\n/>`;
  });

  private readonly more = viewChild<ElementRef<HTMLElement>>('more');
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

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
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      this.timers.forEach(clearTimeout);
    });
  }

  protected flip(i: number): void {
    this.flips.update((f) => f.map((n, j) => (j === i ? n + 1 : n)));
  }

  /** Runs a state demo: busy for a while (unless it finishes at once), then its end, then idle. */
  protected start(i: number): void {
    if (this.states()[i] !== 'idle') return;
    const { ends, wait } = RUNS[i];
    const set = (state: RubyIconStatus) =>
      this.states.update((s) => s.map((v, j) => (j === i ? state : v)));
    if (wait) set('busy');
    this.later(() => {
      set(ends);
      this.later(() => set('idle'), SETTLE_MS);
    }, wait);
  }

  private later(run: () => void, ms: number): void {
    const id = setTimeout(() => {
      this.timers.delete(id);
      run();
    }, ms);
    this.timers.add(id);
  }

  protected select(icon: RubyIconData): void {
    this.selected.set(icon);
    this.router.navigate([], { queryParams: { icon: icon.name }, replaceUrl: true });
  }

  /** The panel's switch is the page's set switch: the preview and the demos morph together. */
  protected setSet(value: unknown): void {
    if (value) this.iconSet.set.set(value as RubyIconSource);
  }

  protected setQuery(value: string): void {
    this.query.set(value);
    this.limit.set(PAGE);
  }

  protected setBothOnly(value: boolean): void {
    this.bothOnly.set(value);
    this.limit.set(PAGE);
  }
}
