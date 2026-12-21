import { ActiveDescendantKeyManager, type Highlightable } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  viewChildren,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import {
  NgpDialog,
  type NgpDialogContext,
  NgpDialogOverlay,
  type NgpDialogRef,
} from 'ng-primitives/dialog';
import { NgpMenuTrigger } from 'ng-primitives/menu';

import {
  findCommand,
  rankCommands,
  type RubyCommand,
  type RubyCommandHit,
  type RubyCommandSection,
} from './commands';
import { RubySheetDrag } from './sheet-drag';
import { RubyButton, RubyIconButton } from '../../actions/button';
import { RubyAnimateHeight } from '../../effects/animate-height';
import { RubyContentSwap } from '../../effects/content-swap';
import { RubyAutoSkeleton, skeletonSamples } from '../../feedback/auto-skeleton/auto-skeleton';
import { injectRubyDefaults } from '../../foundations/config/defaults';
import { isNonZero } from '../../foundations/numeric';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { withFallback } from '../../foundations/with-fallback';
import {
  rubyChevronLeft,
  rubyChevronRight,
  rubyCornerDownLeft,
  RubyIcon,
  rubySearch,
  rubyX,
} from '../../icons';
import {
  liveCloseGuard,
  type RubyDialogCloseGuard,
  type RubyDialogDismissal,
  RubyDialogs,
} from '../../overlays/dialog';
import { injectHotkey, RubyHotkeys, RubyHotkeyScope } from '../../overlays/hotkeys';
import { RubyKbd } from '../../overlays/kbd';
import { RubyMenu, RubyMenuItem, RubyMenuTrigger } from '../../overlays/menu';
import { RubyModalSurface, whenAllowed } from '../../overlays/modal-surface';
import { shortcutKeys } from '../../overlays/shortcut';
import {
  RubyOptionContent,
  RubyOptionEmpty,
  RubyOptionEmptyTemplate,
  RubyOptionList,
} from '../../pickers/option-list';
import { injectLabelOr, injectRubyLabels } from '../../services/labels';

let nextId = 0;

/** One row of the list. Highlighted through the CDK active-descendant key manager. */
@Directive({
  selector: '[rubyCommandOption]',
  host: {
    class: 'ruby-option ruby-cmd-item',
    role: 'option',
    '[id]': 'id',
    '[attr.aria-selected]': 'active()',
    '[attr.aria-disabled]': 'disabled || null',
    '[attr.data-active]': 'active() ? "" : null',
    '[attr.data-disabled]': 'disabled ? "" : null',
  },
})
export class RubyCommandOption implements Highlightable {
  readonly hit = input.required<RubyCommandHit>({ alias: 'rubyCommandOption' });
  readonly id = `ruby-cmd-opt-${nextId++}`;
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly active = signal(false);

  /** The key manager skips disabled rows. */
  get disabled(): boolean {
    return this.hit().command.disabled === true;
  }

  setActiveStyles(): void {
    this.active.set(true);
  }
  setInactiveStyles(): void {
    this.active.set(false);
  }
  getLabel(): string {
    return this.hit().command.label;
  }
}

/** What a `rubyCommandItem` row template receives. */
export interface RubyCommandItemContext {
  /** The row as listed, with the pages above it when a search found it further down. */
  readonly $implicit: RubyCommandHit;
  readonly command: RubyCommand;
}

/**
 * A custom inside for every command row. The row itself, its highlight, ARIA and keyboard stay
 * the menu's; the row's accessible name stays the command's label.
 *
 *   <ng-template rubyCommandItem let-hit let-command="command">…</ng-template>
 */
@Directive({ selector: 'ng-template[rubyCommandItem]' })
export class RubyCommandItemTemplate {
  static ngTemplateContextGuard(
    _dir: RubyCommandItemTemplate,
    _ctx: unknown,
  ): _ctx is RubyCommandItemContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyCommandItemContext>>(TemplateRef);
}

// Short labels, drawn as bones while results load; never read out.
const SAMPLE_LABELS = ['Sample command', 'A longer sample command', 'Sample', 'Another sample'];

