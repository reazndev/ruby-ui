import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  model,
  output,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { type NgpCombobox } from 'ng-primitives/combobox';
import { uniqueId } from 'ng-primitives/utils';

import {
  comboValue,
  optionValue,
  RUBY_COMBO_IMPORTS,
  RubyChipField,
  syncComboOpen,
} from './combo-parts';
import { compareValues, optionRows, pickedOptions, type RubyPickOption } from './option';
import { type RubyPickPlacement } from './pick-float';
import { RubySelectValueTemplate } from './select';
import { RubyIconButton } from '../actions/button';
import { provideValueAccessor } from '../choice/form-control';
import { RubyChip } from '../display/chip';
import { RubyLayout } from '../effects/layout';
import { RubySlidingNumber } from '../effects/sliding-number';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { RubySmoothCaret } from '../foundations/motion/smooth-caret';
import { requireElement } from '../foundations/targets';
import { rubyChevronsUpDown, rubySearch, rubyX } from '../icons/icons';
import { injectLabelOr, injectRubyLabels } from '../services/labels';

/**
 * - `chips`: chips sit in the field before the text, and the field grows to fit them.
 * - `count`: no chips; a rolling count in the field (picked rows in the list are tinted).
 */
export type RubyMultiSelectLook = 'chips' | 'count';

/**
 * A combobox that picks several values, on ng-primitives combobox (multiple). Picked values show
 * as chips that scale in while their neighbours glide over (rubyLayout), and fold away again.
 * Backspace in an empty field removes the last one.
 *
 *   <ruby-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />
 *   <ruby-multi-select look="count" …/>   a rolling count instead of chips
 *   <ruby-multi-select [options]="labels" formControlName="labels" aria-label="Labels" />
 *   <ruby-multi-select [maxChips]="3" [maxSelected]="5" …/>   "2 more" after three chips, five picks at most
 *
 * A `rubySelectValue` template replaces each chip's text; the chip keeps its remove button.
 */
