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
  ViewEncapsulation,
} from '@angular/core';
import {
  ngpSelect,
  NgpSelectDropdown,
  NgpSelectInput,
  NgpSelectList,
  NgpSelectOption,
  NgpSelectPortal,
  provideSelectState,
} from 'ng-primitives/select';
import { uniqueId } from 'ng-primitives/utils';

import {
  compareValues,
  heldWhileClosing,
  isTypingKey,
  listOf,
  optionName,
  optionRows,
  pickedOptions,
  type RubyPickOption,
  typeahead,
  updateQuery,
} from './option';
import {
  RubyOptionContent,
  RubyOptionEmpty,
  RubyOptionEmptyTemplate,
  RubyOptionGroup,
  RubyOptionGroupTemplate,
  RubyOptionList,
  RubyOptionTemplate,
} from './option-list';
import { PICK_OFFSET, RubyPickFloat, type RubyPickPlacement } from './pick-float';
import { RubyIconButton } from '../actions/button';
import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RubyField, RubyInput } from '../fields/field';
import { RubySearch, RubySearchClear } from '../fields/search';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { listen } from '../foundations/dom';
import { cupShape } from '../foundations/shape/kinds';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { relatedNode, requireElement } from '../foundations/targets';
import { RubyIcon } from '../icons/icon';
import { rubyChevronsUpDown, rubySearch, rubyX } from '../icons/icons';
import { injectLabelOr, injectRubyLabels } from '../services/labels';

/**
 * - `field`: a −1 well with a chevron, like a text field.
 * - `quiet`: no paint until hovered or open, for toolbars and other dense rows.
 */
export type RubySelectLook = 'field' | 'quiet';

/** What a `rubySelectValue` template receives: the picked option. */
export interface RubySelectValueContext<T> {
  readonly $implicit: RubyPickOption<T>;
}

/**
 * Custom content for a picked value: the select's trigger, or each multi-select chip. Pass the
 * options to type it: `<ng-template [rubySelectValue]="people" let-person>`.
 */
@Directive({ selector: 'ng-template[rubySelectValue]' })
// oxlint-disable-next-line typescript/no-explicit-any -- A bare rubySelectValue infers nothing; any matches the bare rubyOption row.
export class RubySelectValueTemplate<T = any> {
  static ngTemplateContextGuard<T>(
    _dir: RubySelectValueTemplate<T>,
    _ctx: unknown,
  ): _ctx is RubySelectValueContext<T> {
    return true;
  }
  /** Only types the template context; the picker's own options are the source. */
  readonly options = input<ReadonlyArray<RubyPickOption<T>> | ''>('', {
    alias: 'rubySelectValue',
  });
  readonly template = inject<TemplateRef<RubySelectValueContext<T>>>(TemplateRef);
}

/**
 * A −1 field that opens a list to pick one value, on ng-primitives select (arrows, Home/End,
 * Enter, Escape, focus return). The list is a sunken well that slides out from under the trigger;
 * one highlight slides between rows; the picked row shows its label in bold. Type letters on the
 * closed or open select to jump to an option.
 *
 *   <ruby-select [options]="statuses" [(value)]="status" placeholder="Status" aria-label="Status" />
 *   <ruby-select search [options]="people" [(value)]="owner" placeholder="Owner" />
 *   <ruby-select look="quiet" …/>   a flat label until hovered, for toolbars
 *   <ruby-select [options]="statuses" formControlName="status" aria-label="Status" />
 *   <ruby-select [options]="statuses" [formField]="form.status" aria-label="Status" />
 *
 * `search` puts the library search field on top of the list. It takes focus on open, arrows still
 * move through the options, and results are ranked like the combobox's (cmdk's command score).
 * Typing on the closed trigger opens it with those letters. Turn `filter` off to rank on a server:
 * `(queryChange)` reports the text and the list keeps the order of `options`.
 */