/** Rows a loading menu draws as bones. Disabled, so they never take the highlight or run. */
const LOADING_SECTIONS: readonly RubyCommandSection[] = [
  {
    name: '',
    hits: skeletonSamples(SAMPLE_LABELS.length, (i) => ({
      key: `loading:${i}`,
      command: { id: `loading:${i}`, label: SAMPLE_LABELS[i], disabled: true },
      path: [],
    })),
  },
];

/** Opens a highlighted command's action panel from inside the menu, Raycast style. */
const ACTIONS_SHORTCUT = 'mod+k';

/** Whether two single-chord shortcuts name the same keys, in any order or case. */
function sameShortcut(a: string, b: string): boolean {
  const keys = (shortcut: string) => [...shortcutKeys(shortcut)].sort().join('+');
  return keys(a) === keys(b);
}

/**
 * A ⌘K command menu: a palette centred near the top that grows from its trigger (opened by its
 * shortcut, it appears in place), with a sliding highlight and key hints below. It searches
 * actions and pages (nested ones too), groups them, opens nested pages (Backspace on an empty
 * search goes back) and lists recent picks. Ranking is cmdk's command-score. ⌘K on a highlighted
 * item opens its action panel with the secondary actions and their shortcuts, Raycast style. On
 * phones it is a sheet that drags down to close.
 *
 *   <ruby-command-menu #cmd [commands]="commands" shortcut="mod+k" />
 *   <button rubyButton [rubyCommandTrigger]="cmd">Search</button>
 *
 * Built on the ng-primitives dialog (focus trap, scroll lock, focus return) and the CDK
 * active-descendant key manager: focus stays in the search field and the list follows it. The
 * menu enters its own hotkey scope while open, so its keys win over the page's.
 */
