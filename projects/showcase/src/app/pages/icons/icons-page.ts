import { BreakpointObserver } from '@angular/cdk/layout';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  type TemplateRef,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { RubyHoverZone, RubyInteractive, RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, RubyCopyButton, RubyToggleButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySlider, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';
import { RubyField, RubyInput, RubySearch, RubySearchClear } from '@reazndev/ruby-ui/fields';
import {
  rubyBell,
  rubyBellOff,
  rubyCheck,
  rubyCopy,
  rubyEye,
  rubyEyeOff,
  rubyHeart,
  RubyIcon,
  type RubyIconData,
  type RubyIconMorph,
  type RubyIconReaction,
  RubyIconSet,
  type RubyIconSource,
  RubyIconState,
  type RubyIconStatus,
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
import { RubyDialogs, RubyDrawer } from '@reazndev/ruby-ui/overlays';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';
import { type NgpDialogContext } from 'ng-primitives/dialog';
import { map } from 'rxjs';

import { drawingPaths, exportName, loadIcons } from './icon-data';

const PAIRS: ReadonlyArray<readonly [RubyIconData, RubyIconData]> = [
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
const RUNS: ReadonlyArray<{ icon: RubyIconData; ends: RubyIconStatus; wait: number }> = [
  { icon: rubyCopy, ends: 'done', wait: 0 },
  { icon: rubyUpload, ends: 'done', wait: 1400 },
  { icon: rubySave, ends: 'error', wait: 1400 },
];
const REACTS = [rubySend, rubyRefreshCw, rubyBell, rubyHeart] as const;

/** How long a finished state shows before the icon returns to idle. */
const SETTLE_MS = 1600;
/** Tiles drawn at first, and added by each press of the button that ends the grid. */
const PAGE = 300;
/** `ruby-icon`'s own stroke width; the usage snippet only names a stroke that differs from it. */
const DEFAULT_STROKE = 1.5;
/** Matches the CSS breakpoint where the panel moves above the grid. */
const NARROW = '(max-width: 860px)';

const inBoth = (i: RubyIconData) => !!(i.lucide && i.hugeicons);

const SOURCES: ReadonlyArray<{ key: RubyIconSource; label: string; short: string }> = [
  { key: 'lucide', label: 'Lucide', short: 'L' },
  { key: 'hugeicons', label: 'Hugeicons', short: 'H' },
];

/**
 * The icon set in one place: every icon with its Lucide and Hugeicons drawings side by side, and a
 * panel that shows the morph and state demos until an icon is picked, then that icon (in a sheet on
 * phones). The panel's set, stroke and morph style reach every icon on the page. The selected icon is in the
 * URL (`?icon=house`), so each icon has a link of its own.
 */
@Component({
  selector: 'sc-icons-page',
  imports: [
    SC_KIT,
    NgTemplateOutlet,
    RubyDrawer,
    RubyButton,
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
    RubySelect,
    RubyShape,
    RubySlider,
    RubySwitch,
    RubyToggle,
    RubyToggleButton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './icons-page.html',
  styleUrl: './icons-page.css',
})
export class IconsPage {
  protected readonly sources = SOURCES;
  protected readonly pairs = PAIRS;
  protected readonly runs = RUNS;
  protected readonly reacts = REACTS;
  protected readonly searchIcon = rubySearch;
  protected readonly paths = drawingPaths;

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly dialogs = inject(RubyDialogs);
  /** Phones show the picked icon in a sheet; the panel above the grid keeps its intro. */
  protected readonly narrow = toSignal(
    inject(BreakpointObserver)
      .observe(NARROW)
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );
  private readonly sheet = viewChild.required<TemplateRef<NgpDialogContext>>('sheet');
  protected readonly iconSet = inject(RubyIconSet);

  protected readonly stroke = signal(DEFAULT_STROKE);
  protected readonly morph = signal<RubyIconMorph>('ease');
  /** How often each pair has been flipped; even shows the first icon. */
  protected readonly flips = signal(PAIRS.map(() => 0));
  protected readonly states = signal<RubyIconStatus[]>(RUNS.map(() => 'idle'));

  protected readonly bell = rubyBell;
  protected readonly heart = rubyHeart;
  protected readonly iconSource = signal<RubyIconSource>('lucide');
  protected readonly iconMorph = signal<RubyIconMorph>('ease');
  protected readonly badge = signal(false);
  protected readonly state = signal<RubyIconStatus>('idle');
  protected readonly stateMorph = signal<RubyIconMorph>('stagger');
  /** A heart pops when no reaction is set, so `pop` is the default here. */
  protected readonly reaction = signal<RubyIconReaction>('pop');
  protected readonly sourceOptions = pickOptions<RubyIconSource>(['lucide', 'hugeicons']);
  protected readonly morphOptions = pickOptions<RubyIconMorph>(['ease', 'spring', 'stagger']);
  protected readonly stateOptions = pickOptions<RubyIconStatus>(['idle', 'busy', 'done', 'error']);
  protected readonly reactionOptions = pickOptions<RubyIconReaction>([
    'spin',
    'ring',
    'pop',
    'fly',
    'shake',
  ]);

  /**
   * Every icon, fetched as data: importing RUBY_ICONS would put the whole set (several MB) in the
   * showcase's main bundle. tools/icons/build.mjs writes the file.
   */
  protected readonly all = signal<readonly RubyIconData[]>([]);
  protected readonly query = signal('');
  protected readonly bothOnly = signal(false);
  protected readonly limit = signal(PAGE);
  protected readonly selected = signal<RubyIconData | undefined>(undefined);

  protected readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    const both = this.bothOnly();
    return this.all().filter(
      (i) =>
        (!both || inBoth(i)) &&
        (q === '' ||
          i.name.includes(q) ||
          i.lucide?.ref.includes(q) === true ||
          i.hugeicons?.ref.includes(q) === true),
    );
  });
  protected readonly shown = computed(() => this.matches().slice(0, this.limit()));
  protected readonly lede = computed(() => {
    const count = this.all().length;
    const what = count > 0 ? `${count.toLocaleString('en')} icons` : 'Icons';
    return `${what} from Lucide (L) and Hugeicons (H), each able to morph into any other. Search, pick one and copy its import.`;
  });
  /** The page's set, or the other one when the selected icon has no drawing there. */
  protected readonly shownSet = computed<RubyIconSource>(() => {
    const icon = this.selected();
    const set = this.iconSet.set();
    if (!icon || icon[set]) {
      return set;
    }
    return set === 'lucide' ? 'hugeicons' : 'lucide';
  });

  /**
   * The selected icon as the panel shows it, naming only what differs from `ruby-icon`'s defaults.
   * The set is named only when the icon has both drawings; otherwise it falls back on its own.
   */
  protected readonly usage = computed(() => {
    const icon = this.selected();
    if (!icon) {
      return '';
    }
    const set = this.shownSet();
    const attrs = [
      `[icon]="${exportName(icon.name)}"`,
      this.morph() !== 'ease' && `morph="${this.morph()}"`,
      set !== 'lucide' && icon.lucide && icon.hugeicons && `set="${set}"`,
      this.stroke() !== DEFAULT_STROKE && `style="--icon-stroke: ${this.stroke()}"`,
    ].filter((attr) => typeof attr === 'string');
    return attrs.length === 1
      ? `<ruby-icon ${attrs[0]} />`
      : `<ruby-icon\n${attrs.map((a) => `  ${a}`).join('\n')}\n/>`;
  });

  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

  constructor() {
    loadIcons()
      .then((icons) => {
        this.all.set(icons);
        const name = this.route.snapshot.queryParamMap.get('icon');
        // Without a link to an icon the panel keeps its intro, the morph demos.
        const icon = icons.find((i) => i.name === name);
        this.selected.set(icon);
        if (icon && this.narrow()) {
          this.openSheet();
        }
      })
      .catch(reportError);

    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }
  protected readonly exportOf = (icon: RubyIconData): string => exportName(icon.name);
  protected readonly importOf = (icon: RubyIconData): string =>
    `import { ${exportName(icon.name)} } from '@reazndev/ruby-ui';`;

  protected flip(i: number): void {
    this.flips.update((f) => f.map((n, j) => (j === i ? n + 1 : n)));
  }

  /** Runs a state demo: busy for a while (unless it finishes at once), then its end, then idle. */
  protected start(i: number): void {
    if (this.states()[i] !== 'idle') {
      return;
    }
    const { ends, wait } = RUNS[i];
    const set = (state: RubyIconStatus) =>
      this.states.update((s) => s.map((v, j) => (j === i ? state : v)));
    if (wait !== 0) {
      set('busy');
    }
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

  protected select(icon: RubyIconData, origin: HTMLElement): void {
    this.selected.set(icon);
    this.setIconParam(icon.name);
    if (this.narrow()) {
      this.openSheet(origin);
    }
  }

  /** Closing the sheet unpicks the icon, so the URL names only an icon that is on screen. */
  private openSheet(origin?: HTMLElement): void {
    this.dialogs.open(this.sheet(), { origin }).afterClosed.subscribe(() => {
      this.selected.set(undefined);
      this.setIconParam(null);
    });
  }

  private setIconParam(icon: string | null): void {
    this.router
      .navigate([], { queryParams: { icon }, replaceUrl: true, scroll: 'manual' })
      .catch(reportError);
  }

  /** The panel's switch is the page's set switch: the preview and the demos morph together. */
  protected setSet(value: unknown): void {
    if (value === 'lucide' || value === 'hugeicons') {
      this.iconSet.set.set(value);
    }
  }

  protected showMore(): void {
    this.limit.update((n) => n + PAGE);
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