@Component({
  selector: 'ruby-multi-select',
  imports: [
    RUBY_COMBO_IMPORTS,
    RubyChip,
    RubyLayout,
    RubySlidingNumber,
    RubyIconButton,
    RubySmoothCaret,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyMultiSelect)],
  host: { '[attr.id]': 'null', class: 'ruby-multi-select', '[attr.data-look]': 'look()' },
  template: `
    <ruby-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      ngpComboboxMultiple
      [ngpComboboxValue]="primitiveValue()"
      [ngpComboboxCompareWith]="compareOptions"
      (ngpComboboxValueChange)="picked($event)"
      (ngpComboboxOpenChange)="opened($event)"
      [ngpComboboxDisabled]="isDisabled()"
      [ngpComboboxDropdownPlacement]="placement()"
    >
      @if (searchIcon() ?? look() === 'count') {
        <ruby-icon [icon]="searchGlyph" />
      }
      <div
        #track
        class="ruby-chip-track"
      >
        @if (look() === 'chips') {
          @for (o of shownChips(); track o.value) {
            <ruby-chip
              rubyLayout
              variant="sunken"
              [removable]="!locked()"
              [removeLabel]="labels.removeItem(o.label)"
              (removed)="drop(o.value)"
              animate.enter="ruby-chip-in"
              (animate.leave)="fold($event)"
            >
              @if (chipTemplate(); as custom) {
                <ng-container
                  [ngTemplateOutlet]="custom.template"
                  [ngTemplateOutletContext]="{ $implicit: o }"
                />
              } @else {
                {{ o.label }}
              }
            </ruby-chip>
          }
          @if (hiddenChips(); as hidden) {
            <ruby-chip
              rubyLayout
              variant="sunken"
              class="ruby-multi-more"
              animate.enter="ruby-chip-in"
              animate.leave="ruby-chip-out"
              >{{ labels.moreCount(hidden) }}</ruby-chip
            >
          }
        }
        <!-- No rubyLayout: the caret must land with a new chip, and a folding chip already carries
             the entry along through layout. A glide hid the caret until it settled.
             The entry holds the drawn caret, so it moves with the text. -->
        <div class="ruby-multi-entry">
          <input
            #input
            rubySmoothCaret
            ngpComboboxInput
            [id]="id()"
            class="ruby-input"
            [value]="query()"
            [placeholder]="value().length && look() === 'chips' ? '' : placeholder()"
            [attr.aria-label]="label()"
            [attr.aria-required]="formRequired()"
            [attr.aria-invalid]="showInvalid() || null"
            [readOnly]="readonly()"
            [attr.aria-readonly]="readonly() || null"
            (input)="typed($event)"
            (focus)="focused(cb)"
            (click)="!locked() && cb.openDropdown()"
            (keydown.backspace)="back($event)"
          />
          @if (look() === 'count' && value().length) {
            <span
              class="ruby-multi-count"
              animate.enter="ruby-chip-in"
              animate.leave="ruby-chip-out"
              ><ruby-sliding-number
                centered
                [value]="value().length"
            /></span>
          }
          @if (clearable() && !locked()) {
            <button
              rubyIconButton
              type="button"
              size="sm"
              round
              class="ruby-pick-clear"
              [icon]="clearIcon"
              [attr.data-empty]="value().length ? null : ''"
              [attr.tabindex]="value().length ? 0 : -1"
              [attr.aria-hidden]="!value().length || null"
              [aria-label]="labels.clear"
              (keydown.enter)="$event.stopPropagation()"
              (mousedown)="$event.preventDefault()"
              (click)="clear(input)"
            ></button>
          }
          <button
            ngpComboboxButton
            type="button"
            class="ruby-combo-button"
            rubyInteractive
            tabindex="-1"
            [attr.aria-label]="labels.showOptions"
          >
            <ruby-icon [icon]="chevrons" />
          </button>
        </div>
      </div>

      <div
        *ngpComboboxPortal
        ngpComboboxDropdown
        [rubyPickFloat]="fieldEl().nativeElement"
      >
        <div
          rubyComboPanel
          [rubyShape]="cup"
          rubyLayer="-2"
          [combo]="cb"
          [rows]="rows()"
          [emptyText]="emptyText()"
          [row]="optionTemplate()"
          [emptyTemplate]="emptyTemplate()"
          [groupTemplate]="groupTemplate()"
          [loading]="loading()"
          [selection]="value()"
          [query]="query()"
          (scrollEnd)="scrollEnd.emit()"
          multiple
        >
        </div>
      </div>
    </ruby-field>
  `,
  styleUrls: ['./multi-select.scss', './combobox.scss', './pick-panel.scss'],
})
export class RubyMultiSelect<T> extends RubyChipField<T> {
  protected readonly labels = injectRubyLabels();
  private readonly defaults = injectRubyDefaults('multiSelect');
  public readonly id = input(uniqueId('ruby-multi-select'));
  public override readonly placement = input<RubyPickPlacement>(
    this.defaults.placement ?? 'bottom-start',
  );
  public readonly emptyText = input<string | null>(null);
  public readonly filter = input(true, { transform: booleanAttribute });
  public readonly queryChange = output<string>();
  public readonly compareWith = input<(a: T | undefined, b: T | undefined) => boolean>(Object.is);
  public readonly options = input.required<ReadonlyArray<RubyPickOption<T>>>();
  public readonly value = model<T[]>([]);
  protected readonly primitiveValue = computed(() => this.value().map(comboValue));
  protected readonly control = this.value;
  public readonly look = input<RubyMultiSelectLook>('chips');
  public readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  public readonly placeholder = injectLabelOr(this.placeholderOverride, 'multiSelectPlaceholder');
  /** The options are on their way: the open list shows skeleton rows. */
  public readonly loading = input(false, { transform: booleanAttribute });
  /**
   * The options of picked values that `options` does not hold yet, such as saved values before a
   * server search returns them. A fresh option in `options` wins, matched with `compareWith`.
   */
  public readonly selectedOptions = input<ReadonlyArray<RubyPickOption<T>>>([]);
  /** A button in the field that removes every picked value. */
  public readonly clearable = input(this.defaults.clearable ?? false, {
    transform: booleanAttribute,
  });
  /** Whether the list is open. Bind `[(open)]` to open it from code or follow it. */
  public readonly open = model(false);
  /** Open the list when the field takes focus, not only on a click or a key. */
  public readonly openOnFocus = input(this.defaults.openOnFocus ?? false, {
    transform: booleanAttribute,
  });
  /** The magnifier at the start of the field. Unset, only the `count` look shows it. */
  public readonly searchIcon = input<boolean | undefined, unknown>(
    this.defaults.searchIcon ?? undefined,
    {
      transform: (v: unknown) => (v === undefined ? undefined : booleanAttribute(v)),
    },
  );
  /** The most chips the field shows; the rest fold into one "N more" chip. Unset shows all. */
  public readonly maxChips = input<number | null>(null);
  /** The most values the user can pick. At the limit, the other options are disabled. */
  public readonly maxSelected = input<number | null>(null);
  /** The list scrolled to its last rows: append the next page to `options`. */
  public readonly scrollEnd = output<void>();

