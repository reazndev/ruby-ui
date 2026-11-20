import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RuIndicator } from '../foundations/indicator';
import { HoverZone, hoverZone } from '../foundations/interactions';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon } from '../icons/icon';
import { RuScrollArea } from '../layout/scroll-area';
import { ruCheck, ruMinus } from '../icons/icons';
import { RuPickOption } from './option';

/**
 * - `pill`: a soft fill that springs between rows (menus, popovers).
 * - `raised`: a +1 thumb in a −2 well, like a vertical segmented control.
 * - `tint`: a faint ruby tint, for lists that show checkboxes.
 */
export type RuOptionLook = 'pill' | 'raised' | 'tint';

const OPTION = '[role="option"]';
/** Length of the scroll area's edge fade, in px. */
const EDGE_FADE = 28;

/**
 * The body of every option list: one highlight that springs to the active option and follows the
 * pointer to the nearest option, so gaps between rows are never dead (motion rule 5). The
 * primitive (listbox, select, combobox) owns which option is active; this list shows it and asks
 * the primitive to activate what the pointer is over.
 *
 *   <ru-option-list [active]="activeId()" (activate)="activateById($event)">
 *     <div ngpSelectOption …><ru-option-content [option]="o" [selected]="…" /></div>
 *   </ru-option-list>
 */
@Component({
  selector: 'ru-option-list',
  imports: [RuIndicator, RuShape, RuScrollArea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-option-list',
    '[attr.data-look]': 'look()',
    '(pointermove)': 'moved()',
    '(pointerenter)': 'pointer.set(true)',
    '(pointerleave)': 'pointer.set(false)',
  },
  template: `
    <ru-scroll-area edge="fade">
      <div class="ru-option-track">
        <span
          class="ru-option-highlight"
          [ruIndicator]="highlight()"
          ruShape
          [attr.data-layer]="look() === 'raised' ? 1 : null"
          [attr.data-paint]="look() === 'raised' ? 'control' : null"
        ></span>
        <ng-content />
      </div>
    </ru-scroll-area>
  `,
  styleUrl: './option-list.scss',
})
export class RuOptionList {
  /** Id of the primitive's active option. */
  readonly active = input<string | null | undefined>(null);
  readonly look = input<RuOptionLook>('pill');
  /**
   * Hide the highlight unless the pointer is inside. Lists in the page pass `!focused`; lists in a
   * popup are always engaged while open.
   */
  readonly quiet = input(false, { transform: booleanAttribute });
  /** Asks the primitive to activate the option with this id (the pointer is nearest to it). */
  readonly activate = output<string>();

  protected readonly pointer = signal(false);
  protected readonly highlight = signal<HTMLElement | null>(null);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private zone: HoverZone | null = null;
  private hot: HTMLElement | null = null;

  private viewport: HTMLElement | null = null;
  private movedAt = 0;

  constructor() {
    afterNextRender(() => {
      this.viewport = this.host.querySelector<HTMLElement>('.ru-scroll-viewport');
      // The primitive owns the keyboard (focus stays on the trigger, field or listbox). -1, not
      // none: Chrome makes a scroller without focusable children a tab stop of its own.
      this.viewport?.setAttribute('tabindex', '-1');
      // A press in a gap between rows must not move focus to the viewport either.
      this.viewport?.addEventListener('mousedown', (e) => {
        if (!(e.target as Element).closest(OPTION)) e.preventDefault();
      });
      this.zone = hoverZone(this.host, OPTION, (item) => {
        this.hot = item;
        this.follow();
      });
    });
    inject(DestroyRef).onDestroy(() => this.zone?.destroy());
    afterRenderEffect({
      read: () => {
        const id = this.active();
        const engaged = !this.quiet() || this.pointer();
        const el = engaged && id ? this.host.querySelector<HTMLElement>(`#${CSS.escape(id)}`) : null;
        this.highlight.set(el);
        if (el) this.clearFade(el);
      },
    });
  }