@Component({
  selector: 'ruby-select',
  imports: [
    NgpSelectPortal,
    NgpSelectDropdown,
    NgpSelectOption,
    NgpSelectInput,
    NgpSelectList,
    RubyIcon,
    RubyShape,
    RubyLayer,
    RubyField,
    RubyInput,
    RubySearch,
    RubySearchClear,
    RubyOptionList,
    RubyOptionContent,
    RubyOptionEmpty,
    RubyOptionGroup,
    RubyPickFloat,
    RubyAutoSkeleton,
    RubyIconButton,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideSelectState(), provideValueAccessor(() => RubySelect)],
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-select ruby-interactive',
    'data-layer': '-1',
    '[attr.data-look]': 'look()',
    '[attr.data-labelled]': 'label() ? "" : null',
    '[attr.aria-disabled]': 'state.disabled() || null',
    '[attr.data-ruby-open]': 'state.open() ? "" : null',
    '(keydown)': 'type($event)',
    '(keydown.delete)': 'clear($event)',
    '(keydown.backspace)': 'clear($event)',
  },
  template: `
    @if (label(); as l) {
      <span class="ruby-select-label">{{ l }}</span>
    }
    @if (selected(); as o) {
      @if (valueTemplate(); as custom) {
        <span class="ruby-select-value">
          <ng-container
            [ngTemplateOutlet]="custom.template"
            [ngTemplateOutletContext]="{ $implicit: o }"
          />
        </span>
      } @else {
        @if (o.icon; as icon) {
          <ruby-icon
            class="ruby-select-icon"
            [icon]="icon"
          />
        }
        <span class="ruby-select-value">{{ o.label }}</span>
      }
    } @else {
      <span class="ruby-select-value ruby-select-placeholder">{{ placeholder() }}</span>
    }
    @if (clearable() && !locked()) {
      <button
        rubyIconButton
        type="button"
        size="sm"
        round
        class="ruby-pick-clear"
        tabindex="-1"
        aria-hidden="true"
        [icon]="clearIcon"
        [attr.data-empty]="selected() ? null : ''"
        [aria-label]="t.clear"
        (mousedown)="$event.preventDefault()"
        (click)="$event.stopPropagation(); clear()"
      ></button>
    }
    <ruby-icon
      class="ruby-select-chevron"
      [icon]="chevrons"
    />

    <div
      *ngpSelectPortal
      ngpSelectDropdown
      (focusout)="leaveDropdown($event)"
      [rubyPickFloat]="host"
      [attr.aria-label]="search() ? null : host.getAttribute('aria-label')"
    >
      <div
        class="ruby-float-surface ruby-pick-surface"
        [rubyShape]="cup"
        rubyLayer="-2"
      >
        <!-- With search, the dropdown is a dialog holding the input and a named listbox; without it,
             the dropdown itself is the listbox (ng-primitives picks the role from ngpSelectList). -->
        @if (search()) {
          <ruby-field
            class="ruby-pick-search"
            rubySearch
          >
            @if (searchIcon()) {
              <ruby-icon [icon]="searchGlyph" />
            }
            <input
              rubyInput
              ngpSelectInput
              [id]="searchId"
              [placeholder]="searchPlaceholder()"
              [value]="view().query"
              (input)="searched($event)"
            />
            <button rubySearchClear></button>
          </ruby-field>
          <ruby-option-list
            ngpSelectList
            [rubySkeleton]="view().loading"
            [attr.aria-label]="host.getAttribute('aria-label')"
            [active]="state.activeDescendantManager.id()"
            (activate)="activate($event)"
            (scrollEnd)="scrollEnd.emit()"
          >
            <ng-container [ngTemplateOutlet]="optionRows" />
          </ruby-option-list>
        } @else {
          <ruby-option-list
            [rubySkeleton]="view().loading"
            [active]="state.activeDescendantManager.id()"
            (activate)="activate($event)"
            (scrollEnd)="scrollEnd.emit()"
          >
            <ng-container [ngTemplateOutlet]="optionRows" />
          </ruby-option-list>
        }
        <ng-template #optionRows>
          @for (o of view().rows; track o.value) {
            @if (o.group && o.group !== view().rows[$index - 1]?.group) {
              <ruby-option-group
                [name]="o.group"
                [template]="groupTemplate()"
              />
            }
            <div
              class="ruby-option"
              ngpSelectOption
              [ngpSelectOptionValue]="o.value"
              [attr.aria-label]="optionName(o, !!optionTemplate() && !view().loading)"
              [ngpSelectOptionDisabled]="!!o.disabled"
            >
              <ruby-option-content
                [row]="view().loading ? undefined : optionTemplate()"
                [option]="o"
                [selected]="isSelected(o.value)"
                [query]="view().query"
              />
            </div>
          } @empty {
            <ruby-option-empty
              [text]="emptyText()"
              [template]="emptyTemplate()"
              [query]="view().query"
            />
          }
        </ng-template>
      </div>
    </div>
  `,
  styleUrls: ['./select.scss', './pick-panel.scss'],
})
export class RubySelect<T> extends RubyFormControl<T | undefined> {
  protected readonly optionName = optionName;
  protected readonly optionTemplate = contentChild(RubyOptionTemplate);
  protected readonly valueTemplate = contentChild(RubySelectValueTemplate);
  protected readonly emptyTemplate = contentChild(RubyOptionEmptyTemplate);
  protected readonly groupTemplate = contentChild(RubyOptionGroupTemplate);
  protected readonly t = injectRubyLabels();
  private readonly defaults = injectRubyDefaults('select');
  readonly options = input.required<ReadonlyArray<RubyPickOption<T>>>();
  readonly value = model<T | undefined>(undefined);
  /** How two values are matched, for object values that are not the same instance. */
  readonly compareWith = input<(a: T | undefined, b: T | undefined) => boolean>(Object.is);
  /** Above or below the trigger (see RubyPickPlacement). */
  readonly placement = input<RubyPickPlacement>(this.defaults.placement ?? 'bottom-start');
  readonly open = model(false);
  readonly look = input<RubySelectLook>('field');
  /** A quiet name at the start of the field, with the value after it, for a select without a label above it. */
  readonly label = input<string>();
  readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  readonly placeholder = injectLabelOr(this.placeholderOverride, 'selectPlaceholder');
  /** A filter field on top of the list. */
  readonly search = input(this.defaults.search ?? false, { transform: booleanAttribute });
  readonly searchPlaceholderOverride = input<string>(undefined, {
    alias: 'searchPlaceholder',
  });
  readonly searchPlaceholder = injectLabelOr(this.searchPlaceholderOverride, 'search');
  /** The magnifier at the start of the search field. */
  readonly searchIcon = input(this.defaults.searchIcon ?? true, { transform: booleanAttribute });
  /** Rank and filter options by the search text. Turn off when a server filters them. */
  readonly filter = input(true, { transform: booleanAttribute });
  /** Message shown when nothing matches. Defaults to "No results". */
  readonly emptyText = input<string | null>(null);
  /** The search text as the user types, clears it, or closes the list. */
  readonly queryChange = output<string>();
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });
  /**
   * The option of a picked value that `options` does not hold yet, such as a saved value before
   * a server search returns it. A fresh option in `options` wins, matched with `compareWith`.
   */
  readonly selectedOption = input<RubyPickOption<T> | null>(null);
  /** A button on the trigger that clears the picked value. Delete or Backspace does the same. */
  readonly clearable = input(this.defaults.clearable ?? false, { transform: booleanAttribute });
  /** The list scrolled to its last rows: append the next page to `options`. */
  readonly scrollEnd = output<void>();

  protected readonly control = this.value;
  protected readonly empty = undefined;
  /** Blocks every edit: picking and clearing. A read-only select does not open. */
  protected readonly locked = computed(() => this.isDisabled() || this.readonly());
  protected readonly state: ReturnType<typeof ngpSelect<T>> = ngpSelect<T>({
    value: this.value,
    disabled: this.isDisabled,
    compareWith: computed(() => {
      const compare = this.compareWith();
      return (a: T | undefined, b: T | undefined) => compareValues(compare, a, b);
    }),
    placement: this.placement,
    offset: signal(PICK_OFFSET),
    onValueChange: (value) => {
      if (!this.locked()) {
        this.commit(value);
      }
    },
    // ng-primitives reports the open before its overlay exists, so a close here would do nothing:
    // the constructor's read-only effect closes the list once it is open.
    onOpenChange: (open) => {
      if (!(open && this.readonly())) {
        this.open.set(open);
      }
    },
  });
  protected readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly chevrons = rubyChevronsUpDown;
  protected readonly cup = cupShape;
  protected readonly searchGlyph = rubySearch;
  protected readonly clearIcon = rubyX;
  protected readonly query = signal('');
  /** One id for both directives on the search input (ng-primitives input and select input). */
  protected readonly searchId = uniqueId('ruby-select-search');

  /** A server search (`filter` off) keeps the picked label while its results swap or load. */
  private readonly known = pickedOptions(
    this.options,
    () => listOf(this.state.value()),
    this.state.compareWith,
    () => !this.filter(),
    () => listOf(this.selectedOption()),
  );
  protected readonly selected = computed(() => this.known()[0] ?? null);
  protected readonly rows = computed(() =>
    optionRows(this.options(), this.search() && this.filter() ? this.query() : '', this.loading()),
  );

  /** ng-primitives still counts a closing list as open. */
  private readonly closing = computed(() => this.state.overlay()?.isClosing() === true);
  private readonly showing = computed(() => this.state.open() && !this.closing());
  protected readonly view = heldWhileClosing(
    () => ({ rows: this.rows(), query: this.query(), loading: this.loading() }),
    this.closing,
  );

  private readonly jump = typeahead(this.rows, () => this.activeValue() ?? this.selected()?.value);

  private readonly injector = inject(Injector);

  constructor() {
    super();
    afterRenderEffect(() => {
      const requested = this.open();
      if (this.locked()) {
        return;
      }
      untracked(() => {
        if (requested && this.closing()) {
          this.reopen().catch((error: unknown) => reportError(error));
        } else if (requested) {
          this.state.openDropdown().catch((error: unknown) => reportError(error));
        } else {
          this.state.closeDropdown();
        }
      });
    });
    this.listenWhileClosing();
    // Read only keeps focus and ARIA (unlike disabled), so ng-primitives still opens on click and
    // keys. Close at once, before the list paints; this also closes a list open when readonly turns on.
    effect(() => {
      if (this.readonly() && this.state.open()) {
        untracked(() => this.state.closeDropdown({ immediate: true }));
      }
    });
    // A closed search list starts empty next time.
    let wasOpen = false;
    effect(() => {
      const open = this.showing();
      if (wasOpen && !open) {
        untracked(() => this.setQuery(''));
      }
      wasOpen = open;
    });
  }

  /**
   * Input that arrives during the exit opens the list again. The primitive would treat it as input
   * to an open list and drop it, so it is caught on the way down.
   */
  private listenWhileClosing(): void {
    const opens = (event: Event) => {
      const onClear = requireElement(event.target, Element).closest('.ruby-pick-clear') !== null;
      if (!this.closing() || this.locked() || onClear) {
        return false;
      }
      return (
        !(event instanceof KeyboardEvent) ||
        ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)
      );
    };
    const reopen = (event: Event) => {
      if (opens(event)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        this.open.set(true);
      }
    };
    const options = { capture: true, destroyRef: inject(DestroyRef) };
    listen(this.host, 'click', reopen, options);
    listen(this.host, 'keydown', reopen, options);
  }

  /** Cancels the exit, then activates the picked or first option as the primitive's open does. */
  private async reopen(): Promise<void> {
    await this.state.portal()?.show();
    if (!this.showing()) {
      return;
    }
    this.state.dropdown()?.elementRef.nativeElement.querySelector('input')?.focus();
    // The rows held through the exit give way to the current ones in the next render.
    afterNextRender(
      () => {
        const manager = this.state.activeDescendantManager;
        const picked = this.rows().findIndex((o) => this.isSelected(o.value));
        if (picked < 0) {
          manager.first();
        } else {
          manager.activateByIndex(picked);
        }
      },
      { injector: this.injector },
    );
  }

  protected leaveDropdown(event: FocusEvent): void {
    const next = relatedNode(event.relatedTarget);
    if (next && !this.host.contains(next)) {
      super.focusLeft(event);
    }
  }

  protected override focusLeft(event: FocusEvent): void {
    if (
      this.state.dropdown()?.elementRef.nativeElement.contains(relatedNode(event.relatedTarget)) ===
      true
    ) {
      return;
    }
    super.focusLeft(event);
  }

  protected activate(id: string): void {
    this.state.activeDescendantManager.activateById(id, { origin: 'pointer', scroll: false });
  }

  /** The clear button, or Delete and Backspace on the closed trigger (`key`). */
  protected clear(key?: Event): void {
    const ignored =
      key !== undefined && (!this.clearable() || this.showing() || key.target !== this.host);
    if (ignored || this.locked() || !this.selected()) {
      return;
    }
    key?.preventDefault();
    this.commit(undefined);
  }

  protected searched(event: Event): void {
    this.setQuery(requireElement(event.target, HTMLInputElement).value);
  }

  private setQuery(text: string): void {
    updateQuery(this.query, this.queryChange, text);
  }

  protected isSelected(value: T): boolean {
    const current = this.state.value();
    return current !== undefined && current !== null && this.state.compareWith()(current, value);
  }

  /** Type-ahead: jump to the matching option, or pick it when closed (like a native select). */
  protected type(event: KeyboardEvent): void {
    if (!isTypingKey(event) || this.locked()) {
      return;
    }
    if (this.search()) {
      // Typing on the closed trigger opens it and starts the search. The next letters can arrive
      // before the search field takes focus.
      if (!this.showing()) {
        this.setQuery(this.query() + event.key);
        this.open.set(true);
      }
      return;
    }
    const match = this.jump(event.key);
    if (!match) {
      return;
    }
    if (this.showing()) {
      this.state.activeDescendantManager.activateByIndex(this.rows().indexOf(match), {
        origin: 'keyboard',
      });
    } else {
      this.state.setValue(match.value);
    }
  }

  /** The value of the highlighted option while open. */
  private activeValue(): T | undefined {
    return this.showing()
      ? this.rows()[this.state.activeDescendantManager.index()]?.value
      : undefined;
  }
}
