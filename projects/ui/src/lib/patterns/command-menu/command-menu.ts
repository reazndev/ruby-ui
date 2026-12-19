import { ActiveDescendantKeyManager, type Highlightable } from '@angular/cdk/a11y';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  type TemplateRef,
  untracked,
  viewChild,
  viewChildren,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import {
  NgpDialog,
  type NgpDialogContext,
  NgpDialogManager,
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
import { RubySheetDrag, SHEET } from './sheet-drag';
import { RubyButton, RubyIconButton } from '../../actions/button';
import { RubyAnimateHeight } from '../../effects/animate-height';
import { RubyContentSwap } from '../../effects/content-swap';
import { originFrom } from '../../foundations/motion/effects';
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
import { injectHotkey, RubyHotkeys, RubyHotkeyScope } from '../../overlays/hotkeys';
import { RubyKbd } from '../../overlays/kbd';
import { RubyMenu, RubyMenuItem, RubyMenuTrigger } from '../../overlays/menu';
import { RubyOptionContent, RubyOptionEmpty, RubyOptionList } from '../../pickers/option-list';
import { injectRubyLabels } from '../../services/labels';

let nextId = 0;

/** One row of the list. Highlighted through the CDK active-descendant key manager. */
@Directive({
  selector: '[rubyCommandOption]',
  host: {
    class: 'ruby-option ruby-cmd-item',
    role: 'option',
    '[id]': 'id',
    '[attr.aria-selected]': 'active()',
    '[attr.data-active]': 'active() ? "" : null',
  },
})
export class RubyCommandOption implements Highlightable {
  readonly hit = input.required<RubyCommandHit>({ alias: 'rubyCommandOption' });
  readonly id = `ruby-cmd-opt-${nextId++}`;
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly active = signal(false);
  readonly disabled = false;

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
    RubyButton,
    RubyIconButton,
    RubyShape,
    RubyLayer,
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
  readonly placeholder = input(this.labels.search);
  /** A shortcut that opens and closes the menu from anywhere, e.g. `mod+k`. Empty for none. */
  readonly shortcut = input('');
  /** How many recent picks to list above the commands; 0 turns recents off. */
  readonly recents = input(4);
  /** localStorage key for the recent picks. */
  readonly storageKey = input('ru-command-recent');
  /** Emits each command that ran, primary or secondary. */
  readonly ran = output<RubyCommand>();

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

  protected readonly isOpen = signal(false);
  /** Opened without a trigger (by the shortcut): the palette appears in place, quickly. */
  protected readonly inPlace = signal(false);
  /** The pages the user went into, outermost first. */
  protected readonly stack = signal<readonly RubyCommand[]>([]);
  protected readonly direction = signal(1);
  protected readonly query = signal('');
  protected readonly page = computed(() => this.stack().at(-1) ?? null);
  private readonly recentIds = signal<readonly string[]>([]);

  protected readonly sections = computed<RubyCommandSection[]>(() => {
    const page = this.page();
    const query = this.query();
    const ranked = rankCommands(page?.children ?? this.commands(), query);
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
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly actionsTrigger = viewChild(NgpMenuTrigger);
  /** The action panel is open while its hotkey scope is on top. */
  private readonly actionsOpen = computed(() => this.hotkeys.scope() === `${this.scope}-actions`);

  private readonly manager = inject(NgpDialogManager);
  private readonly scroll = inject(ScrollStrategyOptions);
  private readonly vcr = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly hotkeys = inject(RubyHotkeys);
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly keys = new ActiveDescendantKeyManager(this.options, this.injector)
    .withWrap()
    .withVerticalOrientation();
  private ref: NgpDialogRef | null = null;
  /** Focus that comes back to the actions button after its panel closes goes on to the search field. */
  private refocus = false;

  constructor() {
    this.recentIds.set(this.loadRecents());
    const destroyRef = inject(DestroyRef);
    const sub = this.keys.change.subscribe(() => {
      const item = this.keys.activeItem ?? null;
      this.activeOption.set(item);
      item?.el.scrollIntoView({ block: 'nearest' });
    });
    destroyRef.onDestroy(() => {
      sub.unsubscribe();
      this.keys.destroy();
      this.ref?.close().catch((error: unknown) => reportError(error));
    });

    // A new listing highlights its first row.
    afterRenderEffect(() => {
      this.sections();
      const options = this.options();
      untracked(() =>
        options.length > 0 ? this.keys.setFirstItemActive() : this.activeOption.set(null),
      );
    });

    // The menu's own keys, live only while its scope is on top.
    injectHotkey('esc', () => this.escape(), {
      scope: this.scope,
      label: this.labels.commandEscape,
    });
    injectHotkey('mod+k', () => this.toggleActions(), {
      scope: this.scope,
      label: this.labels.commandActions,
    });
    injectHotkey('mod+k', () => this.toggleActions(), {
      scope: `${this.scope}-actions`,
      label: this.labels.commandCloseActions,
    });

    effect((onCleanup) => {
      const shortcut = this.shortcut();
      if (shortcut !== '') {
        onCleanup(
          this.hotkeys.bind(shortcut, () => (this.isOpen() ? this.close() : this.show()), {
            label: this.labels.commandOpenMenu,
          }),
        );
      }
    });

    // The highlighted item's secondary actions answer to their shortcuts, panel open or not.
    effect((onCleanup) => {
      const hit = this.activeHit();
      const actions = (hit?.command.actions ?? []).filter((a) => Boolean(a.shortcut));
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
   * a button, so the palette appears in place.
   */
  show(trigger?: HTMLElement): void {
    if (this.ref) {
      return;
    }
    const from = trigger ?? null;
    this.inPlace.set(!from);
    this.stack.set([]);
    this.query.set('');
    this.ref = this.manager.open(this.template(), {
      viewContainerRef: this.vcr,
      triggerElement: from ?? undefined,
      closeOnEscape: false,
      scrollStrategy: this.scroll.block(),
    });
    this.isOpen.set(true);
    this.ref.afterClosed.subscribe(() => {
      this.ref = null;
      this.isOpen.set(false);
    });
    afterNextRender(() => this.enter(from), { injector: this.injector });
  }

  close(): void {
    if (this.actionsOpen()) {
      this.actionsTrigger()?.hide();
    }
    this.ref?.close().catch((error: unknown) => reportError(error));
  }

  protected onInput(value: string): void {
    this.query.set(value);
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
    if (option && option !== this.keys.activeItem) {
      this.keys.setActiveItem(option);
    }
  }

  protected choose(hit: RubyCommandHit): void {
    const { command } = hit;
    if (command.children) {
      this.direction.set(1);
      this.stack.update((stack) => [...stack, ...hit.path, command]);
      this.query.set('');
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
    this.query.set('');
    this.focusField();
  }

  protected runAction(item: RubyCommand, action: RubyCommand): void {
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
      this.query.set('');
    } else if (this.stack().length > 0) {
      this.back();
    } else {
      this.close();
    }
  }

  private focusField(): void {
    afterNextRender(() => this.field()?.nativeElement.focus(), { injector: this.injector });
  }

  /** Entrance: focus the field and grow from the trigger. */
  private enter(from: HTMLElement | null): void {
    const panel = this.panel()?.nativeElement;
    if (!panel) {
      return;
    }
    this.field()?.nativeElement.focus();
    if (from && this.win?.matchMedia(SHEET).matches !== true) {
      originFrom(from, panel);
    }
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
] as const;
