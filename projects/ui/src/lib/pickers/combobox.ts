import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { type NgpCombobox } from 'ng-primitives/combobox';
import { uniqueId } from 'ng-primitives/utils';

import {
  comboValue,
  optionValue,
  RUBY_COMBO_IMPORTS,
  RubyComboField,
  syncComboOpen,
} from './combo-parts';
import {
  compareValues,
  listOf,
  optionRows,
  pickedOptions,
  type RubyPickOption,
  sameText,
} from './option';
import { type RubyPickPlacement } from './pick-float';
import { RubyIconButton } from '../actions/button';
import { provideValueAccessor } from '../choice/form-control';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { RubySmoothCaret } from '../foundations/motion/smooth-caret';
import { requireElement } from '../foundations/targets';
import { rubyChevronsUpDown, rubyPlus, rubySearch, rubyX } from '../icons/icons';
import { injectLabelOr, injectRubyLabels } from '../services/labels';

/** The value of the create row. It never reaches `value`. */
const CREATE = Symbol('create');

/**
 * A text field with a list of suggestions that narrows as you type, on ng-primitives combobox
 * (arrows, Home/End, Enter, Escape). Suggestions are ranked with cmdk's command score, so
 * "dw" finds "Deniz Wiker", and the letters that matched are bold.
 *
 *   <ruby-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />
 *   <ruby-combobox [options]="people" formControlName="owner" aria-label="Owner" />
 *   <ruby-combobox [options]="people" [formField]="form.owner" aria-label="Owner" />
 *   <ruby-combobox [options]="tags" createLabel="Create" (create)="addTag($event)" … />
 */
@Component({
  selector: 'ruby-combobox',
  imports: [RubySmoothCaret, RubyIconButton, RUBY_COMBO_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideValueAccessor(() => RubyCombobox)],
  host: { '[attr.id]': 'null', class: 'ruby-combobox' },
  template: `
    <ruby-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      [ngpComboboxValue]="primitiveValue()"
      [ngpComboboxCompareWith]="compareOptions"
      (ngpComboboxValueChange)="pick($event)"
      (ngpComboboxOpenChange)="opened($event)"
      [ngpComboboxDisabled]="isDisabled()"
      [ngpComboboxDropdownPlacement]="placement()"
    >
      @if (searchIcon()) {
        <ruby-icon [icon]="searchGlyph" />
      }
      <input
        #input
        rubySmoothCaret
        ngpComboboxInput
        [id]="id()"
        class="ruby-input"
        [value]="text()"
        [placeholder]="placeholder()"
        [attr.aria-label]="label()"
        [attr.aria-required]="formRequired()"
        [attr.aria-invalid]="showInvalid() || null"
        [readOnly]="readonly()"
        [attr.aria-readonly]="readonly() || null"
        (input)="typed($event)"
        (focus)="focused(cb)"
        (click)="!locked() && cb.openDropdown()"
        (keydown.enter)="enter(cb)"
      />
      @if (clearable() && !locked()) {
        <button
          rubyIconButton
          type="button"
          size="sm"
          round
          class="ruby-pick-clear"
          [icon]="clearIcon"
          [attr.data-empty]="picked().length ? null : ''"
          [attr.tabindex]="picked().length ? 0 : -1"
          [attr.aria-hidden]="!picked().length || null"
          [aria-label]="labels.clear"
          (keydown.enter)="$event.stopPropagation()"
          (mousedown)="$event.preventDefault()"
          (click)="clear()"
        ></button>
      }
      <button
        ngpComboboxButton
        type="button"
        class="ruby-combo-button"
        rubyInteractive
        tabindex="-1"
        [attr.aria-label]="labels.showSuggestions"
      >
        <ruby-icon [icon]="chevrons" />
      </button>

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
          [selection]="picked()"
          [query]="query()"
          [create]="createRow()"
          (scrollEnd)="scrollEnd.emit()"
        >
        </div>
      </div>
    </ruby-field>
  `,
  styleUrls: ['./combobox.scss', './pick-panel.scss'],
})
export class RubyCombobox<T> extends RubyComboField<T | undefined> {
  protected readonly labels = injectRubyLabels();
  private readonly defaults = injectRubyDefaults('combobox');
  public readonly id = input(uniqueId('ruby-combobox'));
  public override readonly placement = input<RubyPickPlacement>(
    this.defaults.placement ?? 'bottom-start',
  );
  public readonly emptyText = input<string | null>(null);
  public readonly filter = input(true, { transform: booleanAttribute });
  public readonly queryChange = output<string>();
  public readonly compareWith = input<(a: T | undefined, b: T | undefined) => boolean>(Object.is);
  public readonly options = input.required<ReadonlyArray<RubyPickOption<T>>>();
  public readonly value = model<T | undefined>(undefined);
  protected readonly primitiveValue = computed(() => comboValue(this.value()));
  protected readonly control = this.value;
  protected readonly empty = undefined;
  public readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
  public readonly placeholder = injectLabelOr(this.placeholderOverride, 'search');
  /** The options are on their way: the open list shows skeleton rows. */
  public readonly loading = input(false, { transform: booleanAttribute });
  /**
   * The option of a picked value that `options` does not hold yet, such as a saved value before
   * a server search returns it. A fresh option in `options` wins, matched with `compareWith`.
   */
  public readonly selectedOption = input<RubyPickOption<T> | null>(null);
  /** A button in the field that clears the picked value. */
  public readonly clearable = input(this.defaults.clearable ?? false, {
    transform: booleanAttribute,
  });
  /** Whether the list is open. Bind `[(open)]` to open it from code or follow it. */
  public readonly open = model(false);
  /** Open the list when the field takes focus, not only on a click or a key. */
  public readonly openOnFocus = input(this.defaults.openOnFocus ?? false, {
    transform: booleanAttribute,
  });
  /** The magnifier at the start of the field. */
  public readonly searchIcon = input(this.defaults.searchIcon ?? true, {
    transform: booleanAttribute,
  });
  /**
   * Adds a last row that offers the typed text when no option has that label. A string shows as
   * `Create "text"`; a function returns the whole row label. Picking the row emits `(create)`.
   */
  public readonly createLabel = input<string | ((query: string) => string) | null>(null);
  /**
   * The user picked the create row. Carries the typed text, trimmed. Add the option and set
   * `value` (or the form control) to pick it; the field does not change `value` itself.
   */
  public readonly create = output<string>();
  /** The list scrolled to its last rows: append the next page to `options`. */
  public readonly scrollEnd = output<void>();

