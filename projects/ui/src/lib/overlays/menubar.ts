import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { NgpMenuTrigger, injectMenuTriggerState, provideMenuConfig } from 'ng-primitives/menu';
import { NgpRovingFocusItem, ngpRovingFocusGroup, provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { RuIndicator } from '../foundations/indicator';
import { hoverZone } from '../foundations/interactions';
import { RuShape } from '../foundations/shape';
import { floatConfig } from './float';

/** The surface under a menubar: a −2 well like the toolbar, or nothing for an app's title bar. */
export type RuMenubarSurface = 'well' | 'none';

const ITEM = '.ru-menubar-item';

type TriggerState = ReturnType<typeof injectMenuTriggerState>;

/**
 * A top-level entry of a menubar: opens its `ru-menu` below it. Put it on a `button`.
 *
 *   <button [ruMenubarItem]="file">File</button>
 *   <ng-template #file><ru-menu>…</ru-menu></ng-template>
 */
@Directive({
  selector: '[ruMenubarItem]',
  providers: [floatConfig(provideMenuConfig, { offset: 6, placement: 'bottom-start' })],
  hostDirectives: [
    {
      directive: NgpMenuTrigger,
      inputs: ['ngpMenuTrigger: ruMenubarItem', 'ngpMenuTriggerDisabled: disabled'],
    },
    NgpRovingFocusItem,
  ],
  host: {
    class: 'ru-menubar-item',
    role: 'menuitem',
    type: 'button',
  },
})
export class RuMenubarItem {
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
  readonly state: TriggerState = injectMenuTriggerState();

  constructor() {
    const bar = inject(RuMenubar);
    bar.register(this);
    inject(DestroyRef).onDestroy(() => bar.unregister(this));
  }
}

/**
 * A desktop-style menu bar (File, Edit, View) on the ng-primitives menu: one tab stop, arrow keys
 * between entries, and `ru-menu` panels with their submenus, checkable rows and shortcuts.
 * Once a menu is open, pointing at another entry (the nearest one, so gaps are never dead) or
 * pressing ← / → inside the menu switches to the neighbouring menu. One highlight springs
 * between the entries and stays on the open one.
 *
 *   <ru-menubar aria-label="Editor">
 *     <button [ruMenubarItem]="file">File</button>
 *     <button [ruMenubarItem]="edit">Edit</button>
 *   </ru-menubar>
 */
@Component({
  selector: 'ru-menubar',
  imports: [RuIndicator, RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RuShape],
  providers: [provideRovingFocusGroupState({ inherit: false })],
  host: {
    class: 'ru-menubar',
    role: 'menubar',
    'aria-orientation': 'horizontal',
    '[attr.data-surface]': 'surface()',
    '[attr.data-layer]': 'surface() === "well" ? -2 : null',
    '[attr.data-open]': 'openItem() ? "" : null',
  },
  template: `
    <span class="ru-menubar-highlight" [ruIndicator]="active()" [attr.data-open]="openItem() ? '' : null" ruShape></span>
    <ng-content />
  `,
  styleUrl: './menubar.scss',
})
export class RuMenubar {
  readonly surface = input<RuMenubarSurface>('well');

  private readonly items = signal<readonly RuMenubarItem[]>([]);
  private readonly hot = signal<HTMLElement | null>(null);
  private readonly focused = signal<HTMLElement | null>(null);
  /** The entry whose menu is open. */
  protected readonly openItem = computed(() => this.items().find((i) => i.state().open()) ?? null);
  /** Where the highlight sits: the open entry, else the hovered or keyboard-focused one. */
  protected readonly active = computed(() => this.openItem()?.el ?? this.hot() ?? this.focused());

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);

  constructor() {
    ngpRovingFocusGroup({ orientation: signal('horizontal'), wrap: signal(true) });

    let zone: ReturnType<typeof hoverZone> | null = null;
    afterNextRender(() => {
      zone = hoverZone(this.host, ITEM, (item) => {
        this.hot.set(item);
        // While a menu is open, the nearest entry takes over.
        const current = untracked(this.openItem);
        if (!item || !current || item === current.el) return;
        this.switchTo(this.items().find((i) => i.el === item) ?? null, 'mouse');
      });
    });
    const focusIn = (e: FocusEvent) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>(ITEM);
      this.focused.set(item?.matches(':focus-visible') ? item : null);
    };
    const focusOut = () => this.focused.set(null);
    this.host.addEventListener('focusin', focusIn);
    this.host.addEventListener('focusout', focusOut);

    // ← / → inside an open top-level menu move to the neighbouring menu. Submenus handle their own
    // arrows first (and stop them), so this only sees arrows that nothing else used.
    const keydown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      const current = this.openItem();
      if (!current) return;
      const menu = (e.target as Element | null)?.closest?.('[role="menu"]');
      if (!menu || menu.getAttribute('aria-labelledby') !== current.el.id) return;
      // A row that opens a submenu takes → itself.
      const row = (e.target as Element).closest('[aria-haspopup]');
      const rtl = getComputedStyle(this.host).direction === 'rtl';
      const forward = (e.key === 'ArrowRight') !== rtl;
      if (forward && row && row !== current.el) return;
      e.preventDefault();
      this.switchTo(this.neighbour(current, forward ? 1 : -1), 'keyboard');
    };
    this.doc.addEventListener('keydown', keydown);

    inject(DestroyRef).onDestroy(() => {
      zone?.destroy();
      this.host.removeEventListener('focusin', focusIn);
      this.host.removeEventListener('focusout', focusOut);
      this.doc.removeEventListener('keydown', keydown);
    });
  }

  /** @internal */
  register(item: RuMenubarItem): void {
    this.items.update((list) => [...list, item].sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)));
  }

  /** @internal */
  unregister(item: RuMenubarItem): void {
    this.items.update((list) => list.filter((i) => i !== item));
  }

  private neighbour(from: RuMenubarItem, step: 1 | -1): RuMenubarItem | null {
    const usable = this.items().filter((i) => !i.state().disabled() || i === from);
    const at = usable.indexOf(from);
    return usable.length > 1 ? usable[(at + step + usable.length) % usable.length] : null;
  }

  private switchTo(next: RuMenubarItem | null, origin: 'mouse' | 'keyboard'): void {
    const current = this.openItem();
    if (!next || next === current || next.state().disabled()) return;
    current?.state().hide('program');
    if (origin === 'keyboard') next.el.focus({ preventScroll: true });
    next.state().show(origin);
  }
}
