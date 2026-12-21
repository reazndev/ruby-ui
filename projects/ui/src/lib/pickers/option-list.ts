import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  output,
  signal,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';

import { type RubyPickOption } from './option';
import { listen } from '../foundations/dom';
import { RubyFuse } from '../foundations/fuse/fuse';
import { RubyIndicator } from '../foundations/indicator/indicator';
import { type HoverZone, hoverZone } from '../foundations/interactions/hover-zone';
import { lastModality, trackModality } from '../foundations/interactions/modality';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { RubyIcon } from '../icons/icon';
import { RubyScrollArea } from '../layout/scroll-area';
import { RUBY_SCROLL_FADE } from '../layout/scroll-metrics';
import { injectRubyLabels } from '../services/labels';

/**
 * - `pill`: a soft fill that springs between rows (menus, popovers).
 * - `thumb`: a sunken pill that springs between rows.
 */
export type RubyOptionLook = 'pill' | 'thumb';

const OPTION = '[role="option"]';
const PICKED = '.ruby-listbox-row[data-selected], :has(> .ruby-option-content[data-checked])';

/**
 * The body of every option list: one highlight that springs to the active option and follows the
 * pointer to the nearest option, so gaps between rows are never dead (motion rule 5). The
 * primitive (listbox, select, combobox) owns which option is active; this list shows it and asks
 * the primitive to activate what the pointer is over.
 *
 *   <ruby-option-list [active]="activeId()" (activate)="activateById($event)">
 *     <div ngpSelectOption …><ruby-option-content [option]="o" [selected]="…" /></div>
 *   </ruby-option-list>
 */
@Component({
  selector: 'ruby-option-list',
  imports: [RubyFuse, RubyIndicator, RubyShape, RubyScrollArea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-option-list',
    '[attr.data-look]': 'look()',
    '(pointermove)': 'moved()',
    '(pointerenter)': 'pointer.set(true)',
    '(pointerleave)': 'pointer.set(false)',
  },
  template: `
    <ruby-scroll-area
      edge="fade"
      [focusable]="false"
    >
      <div class="ruby-option-track">
        @if (multiple()) {
          <ruby-fuse
            [items]="option"
            [on]="picked"
            [paint]="look() === 'thumb' ? 'well' : 'tint'"
          />
        }
        <span
          class="ruby-option-highlight"
          [rubyIndicator]="highlight()"
          rubyShape
          [attr.data-layer]="look() === 'thumb' ? -1 : null"
        ></span>
        <ng-content />
      </div>
    </ruby-scroll-area>
  `,
  styleUrl: './option-list.scss',
})
export class RubyOptionList {
  /** Id of the primitive's active option. */
  readonly active = input<string | null | undefined>(null);
  readonly look = input<RubyOptionLook>('pill');
  /** Adjacent selections share one continuous fill. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /**
   * Hide the highlight unless the pointer is inside. Lists in the page pass `!focused`; lists in a
   * popup are always engaged while open.
   */
  readonly quiet = input(false, { transform: booleanAttribute });
  /** Id of the option the highlight rests on while the list is quiet and the pointer is away. */
  readonly rest = input<string | null>(null);
  /** Asks the primitive to activate the option with this id (the pointer is nearest to it). */
  readonly activate = output<string>();
  /**
   * The user scrolled to the last rows: load the next page. Fires once per arrival, and again
   * after the list grows or the user scrolls back up and down.
   */
  readonly scrollEnd = output<void>();

  protected readonly option = OPTION;
  protected readonly picked = PICKED;
  protected readonly pointer = signal(false);
  protected readonly highlight = signal<HTMLElement | null>(null);

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private zone: HoverZone | null = null;
  private hot: HTMLElement | null = null;