  protected readonly chipTemplate = contentChild(RubySelectValueTemplate);
  protected readonly searchGlyph = rubySearch;
  protected readonly clearIcon = rubyX;
  protected readonly chevrons = rubyChevronsUpDown;

  /** A server search (`filter` off) keeps the picked labels while its results swap or load. */
  private readonly known = pickedOptions(
    this.options,
    this.value,
    this.compareWith,
    () => !this.filter(),
    this.selectedOptions,
  );
  /** Picked options in the order they were picked. */
  protected readonly chosen = computed(() => {
    const known = this.known();
    return this.value().map((v, i) => known[i] ?? { value: v, label: String(v) });
  });
  protected readonly shownChips = computed(() => {
    const limit = this.maxChips();
    return limit === null ? this.chosen() : this.chosen().slice(0, Math.max(0, limit));
  });
  protected readonly hiddenChips = computed(() => this.chosen().length - this.shownChips().length);
  private readonly full = computed(() => {
    const max = this.maxSelected();
    return max !== null && this.value().length >= max;
  });
  protected readonly rows = computed(() => {
    const rows = optionRows(this.options(), this.filter() ? this.query() : '', this.loading());
    if (!this.full()) {
      return rows;
    }
    const value = this.value();
    return rows.map((o) =>
      o.disabled === true || value.some((v) => this.same(v, o.value))
        ? o
        : { ...o, disabled: true },
    );
  });
  private readonly caret = viewChild.required(RubySmoothCaret);

  public constructor() {
    super();
    syncComboOpen(this.open, this.combobox, this.locked);
  }

  protected readonly compareOptions = (a: T | undefined, b: T | undefined): boolean =>
    compareValues(this.compareWith(), optionValue(a), optionValue(b));

  protected override same(a: T, b: T): boolean {
    return this.compareWith()(a, b);
  }

  protected opened(open: boolean): void {
    // closeWhileLocked closes a list that opens anyway; the open model never reports it.
    if (open && this.readonly()) {
      return;
    }
    this.open.set(open);
  }

  protected focused(cb: NgpCombobox): void {
    if (this.openOnFocus() && !this.locked() && !cb.open()) {
      cb.openDropdown().catch((error: unknown) => reportError(error));
    }
  }

  /** Text left in the field would read as picked and hide options the next time it opens. */
  protected override focusLeft(event: FocusEvent): void {
    if (this.hasLeft(event)) {
      this.setQuery('', this.queryChange);
    }
    super.focusLeft(event);
  }

  protected clear(input: HTMLInputElement): void {
    this.commit([]);
    this.setQuery('', this.queryChange);
    input.focus();
  }

  /** Behind the "N more" chip the last value has no chip to fold, so it goes at once. */
  protected override back(event: Event): void {
    if (this.hiddenChips() > 0 && !this.locked() && this.query() === '') {
      this.commit(this.value().slice(0, -1));
      return;
    }
    super.back(event);
  }

  protected typed(event: Event): void {
    if (this.locked()) {
      return;
    }
    this.setQuery(requireElement(event.target, HTMLInputElement).value, this.queryChange);
  }

  /** A pick from the list clears what was typed, ready for the next one. */
  protected picked(value: T[]): void {
    const max = this.maxSelected();
    if (this.locked() || (max !== null && value.length > max)) {
      return;
    }
    this.commit(value.map(optionValue));
    // The computation is lazy. Read it before queryChange, whose handler may clear the options.
    this.known();
    if (this.query() !== '') {
      this.caret().land();
    }
    this.setQuery('', this.queryChange);
  }
}