@Component({
  selector: 'ruby-command-menu',
  exportAs: 'rubyCommandMenu',
  imports: [
    NgpDialog,
    NgpDialogOverlay,
    NgTemplateOutlet,
    RubyAutoSkeleton,
    RubyButton,
    RubyIconButton,
    RubyShape,
    RubyLayer,
    RubyModalSurface,
    RubyIcon,
    RubyKbd,
    RubyOptionList,
    RubyOptionContent,
    RubyOptionEmpty,
    RubyAnimateHeight,
    RubyContentSwap,
    RubyMenu,
    RubyMenuItem,
    RubyMenuTrigger,
    RubyHotkeyScope,
    RubyCommandOption,
    RubySheetDrag,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-command-menu' },
  templateUrl: './command-menu.html',
  styleUrl: './command-menu.scss',
})
export class RubyCommandMenu {
  protected readonly labels = injectRubyLabels();
  readonly commands = input.required<readonly RubyCommand[]>();
  readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  readonly placeholder = injectLabelOr(this.placeholderOverride, 'search');
  /** A shortcut that opens and closes the menu from anywhere, e.g. `mod+k`. Empty for none. */
  readonly shortcut = input('');
  /** How many recent picks to list above the commands; 0 turns recents off. */
  readonly recents = input<number>(injectRubyDefaults('commandMenu').recents ?? 4);
  /** localStorage key for the recent picks. */
  readonly storageKey = input('ru-command-recent');
  /** Emits each command that ran, primary or secondary. */
  readonly ran = output<RubyCommand>();
  /** The search text. Bind `[(query)]` or `(queryChange)` to search on a server. */
  readonly query = model('');
  /** Whether the palette is open. `show()`, `close()`, the shortcut and every dismissal keep it in step. */
  readonly open = model(false);
  /** Ranks and filters `commands` by the query. Off: `commands` are the results, listed in their order. */
  readonly filter = input(true, { transform: booleanAttribute });
  /** The results are on their way: the list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** The line shown when nothing matches. Default "No results". */
  readonly emptyText = input<string | null>(null);
  /**
   * Asked before Escape on an empty top level, an outside click, the sheet's drag or the close
   * button closes the palette. A command that runs, `[open]="false"` and `close()` do
   * not ask. Read on every attempt, so a binding that changes while the palette is open takes
   * effect at once. See `RubyDialogCloseGuard`.
   */
  readonly canClose = input<RubyDialogCloseGuard>(true);

  protected readonly itemTemplate = contentChild(RubyCommandItemTemplate);
  protected readonly emptyTemplate = contentChild(RubyOptionEmptyTemplate);

  protected readonly icons = {
    search: rubySearch,
    back: rubyChevronLeft,
    open: rubyChevronRight,
    enter: rubyCornerDownLeft,
    close: rubyX,
  };
  protected readonly uid = nextId++;
  protected readonly listId = `ruby-cmd-list-${this.uid}`;
  protected readonly scope = `ruby-command-${this.uid}`;

  /** Opened without a trigger (by the shortcut): the palette appears in place, quickly. */
  protected readonly inPlace = signal(false);
  /** The pages the user went into, outermost first. */
  protected readonly stack = signal<readonly RubyCommand[]>([]);
  protected readonly direction = signal(1);
  protected readonly page = computed(() => this.stack().at(-1) ?? null);
  private readonly recentIds = signal<readonly string[]>([]);

  protected readonly sections = computed<RubyCommandSection[]>(() => {
    if (this.loading()) {
      return [...LOADING_SECTIONS];
    }
    const page = this.page();
    const query = this.query();
    const ranked = rankCommands(page?.children ?? this.commands(), query, this.filter());
    if (page || Boolean(query.trim()) || !isNonZero(this.recents())) {
      return ranked;
    }
    const recent = this.recentIds()
      .map((id) => findCommand(this.commands(), id))
      .filter((hit): hit is RubyCommandHit => !!hit)
      .slice(0, this.recents())
      .map((hit) => ({ ...hit, key: `recent:${hit.key}` }));
    return recent.length > 0
      ? [{ name: this.labels.commandRecent, hits: recent }, ...ranked]
      : ranked;
  });

  private readonly options = viewChildren(RubyCommandOption);
  protected readonly activeOption = signal<RubyCommandOption | null>(null);
  protected readonly activeHit = computed(() => this.activeOption()?.hit() ?? null);

  private readonly template = viewChild.required<TemplateRef<NgpDialogContext>>('panelTpl');
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly actionsTrigger = viewChild(NgpMenuTrigger);
  /** The action panel is open while its hotkey scope is on top. */
  private readonly actionsOpen = computed(() => this.hotkeys.scope() === `${this.scope}-actions`);

  private readonly dialogs = inject(RubyDialogs);
  private readonly vcr = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly hotkeys = inject(RubyHotkeys);
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly keys = new ActiveDescendantKeyManager(this.options, this.injector)
    .withWrap()
    .withVerticalOrientation();
  private ref: NgpDialogRef | null = null;
  /** The palette is playing its exit. */
  private leaving = false;
  /** Opens the palette again after its exit, when asked to during it. */
  private again: (() => void) | null = null;
  /** Focus that comes back to the actions button after its panel closes goes on to the search field. */
  private refocus = false;
  private destroyed = false;

  constructor() {
    this.recentIds.set(this.loadRecents());
    const destroyRef = inject(DestroyRef);
    const sub = this.keys.change.subscribe(() => {
      const item = this.keys.activeItem ?? null;
      this.activeOption.set(item);
      item?.el.scrollIntoView({ block: 'nearest' });
    });
    destroyRef.onDestroy(() => {
      this.destroyed = true;
      sub.unsubscribe();
      this.keys.destroy();
      this.ref?.close().catch((error: unknown) => reportError(error));
    });

    // A new listing highlights its first row that can run.
    afterRenderEffect(() => {
      this.sections();
      const first = this.options().find((o) => !o.disabled);
      untracked(() => {
        if (first) {
          this.keys.setActiveItem(first);
        } else {
          this.keys.updateActiveItem(-1);
          this.activeOption.set(null);
        }
      });
    });

    this.followOpen();

    // The menu's own keys, live only while its scope is on top.
    injectHotkey('esc', () => this.escape(), {
      scope: this.scope,
      label: this.labels.commandEscape,
    });
    injectHotkey(ACTIONS_SHORTCUT, () => this.toggleActions(), {
      scope: this.scope,
      label: this.labels.commandActions,
    });
    injectHotkey(ACTIONS_SHORTCUT, () => this.toggleActions(), {
      scope: `${this.scope}-actions`,
      label: this.labels.commandCloseActions,
    });

    // The open menu's modal scopes hide the page's keys, so the shortcut also closes it from
    // inside them. Bound there only, it never fires twice and never reaches the page. When it is
    // the actions key, that key keeps opening and closing the action panel instead.
    effect((onCleanup) => {
      const shortcut = this.shortcut();
      if (shortcut === '') {
        return;
      }
      const inside = sameShortcut(shortcut, ACTIONS_SHORTCUT)
        ? []
        : [this.scope, `${this.scope}-actions`];
      const offs = [
        this.hotkeys.bind(shortcut, () => this.show(), { label: this.labels.commandOpenMenu }),
        ...inside.map((scope) =>
          this.hotkeys.bind(shortcut, () => this.dismiss('trigger'), {
            scope,
            label: this.labels.close,
          }),
        ),
      ];
      onCleanup(() => offs.forEach((off) => off()));
    });

    // The highlighted item's secondary actions answer to their shortcuts, panel open or not.
    effect((onCleanup) => {
      const hit = this.activeHit();
      const actions = (hit?.command.actions ?? []).filter(
        (a) => Boolean(a.shortcut) && a.disabled !== true,
      );
      const offs = actions.flatMap((action) =>
        [this.scope, `${this.scope}-actions`].map((scope) =>
          this.hotkeys.bind(action.shortcut!, () => this.runAction(hit!.command, action), {
            scope,
            label: action.label,
          }),
        ),
      );
      onCleanup(() => offs.forEach((off) => off()));
    });

    effect(() => {
      const open = this.actionsOpen();
      untracked(() => {
        if (open) {
          this.refocus = true;
        } else if (this.refocus) {
          this.focusField();
        }
      });
    });
  }

  /**
   * Opens the menu. `trigger` is where it grows from. Without one (the shortcut) nobody pressed
   * a button, so the palette appears in place. `pageId` opens on that nested page, with the pages
   * above it to go back through; an id that is not a page opens the top level.
   */
  show(trigger?: HTMLElement, pageId?: string): void {
    if (this.ref) {
      if (this.leaving) {
        this.again = () => this.show(trigger, pageId);
      }
      return;
    }
    const from = trigger ?? null;
    this.inPlace.set(!from);
    this.stack.set(this.pagePath(pageId));
    this.setQuery('');
    this.ref = this.dialogs.open(this.template(), {
      viewContainerRef: this.vcr,
      origin: from ?? undefined,
      // The menu's own Escape hotkey clears the search and goes back before it closes.
      closeOnEscape: false,
      canClose: liveCloseGuard(this.canClose),
    });
    this.open.set(true);
    this.ref.closed.subscribe(() => {
      this.leaving = true;
    });
    this.ref.afterClosed.subscribe(() => {
      const { again } = this;
      this.ref = this.again = null;
      this.leaving = false;
      if (again && !this.destroyed) {
        again();
        return;
      }
      // A menu destroyed while open still closes its dialog, but has no binding left to tell.
      if (!this.destroyed) {
        this.open.set(false);
      }
    });
    this.focusField();
  }

  close(): void {
    this.again = null;
    if (this.actionsOpen()) {
      this.actionsTrigger()?.hide();
    }
    this.ref?.close().catch((error: unknown) => reportError(error));
  }

  /** Closes the palette once `canClose` allows it; a late yes for an earlier opening is ignored. */
  protected dismiss(reason: RubyDialogDismissal): void {
    const ref = this.ref;
    if (!ref) {
      return;
    }
    whenAllowed(this.dialogs.allowsClose(ref, { reason }), () => {
      if (this.ref === ref) {
        this.close();
      }
    });
  }

  /** The sheet's drag asks this before it slides the sheet out. */
  protected readonly allowsSwipe = (): boolean | Promise<boolean> =>
    this.ref ? this.dialogs.allowsClose(this.ref, { reason: 'swipe' }) : false;

  protected onInput(value: string): void {
    this.setQuery(value);
  }

  protected keydown(e: KeyboardEvent): void {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.keys.onKeydown(e);
    } else if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey) {
      const hit = this.activeHit();
      if (!hit) {
        return;
      }
      e.preventDefault();
      this.choose(hit);
    } else if (e.key === 'Backspace' && this.query() === '' && this.stack().length > 0) {
      e.preventDefault();
      this.back();
    }
  }

  /** Highlights the row the option list found nearest the pointer (no dead zones between rows). */
  protected activate(id: string): void {
    const option = this.options().find((o) => o.id === id);
    if (option && !option.disabled && option !== this.keys.activeItem) {
      this.keys.setActiveItem(option);
    }
  }

  protected choose(hit: RubyCommandHit): void {
    const { command } = hit;
    if (command.disabled === true) {
      return;
    }
    if (command.children) {
      this.direction.set(1);
      this.stack.update((stack) => [...stack, ...hit.path, command]);
      this.setQuery('');
      this.focusField();
      return;
    }
    this.remember(command);
    this.close();
    command.run?.();
    this.ran.emit(command);
  }

  protected back(): void {
    if (this.stack().length === 0) {
      return;
    }
    this.direction.set(-1);
    this.stack.update((stack) => stack.slice(0, -1));
    this.setQuery('');
    this.focusField();
  }

  protected runAction(item: RubyCommand, action: RubyCommand): void {
    if (item.disabled === true || action.disabled === true) {
      return;
    }
    this.remember(item);
    this.close();
    action.run?.();
    this.ran.emit(action);
  }

  /** The actions panel's first row is the primary action. */
  protected primaryLabel(command: RubyCommand): string {
    return command.children ? this.labels.commandOpen : this.labels.commandRun;
  }

  protected toggleActions(): void {
    const trigger = this.actionsTrigger();
    if (!trigger || !this.activeHit()) {
      return;
    }
    if (this.actionsOpen()) {
      trigger.hide('keyboard');
    } else {
      trigger.show();
    }
  }

  protected actionsFocused(): void {
    if (!this.refocus) {
      return;
    }
    this.refocus = false;
    this.focusField();
  }

  private escape(): void {
    if (this.query() !== '') {
      this.setQuery('');
    } else if (this.stack().length > 0) {
      this.back();
    } else {
      this.dismiss('escape');
    }
  }

  /** `[open]` from the app opens and closes the palette. Show and close set it back. */
  private followOpen(): void {
    afterRenderEffect(() => {
      const open = this.open();
      untracked(() => {
        if (open && (!this.ref || this.leaving)) {
          this.show();
        } else if (!open && this.ref) {
          this.close();
        }
      });
    });
  }

  /** Writes only a change, so `queryChange` never repeats the same text. */
  private setQuery(value: string): void {
    if (this.query() !== value) {
      this.query.set(value);
    }
  }

  private pagePath(pageId: string | undefined): RubyCommand[] {
    const hit = pageId === undefined ? null : findCommand(this.commands(), pageId);
    return hit?.command.children ? [...hit.path, hit.command] : [];
  }

  private focusField(): void {
    afterNextRender(() => this.field()?.nativeElement.focus(), { injector: this.injector });
  }

  private remember(command: RubyCommand): void {
    if (!isNonZero(this.recents())) {
      return;
    }
    const ids = [command.id, ...this.recentIds().filter((id) => id !== command.id)].slice(0, 12);
    this.recentIds.set(ids);
    withFallback(
      () => {
        this.win?.localStorage.setItem(this.storageKey(), JSON.stringify(ids));
      },
      () => undefined,
    );
  }

  private loadRecents(): string[] {
    return withFallback(
      () => {
        const raw = this.win?.localStorage.getItem(this.storageKey());
        const ids: unknown = raw !== null && raw !== undefined && raw !== '' ? JSON.parse(raw) : [];
        return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
      },
      () => {
        return [];
      },
    );
  }
}

/**
 * Opens a command menu on click, and is where it grows from.
 *
 *   <button rubyButton [rubyCommandTrigger]="cmd">Search</button>
 */
@Directive({
  selector: '[rubyCommandTrigger]',
  host: { 'aria-haspopup': 'dialog', '(click)': 'menu().show(host)' },
})
export class RubyCommandTrigger {
  readonly menu = input.required<RubyCommandMenu>({ alias: 'rubyCommandTrigger' });
  protected readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}

export const RubyCommandMenuImports = [
  RubyCommandMenu,
  RubyCommandTrigger,
  RubyCommandOption,
  RubyCommandItemTemplate,
] as const;
