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
import { NgpCombobox } from 'ng-primitives/combobox';
import { uniqueId } from 'ng-primitives/utils';

import { comboValue, optionValue, RUBY_COMBO_IMPORTS, RubyComboField } from './combo-parts';
import { optionRows, type RubyPickOption } from './option';
import { provideValueAccessor } from '../choice/form-control';
import { RubySmoothCaret } from '../foundations/motion/smooth-caret';
import { requireElement } from '../foundations/targets';
import { rubyChevronsUpDown, rubySearch } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

/**
 * A text field with a list of suggestions that narrows as you type, on ng-primitives combobox
 * (arrows, Home/End, Enter, Escape). Suggestions are ranked with cmdk's command score, so
 * "dw" finds "Deniz Wiker", and the letters that matched are bold.
 *
 *   <ruby-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />
 *   <ruby-combobox [options]="people" formControlName="owner" aria-label="Owner" />
 *   <ruby-combobox [options]="people" [formField]="form.owner" aria-label="Owner" />
 */
@Component({
  selector: 'ruby-combobox',
  imports: [RubySmoothCaret, RUBY_COMBO_IMPORTS],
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
      <ruby-icon [icon]="searchIcon" />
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
        (input)="typed($event)"
        (focus)="selectLabel()"
        (click)="cb.openDropdown()"
        (keydown.enter)="enter(cb)"
      />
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
          [loading]="loading()"
          [selection]="[value()]"
          [query]="query()"
        >
        </div>
      </div>
    </ruby-field>
  `,
  styleUrls: ['./combobox.scss', './pick-panel.scss'],
})
export class RubyCombobox<T> extends RubyComboField<T | undefined> {
  protected readonly labels = injectRubyLabels();
  readonly id = input(uniqueId('ruby-combobox'));
  readonly emptyText = input<string | null>(null);
  readonly filter = input(true, { transform: booleanAttribute });
  readonly queryChange = output<string>();
  readonly compareWith = input<(a: T | undefined, b: T | undefined) => boolean>(Object.is);
  readonly options = input.required<ReadonlyArray<RubyPickOption<T>>>();
  readonly value = model<T | undefined>(undefined);
  protected readonly primitiveValue = computed(() => comboValue(this.value()));
  protected readonly control = this.value;
  protected readonly empty = undefined;
  readonly placeholder = input(this.labels.search);
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly searchIcon = rubySearch;
  protected readonly chevrons = rubyChevronsUpDown;
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** What the user typed since the list opened. While not typing, the field shows the picked label. */
  private readonly typing = signal(false);

  private readonly selected = computed(
    () => this.options().find((o) => this.compareWith()(o.value, this.value())) ?? null,
  );
  protected readonly text = computed(() =>
    this.typing() ? this.query() : (this.selected()?.label ?? ''),
  );
  protected readonly rows = computed(() =>
    optionRows(this.options(), this.filter() && this.typing() ? this.query() : '', this.loading()),
  );

  private readonly combobox = viewChild.required(NgpCombobox);

  constructor() {
    super();
    // While typing, the best match is the active one, so Enter picks it.
    afterRenderEffect(() => {
      const rows = this.rows();
      if (!this.typing() || rows.length === 0) {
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
    this.compareWith()(optionValue(a), optionValue(b));

  /**
   * Focus and a pick select the picked label, so typing replaces it. A frame later: the click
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
    this.setQuery(requireElement(event.target, HTMLInputElement).value, this.queryChange);
    this.typing.set(true);
  }

  protected pick(value: T): void {
    this.commit(optionValue(value));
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
    if (
      !this.typing() ||
      !best ||
      best.disabled === true ||
      Boolean(cb.activeDescendantManager.id())
    ) {
      return;
    }
    this.pick(best.value);
    cb.closeDropdown();
  }

  protected opened(open: boolean): void {
    if (open) {
      return;
    }
    this.typing.set(false);
    this.setQuery('', this.queryChange);
  }
}