  protected readonly searchGlyph = rubySearch;
  protected readonly clearIcon = rubyX;
  protected readonly chevrons = rubyChevronsUpDown;
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** What the user typed since the list opened. While not typing, the field shows the picked label. */
  private readonly typing = signal(false);

  /** A form reset writes null: it means nothing is picked, and never reaches compareWith. */
  protected readonly picked = computed(() => listOf(this.value()));
  /** A server search (`filter` off) keeps the picked label while its results swap or load. */
  private readonly known = pickedOptions(
    this.options,
    this.picked,
    this.compareWith,
    () => !this.filter(),
    () => listOf(this.selectedOption()),
  );
  private readonly selected = computed(() => this.known()[0] ?? null);
  protected readonly text = computed(() =>
    this.typing() ? this.query() : (this.selected()?.label ?? ''),
  );
  protected readonly rows = computed(() =>
    optionRows(this.options(), this.filter() && this.typing() ? this.query() : '', this.loading()),
  );

  /** The row that offers the typed text, while no option has that label. */
  protected readonly createRow = computed((): RubyPickOption<unknown> | null => {
    const label = this.createLabel();
    const text = this.query().trim();
    if (
      label === null ||
      text === '' ||
      !this.typing() ||
      this.loading() ||
      this.options().some((o) => sameText(o.label, text))
    ) {
      return null;
    }
    return {
      value: CREATE,
      label: typeof label === 'string' ? `${label} "${text}"` : label(text),
      icon: rubyPlus,
    };
  });

  public constructor() {
    super();
    syncComboOpen(this.open, this.combobox, this.locked);
    // While typing, the best match is the active one, so Enter picks it.
    afterRenderEffect(() => {
      const rows = this.rows();
      if (!this.typing() || (rows.length === 0 && !this.createRow())) {
        return;
      }
      untracked(() => {
        const cb = this.combobox();
        if (cb.open()) {
          cb.activeDescendantManager.first({ origin: 'keyboard' });
        }
      });
    });
  }
  protected readonly compareOptions = (a: T | undefined, b: T | undefined): boolean =>
    a == null || b == null || Object.is(a, CREATE) || Object.is(b, CREATE)
      ? Object.is(a, b)
      : compareValues(this.compareWith(), optionValue(a), optionValue(b));

  protected focused(cb: NgpCombobox): void {
    this.selectLabel();
    if (this.openOnFocus() && !this.locked() && !cb.open()) {
      cb.openDropdown().catch((error: unknown) => reportError(error));
    }
  }

  /**
   * Focus, a pick and dropping a search select the picked label, so typing replaces it. A frame later: the click
   * that focused the input places its caret after the focus event.
   */
  protected selectLabel(): void {
    const input = this.input().nativeElement;
    requestAnimationFrame(() => {
      if (document.activeElement === input && !this.typing()) {
        input.select();
      }
    });
  }

  protected typed(event: Event): void {
    if (this.locked()) {
      return;
    }
    this.setQuery(requireElement(event.target, HTMLInputElement).value, this.queryChange);
    this.typing.set(true);
  }

  /**
   * The bound `ngpComboboxValue` keeps the primitive controlled: a create pick, which leaves
   * `value` as it is, never marks the create row or drops the old selection.
   */
  protected pick(value: T): void {
    if (this.locked()) {
      return;
    }
    if (Object.is(value, CREATE)) {
      this.createTyped();
      return;
    }
    this.commit(optionValue(value));
    // The computation is lazy. Read it before queryChange, whose handler may clear the options.
    this.known();
    this.typing.set(false);
    this.setQuery('', this.queryChange);
    this.selectLabel();
  }

  /**
   * Enter right after a keystroke can beat the render that makes the best match active; pick the
   * best match then, as the list shows it.
   */
  protected enter(cb: NgpCombobox): void {
    const best = this.rows().at(0);
    if (!this.typing() || Boolean(cb.activeDescendantManager.id())) {
      return;
    }
    if (best && best.disabled !== true) {
      this.pick(best.value);
    } else if (!best && this.createRow()) {
      this.createTyped();
    } else {
      return;
    }
    cb.closeDropdown();
  }

  protected clear(): void {
    this.commit(undefined);
    this.typing.set(false);
    this.setQuery('', this.queryChange);
    this.input().nativeElement.focus();
  }

  private createTyped(): void {
    const text = this.query().trim();
    this.typing.set(false);
    this.setQuery('', this.queryChange);
    this.combobox().closeDropdown();
    this.create.emit(text);
  }

  protected opened(open: boolean): void {
    // closeWhileLocked closes a list that opens anyway; the open model never reports it.
    if (open && this.readonly()) {
      return;
    }
    this.open.set(open);
    if (open) {
      return;
    }
    if (this.typing()) {
      this.selectLabel();
    }
    this.typing.set(false);
    this.setQuery('', this.queryChange);
  }
}
