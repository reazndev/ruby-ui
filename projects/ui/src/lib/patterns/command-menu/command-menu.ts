import { ActiveDescendantKeyManager, Highlightable } from '@angular/cdk/a11y';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgpDialog, NgpDialogContext, NgpDialogManager, NgpDialogOverlay, NgpDialogRef } from 'ng-primitives/dialog';
import { NgpMenuTrigger } from 'ng-primitives/menu';
import { RuAnimateHeight } from '../../effects/animate-height';
import { RuContentSwap } from '../../effects/content-swap';
import { RuKbd } from '../../fields/kbd';
import { RuIndicator } from '../../foundations/indicator';
import { hoverZone } from '../../foundations/interactions';
import { RU_DURATION, RU_EASE, RuMotion } from '../../foundations/motion/motion';
import { originFrom } from '../../foundations/motion/effects';
import { RuLayer, RuShape } from '../../foundations/shape';
import { RuIcon, ruChevronLeft, ruChevronRight, ruCornerDownLeft, ruEllipsis, ruSearch } from '../../icons';
import { RuMenu, RuMenuItem, RuMenuTrigger } from '../../overlays/menu';
import { RuHotkeyScope, RuHotkeys, injectHotkey } from '../hotkeys';
import { RuCommand, RuCommandHit, RuCommandSection, findCommand, rankCommands } from './commands';

/**
 * - `palette`: a centred palette near the top with a soft sliding highlight and key hints below.
 * - `raycast`: a wide launcher; icons sit on raised tiles, the highlight is sunken and the footer
 *   names the primary action next to the action panel button.
 * - `spotlight`: grows out of the trigger (a search pill) into a compact panel in place.
 *
 * Below 640px every look is a full-height sheet.
 */
export type RuCommandMenuVariant = 'palette' | 'raycast' | 'spotlight';

const SHEET = '(max-width: 640px)';
let nextId = 0;

/** One row of the list. Highlighted through the CDK active-descendant key manager. */
@Directive({
  selector: '[ruCommandOption]',
  host: {
    class: 'ru-cmd-item',
    role: 'option',
    '[id]': 'id',
    '[attr.aria-selected]': 'active()',
    '[attr.data-active]': 'active() ? "" : null',
  },
})
export class RuCommandOption implements Highlightable {
  readonly hit = input.required<RuCommandHit>({ alias: 'ruCommandOption' });
  readonly id = `ru-cmd-opt-${nextId++}`;
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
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
 * A ⌘K command menu: searches actions and pages (nested ones too), groups them, opens nested
 * pages (Backspace on an empty search goes back) and lists recent picks. Ranking is cmdk's
 * command-score. ⌘K on a highlighted item opens its action panel with the secondary actions and
 * their shortcuts, Raycast style.
 *
 *   <ru-command-menu #cmd [commands]="commands" shortcut="mod+k" />
 *   <button ruButton [ruCommandTrigger]="cmd">Search</button>
 *
 * Built on the ng-primitives dialog (focus trap, scroll lock, focus return) and the CDK
 * active-descendant key manager: focus stays in the search field and the list follows it. The
 * menu enters its own hotkey scope while open, so its keys win over the page's.
 */
@Component({
  selector: 'ru-command-menu',
  exportAs: 'ruCommandMenu',
  imports: [
    NgpDialog,
    NgpDialogOverlay,
    RuShape,
    RuLayer,
    RuIcon,
    RuKbd,
    RuIndicator,
    RuAnimateHeight,
    RuContentSwap,
    RuMenu,
    RuMenuItem,
    RuMenuTrigger,
    RuHotkeyScope,
    RuCommandOption,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-command-menu' },
  templateUrl: './command-menu.html',
  styleUrl: './command-menu.scss',
})
export class RuCommandMenu {
  readonly commands = input.required<readonly RuCommand[]>();
  readonly variant = input<RuCommandMenuVariant>('palette');
  readonly placeholder = input('Search');
  /** A shortcut that opens and closes the menu from anywhere, e.g. `mod+k`. Empty for none. */
  readonly shortcut = input('');
  /** How many recent picks to list above the commands; 0 turns recents off. */
  readonly recents = input(4);
  /** localStorage key for the recent picks. */
  readonly storageKey = input('ru-command-recent');
  /** Emits each command that ran, primary or secondary. */
  readonly ran = output<RuCommand>();

  protected readonly icons = { search: ruSearch, back: ruChevronLeft, open: ruChevronRight, enter: ruCornerDownLeft, more: ruEllipsis };
  protected readonly uid = nextId++;
  protected readonly listId = `ru-cmd-list-${this.uid}`;
  protected readonly scope = `ru-command-${this.uid}`;

  protected readonly isOpen = signal(false);
  /** The pages the user went into, outermost first. */
  protected readonly stack = signal<readonly RuCommand[]>([]);
  protected readonly direction = signal(1);
  protected readonly query = signal('');
  protected readonly page = computed(() => this.stack().at(-1) ?? null);
  private readonly recentIds = signal<readonly string[]>([]);

  protected readonly sections = computed<RuCommandSection[]>(() => {
    const page = this.page();
    const query = this.query();
    const ranked = rankCommands(page?.children ?? this.commands(), query);
    if (page || query.trim() || !this.recents()) return ranked;
    const recent = this.recentIds()
      .map((id) => findCommand(this.commands(), id))
      .filter((hit): hit is RuCommandHit => !!hit)
      .slice(0, this.recents())
      .map((hit) => ({ ...hit, key: `recent:${hit.key}` }));
    return recent.length ? [{ name: 'Recent', hits: recent }, ...ranked] : ranked;
  });

  private readonly options = viewChildren(RuCommandOption);
  protected readonly activeOption = signal<RuCommandOption | null>(null);
  protected readonly activeHit = computed(() => this.activeOption()?.hit() ?? null);

  private readonly template = viewChild.required<TemplateRef<NgpDialogContext>>('panelTpl');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');
  private readonly actionsTrigger = viewChild(NgpMenuTrigger);
  /** The action panel is open while its hotkey scope is on top. */
  private readonly actionsOpen = computed(() => this.hotkeys.scope() === `${this.scope}-actions`);

  private readonly manager = inject(NgpDialogManager);
  private readonly scroll = inject(ScrollStrategyOptions);
  private readonly vcr = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly hotkeys = inject(RuHotkeys);
  private readonly motion = inject(RuMotion);
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly keys = new ActiveDescendantKeyManager(this.options, this.injector).withWrap().withVerticalOrientation();
  private readonly triggers: HTMLElement[] = [];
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
      this.ref?.close();
    });