  private viewport: HTMLElement | null = null;
  private movedAt = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    trackModality();
    afterNextRender(() => {
      this.ignoreRestingPointer(destroyRef);
      this.viewport = this.host.querySelector<HTMLElement>('.ruby-scroll-viewport');
      // The primitive owns the keyboard: a press in a gap between rows must not focus the viewport.
      if (this.viewport) {
        listen(
          this.viewport,
          'mousedown',
          (e) => {
            if (!requireElement(e.target, Element).closest(OPTION)) {
              e.preventDefault();
            }
          },
          { destroyRef },
        );
        this.watchEnd(this.viewport, destroyRef);
      }
      this.zone = hoverZone(this.host, OPTION, (item) => {
        this.hot = item;
        this.follow();
      });
    });
    destroyRef.onDestroy(() => this.zone?.destroy());
    afterRenderEffect({
      read: () => {
        const engaged = !this.quiet() || this.pointer();
        const id = engaged ? (this.active() ?? this.rest()) : this.rest();
        const el =
          id !== null && id !== ''
            ? this.host.querySelector<HTMLElement>(`#${CSS.escape(id)}`)
            : null;
        this.highlight.set(el);
        if (el && engaged) {
          this.clearFade(el);
        }
      },
    });
  }

  /**
   * The browser also reports a pointer entering a row that slid, scrolled or filtered in under it.
   * The primitives would then activate that row over the one the keyboard is on. A real move
   * activates through `moved`.
   */
  private ignoreRestingPointer(destroyRef: DestroyRef): void {
    const ignored = new WeakSet<EventTarget>();
    const options = { capture: true, destroyRef };
    listen(
      this.host,
      'pointerenter',
      (event) => {
        if (event.target && event.target !== this.host && lastModality() === 'keyboard') {
          ignored.add(event.target);
          event.stopPropagation();
        }
      },
      options,
    );
    listen(
      this.host,
      'pointerleave',
      (event) => {
        if (event.target && ignored.delete(event.target)) {
          event.stopPropagation();
        }
      },
      options,
    );
  }

  private watchEnd(viewport: HTMLElement, destroyRef: DestroyRef): void {
    let reachedAt: number | null = null;
    listen(
      viewport,
      'scroll',
      () => {
        const { scrollTop, clientHeight, scrollHeight } = viewport;
        const atEnd = scrollTop + clientHeight >= scrollHeight - 2 * RUBY_SCROLL_FADE;
        if (!atEnd) {
          reachedAt = null;
        } else if (reachedAt !== scrollHeight) {
          reachedAt = scrollHeight;
          this.scrollEnd.emit();
        }
      },
      { destroyRef, passive: true },
    );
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
    if (hot?.isConnected === true && Boolean(hot.id) && hot.id !== this.active()) {
      this.activate.emit(hot.id);
    }
  }

  /**
   * The primitives scroll the active option flush with the edge, where the scroll area fades it
   * out. Scroll on until it clears the fade. Not while the pointer moves: rows under the pointer
   * never scroll away from it.
   */
  private clearFade(option: HTMLElement): void {
    const vp = this.viewport;
    if (!vp || vp.scrollHeight <= vp.clientHeight || performance.now() - this.movedAt < 200) {
      return;
    }
    const [o, v] = [option.getBoundingClientRect(), vp.getBoundingClientRect()];
    if (o.top < v.top + RUBY_SCROLL_FADE) {
      vp.scrollTop -= v.top + RUBY_SCROLL_FADE - o.top;
    } else if (o.bottom > v.bottom - RUBY_SCROLL_FADE) {
      vp.scrollTop += o.bottom - (v.bottom - RUBY_SCROLL_FADE);
    }
  }
}

/** What a `rubyOption` row template receives. */
export interface RubyOptionContext<T> {
  readonly $implicit: RubyPickOption<T>;
  readonly selected: boolean;
}

/** What a `rubyOptionEmpty` template receives: the query that matched nothing. */
export interface RubyOptionEmptyContext {
  readonly $implicit: string;
}

/** What a `rubyOptionGroup` template receives: the group name. */
export interface RubyOptionGroupContext {
  readonly $implicit: string;
}

/**
 * A custom row for select, combobox and multi-select. Pass the options to type the row:
 * `<ng-template [rubyOption]="people" let-person>` gives `person` the option type. A bare
 * `rubyOption` keeps the untyped row of earlier versions.
 */
@Directive({ selector: 'ng-template[rubyOption]' })
// oxlint-disable-next-line typescript/no-explicit-any -- A bare rubyOption infers nothing; any keeps templates written before typing compiling.
export class RubyOptionTemplate<T = any> {
  static ngTemplateContextGuard<T>(
    _dir: RubyOptionTemplate<T>,
    _ctx: unknown,
  ): _ctx is RubyOptionContext<T> {
    return true;
  }
  /** Only types the template context; the picker's own options are the rows. */
  readonly options = input<ReadonlyArray<RubyPickOption<T>> | ''>('', { alias: 'rubyOption' });
  readonly template = inject<TemplateRef<RubyOptionContext<T>>>(TemplateRef);
}