  protected moved(): void {
    this.movedAt = performance.now();
    this.follow();
  }

  /**
   * The primitives drop the active option when the pointer leaves it, even into a gap; re-assert
   * the nearest one on every move so the highlight never blinks out between rows.
   */
  private follow(): void {
    const hot = this.hot;
    if (hot?.isConnected && hot.id && hot.id !== this.active()) this.activate.emit(hot.id);
  }

  /**
   * The primitives scroll the active option flush with the edge, where the scroll area fades it
   * out. Scroll on until it clears the fade. Not while the pointer moves: rows under the pointer
   * never scroll away from it.
   */
  private clearFade(option: HTMLElement): void {
    const vp = this.viewport;
    if (!vp || vp.scrollHeight <= vp.clientHeight || performance.now() - this.movedAt < 200) return;
    const [o, v] = [option.getBoundingClientRect(), vp.getBoundingClientRect()];
    if (o.top < v.top + EDGE_FADE) vp.scrollTop -= v.top + EDGE_FADE - o.top;
    else if (o.bottom > v.bottom - EDGE_FADE) vp.scrollTop += o.bottom - (v.bottom - EDGE_FADE);
  }
}

/** The quiet line a filtered list shows when nothing matches. */
@Component({
  selector: 'ru-option-empty',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-option-empty', role: 'status' },
  template: `No results`,
})
export class RuOptionEmpty {}

/**
 * - `check`: a trailing check on the selected option (single choice).
 * - `box`: a leading box that fills ruby when selected (several choices).
 */
export type RuOptionMark = 'check' | 'box' | 'none';

/**
 * The inside of one option row: icon, label, hint and the selection mark. The mark morphs from a
 * dash into a check (ru-icon), so selecting draws the check instead of popping it in.
 */
@Component({
  selector: 'ru-option-content',
  imports: [RuIcon, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-option-content',
    '[attr.data-checked]': 'selected() ? "" : null',
    '[attr.data-marked]': 'query() ? "" : null',
  },
  template: `
    @if (mark() === 'box') {
      <span class="ru-option-box" ruShape ruLayer="-1"><ru-icon [icon]="selected() ? check : dash" /></span>
    }
    @if (option().icon; as icon) {
      <ru-icon class="ru-option-icon" [icon]="icon" />
    }
    <span class="ru-option-label"
      >@for (part of parts(); track $index) {<span [class.ru-option-hit]="part.hit">{{ part.text }}</span>}</span
    >
    @if (option().hint; as hint) {
      <span class="ru-option-hint">{{ hint }}</span>
    }
    @if (mark() === 'check') {
      <ru-icon class="ru-option-check" [icon]="selected() ? check : dash" />
    }
  `,
  styleUrl: './option-list.scss',
})
export class RuOptionContent {
  readonly option = input.required<RuPickOption<unknown>>();
  readonly selected = input(false);
  readonly mark = input<RuOptionMark>('check');
  /** Bolds the letters of the label that match this query. */
  readonly query = input('');

  protected readonly parts = computed(() => matchParts(this.option().label, this.query()));

  protected readonly check = ruCheck;
  protected readonly dash = ruMinus;
}

/** Splits a label into runs that match the query's letters in order (greedy) and runs that don't. */
function matchParts(label: string, query: string): { text: string; hit: boolean }[] {
  const q = query.trim().toLowerCase();
  if (!q) return [{ text: label, hit: false }];
  const lower = label.toLowerCase();
  const hits = new Set<number>();
  let from = 0;
  for (const ch of q) {
    if (ch === ' ') continue;
    const at = lower.indexOf(ch, from);
    if (at < 0) break;
    hits.add(at);
    from = at + 1;
  }
  return [...label].reduce<{ text: string; hit: boolean }[]>((runs, ch, i) => {
    const hit = hits.has(i);
    const last = runs[runs.length - 1];
    if (last && last.hit === hit) last.text += ch;
    else runs.push({ text: ch, hit });
    return runs;
  }, []);
}