    // A new listing highlights its first row.
    afterRenderEffect(() => {
      this.sections();
      const options = this.options();
      untracked(() => (options.length ? this.keys.setFirstItemActive() : this.activeOption.set(null)));
    });

    // The menu's own keys, live only while its scope is on top.
    injectHotkey('esc', () => this.escape(), { scope: this.scope, label: 'Clear, back or close' });
    injectHotkey('mod+k', () => this.toggleActions(), { scope: this.scope, label: 'Actions' });
    injectHotkey('mod+k', () => this.toggleActions(), { scope: `${this.scope}-actions`, label: 'Close actions' });

    effect((onCleanup) => {
      const shortcut = this.shortcut();
      if (shortcut) onCleanup(this.hotkeys.bind(shortcut, () => (this.isOpen() ? this.close() : this.show()), { label: 'Open command menu' }));
    });

    // The highlighted item's secondary actions answer to their shortcuts, panel open or not.
    effect((onCleanup) => {
      const hit = this.activeHit();
      const actions = (hit?.command.actions ?? []).filter((a) => a.shortcut);
      const offs = actions.flatMap((action) =>
        [this.scope, `${this.scope}-actions`].map((scope) =>
          this.hotkeys.bind(action.shortcut!, () => this.runAction(hit!.command, action), { scope, label: action.label }),
        ),
      );
      onCleanup(() => offs.forEach((off) => off()));
    });