/** Custom content for the line a filtered list shows when nothing matches. */
@Directive({ selector: 'ng-template[rubyOptionEmpty]' })
export class RubyOptionEmptyTemplate {
  static ngTemplateContextGuard(
    _dir: RubyOptionEmptyTemplate,
    _ctx: unknown,
  ): _ctx is RubyOptionEmptyContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyOptionEmptyContext>>(TemplateRef);
}

/** Custom content for a group heading. */
@Directive({ selector: 'ng-template[rubyOptionGroup]' })
export class RubyOptionGroupTemplate {
  static ngTemplateContextGuard(
    _dir: RubyOptionGroupTemplate,
    _ctx: unknown,
  ): _ctx is RubyOptionGroupContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyOptionGroupContext>>(TemplateRef);
}

/** The quiet line a filtered list shows when nothing matches. */
@Component({
  selector: 'ruby-option-empty',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-option-empty', role: 'status' },
  template: `
    @if (template(); as custom) {
      <ng-container
        [ngTemplateOutlet]="custom.template"
        [ngTemplateOutletContext]="{ $implicit: query() }"
      />
    } @else {
      {{ text() ?? labels.noResults }}
    }
  `,
})
export class RubyOptionEmpty {
  readonly text = input<string | null>(null);
  /** Replaces the text. */
  readonly template = input<RubyOptionEmptyTemplate>();
  /** The query that matched nothing, for the template. */
  readonly query = input('');
  protected readonly labels = injectRubyLabels();
}

/** The heading above consecutive options of one group. Hidden from screen readers: each option names its group. */
@Component({
  selector: 'ruby-option-group',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-option-group', 'aria-hidden': 'true' },
  template: `
    @if (template(); as custom) {
      <ng-container
        [ngTemplateOutlet]="custom.template"
        [ngTemplateOutletContext]="{ $implicit: name() }"
      />
    } @else {
      {{ name() }}
    }
  `,
})
export class RubyOptionGroup {
  readonly name = input.required<string>();
  readonly template = input<RubyOptionGroupTemplate>();
}

/**
 * The inside of one option row: icon, label and hint. A selected option shows no mark: its label
 * turns bold, and a list with several picks tints the row (`ruby-option-list multiple`), so nothing
 * appears or moves when the selection changes.
 */
@Component({
  selector: 'ruby-option-content',
  imports: [RubyIcon, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-option-content',
    '[attr.data-checked]': 'selected() ? "" : null',
    '[attr.data-marked]': 'query() ? "" : null',
  },
  template: `
    @if (row(); as custom) {
      <ng-container
        [ngTemplateOutlet]="custom.template"
        [ngTemplateOutletContext]="{ $implicit: option(), selected: selected() }"
      />
    } @else {
      @if (option().icon; as icon) {
        <ruby-icon
          class="ruby-option-icon"
          [icon]="icon"
        />
      }
      <span class="ruby-option-label">
        @for (part of parts(); track $index) {
          <span [class.ruby-option-hit]="part.hit">{{ part.text }}</span>
        }
      </span>
      @if (option().hint; as hint) {
        <span class="ruby-option-hint">{{ hint }}</span>
      }
    }
  `,
  styleUrl: './option-list.scss',
})
export class RubyOptionContent {
  readonly row = input<RubyOptionTemplate<unknown>>();
  readonly option = input.required<RubyPickOption<unknown>>();
  readonly selected = input(false);
  /** Bolds the letters of the label that match this query. */
  readonly query = input('');

  protected readonly parts = computed(() => matchParts(this.option().label, this.query()));
}

/** Splits a label into runs that match the query's letters in order (greedy) and runs that don't. */
function matchParts(label: string, query: string): Array<{ text: string; hit: boolean }> {
  const q = query.trim().toLowerCase();
  if (q === '') {
    return [{ text: label, hit: false }];
  }
  const lower = label.toLowerCase();
  const hits = new Set<number>();
  let from = 0;
  for (const ch of q) {
    if (ch === ' ') {
      continue;
    }
    const at = lower.indexOf(ch, from);
    if (at < 0) {
      break;
    }
    hits.add(at);
    from = at + 1;
  }
  return [...label].reduce<Array<{ text: string; hit: boolean }>>((runs, ch, i) => {
    const hit = hits.has(i);
    const last = runs[runs.length - 1];
    if (Boolean(last) && last.hit === hit) {
      last.text += ch;
    } else {
      runs.push({ text: ch, hit });
    }
    return runs;
  }, []);
}

export const RubyOptionListImports = [
  RubyOptionList,
  RubyOptionContent,
  RubyOptionEmpty,
  RubyOptionGroup,
] as const;