    effect(() => {
      const open = this.actionsOpen();
      untracked(() => {
        if (open) this.refocus = true;
        else if (this.refocus) this.focusField();
      });
    });
  }

  /** Opens the menu. `trigger` is where it grows from; defaults to the first `ruCommandTrigger`. */
  show(trigger?: HTMLElement): void {
    if (this.ref) return;
    const from = trigger ?? this.triggers.find((t) => t.isConnected) ?? null;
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
    if (this.actionsOpen()) this.actionsTrigger()?.hide();
    this.ref?.close();
  }

  /** Called by `ruCommandTrigger`; the first one is where a shortcut-opened menu grows from. */
  registerTrigger(el: HTMLElement): () => void {
    this.triggers.push(el);
    return () => this.triggers.splice(this.triggers.indexOf(el), 1);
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
      if (!hit) return;
      e.preventDefault();
      this.choose(hit);
    } else if (e.key === 'Backspace' && !this.query() && this.stack().length) {
      e.preventDefault();
      this.back();
    }
  }

  /** Highlights the row nearest the pointer (no dead zones between rows). */
  protected hover(option: RuCommandOption | null): void {
    if (option && option !== this.keys.activeItem) this.keys.setActiveItem(option);
  }

  protected choose(hit: RuCommandHit): void {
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
    if (!this.stack().length) return;
    this.direction.set(-1);
    this.stack.update((stack) => stack.slice(0, -1));
    this.query.set('');
    this.focusField();
  }

  protected runAction(item: RuCommand, action: RuCommand): void {
    this.remember(item);
    this.close();
    action.run?.();
    this.ran.emit(action);
  }

  /** The actions panel's first row is the primary action. */
  protected primaryLabel(command: RuCommand): string {
    return command.children ? 'Open' : 'Run';
  }

  protected toggleActions(): void {
    const trigger = this.actionsTrigger();
    if (!trigger || !this.activeHit()) return;
    if (this.actionsOpen()) trigger.hide('keyboard');
    else trigger.show();
  }

  protected actionsFocused(): void {
    if (!this.refocus) return;
    this.refocus = false;
    this.focusField();
  }

  private escape(): void {
    if (this.query()) this.query.set('');
    else if (this.stack().length) this.back();
    else this.close();
  }

  private focusField(): void {
    afterNextRender(() => this.field()?.nativeElement.focus(), { injector: this.injector });
  }

  /** Entrance: focus the field, grow from the trigger, and wire the pointer to the list. */
  private enter(from: HTMLElement | null): void {
    const panel = this.panel()?.nativeElement;
    const list = this.list()?.nativeElement;
    if (!panel || !list) return;
    this.field()?.nativeElement.focus();
    const zone = hoverZone(list, '.ru-cmd-item', (item) => this.hover(this.options().find((o) => o.el === item) ?? null));
    this.ref?.afterClosed.subscribe(() => zone.destroy());

    const sheet = this.win?.matchMedia(SHEET).matches;
    if (sheet) return;
    if (this.variant() === 'spotlight' && from) this.grow(panel, from);
    else if (from) originFrom(from, panel);
  }

  /**
   * Spotlight entrance (motion rule 1): the panel opens over the trigger and grows out of its
   * box. Width and height animate for real, so the shape engine redraws G2 corners every frame
   * and nothing inside stretches; the list fades in once there is room.
   */
  private grow(panel: HTMLElement, from: HTMLElement): void {
    const t = from.getBoundingClientRect();
    const vw = this.win?.innerWidth ?? 0;
    const width = panel.offsetWidth;
    panel.style.setProperty('--cmd-top', `${Math.max(8, t.top - 6)}px`);
    panel.style.setProperty('--cmd-left', `${Math.min(Math.max(8, t.left - 6), vw - width - 8)}px`);
    if (this.motion.instant()) return;
    const p = panel.getBoundingClientRect();
    const duration = this.motion.ms(RU_DURATION.morph);
    panel.animate(
      [
        { width: `${t.width + 12}px`, height: `${t.height + 12}px`, transform: `translate(${t.left - 6 - p.left}px, ${t.top - 6 - p.top}px)` },
        { width: `${p.width}px`, height: `${p.height}px`, transform: 'none' },
      ],
      { duration, easing: this.motion.spring },
    );
    panel
      .querySelector('.ru-cmd-body')
      ?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], { duration, easing: RU_EASE.out });
  }

  private remember(command: RuCommand): void {
    if (!this.recents()) return;
    const ids = [command.id, ...this.recentIds().filter((id) => id !== command.id)].slice(0, 12);
    this.recentIds.set(ids);
    try {
      this.win?.localStorage.setItem(this.storageKey(), JSON.stringify(ids));
    } catch {}
  }

  private loadRecents(): string[] {
    try {
      const raw = this.win?.localStorage.getItem(this.storageKey());
      const ids: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }
}

/**
 * Opens a command menu on click, and is where it grows from (also when opened by its shortcut).
 *
 *   <button ruButton [ruCommandTrigger]="cmd">Search</button>
 */
@Directive({
  selector: '[ruCommandTrigger]',
  host: { 'aria-haspopup': 'dialog', '(click)': 'menu().show(host)' },
})
export class RuCommandTrigger {
  readonly menu = input.required<RuCommandMenu>({ alias: 'ruCommandTrigger' });
  protected readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    effect((onCleanup) => onCleanup(this.menu().registerTrigger(this.host)));
  }
}

export const RU_COMMAND_MENU = [RuCommandMenu, RuCommandTrigger] as const;
