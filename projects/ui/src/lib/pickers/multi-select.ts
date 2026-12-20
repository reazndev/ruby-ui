import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { uniqueId } from 'ng-primitives/utils';

import { comboValue, optionValue, RUBY_COMBO_IMPORTS, RubyChipField } from './combo-parts';
import { optionRows, type RubyPickOption } from './option';
import { provideValueAccessor } from '../choice/form-control';
import { RubyChip } from '../display/chip';
import { RubyLayout } from '../effects/layout';
import { RubySlidingNumber } from '../effects/sliding-number';
import { requireElement } from '../foundations/targets';
import { rubyChevronsUpDown, rubySearch } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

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
 */
@Component({
  selector: 'ruby-multi-select',
  imports: [RUBY_COMBO_IMPORTS, RubyChip, RubyLayout, RubySlidingNumber],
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
      [ngpComboboxDisabled]="isDisabled()"
      [ngpComboboxDropdownPlacement]="placement()"
    >
      @if (look() === 'count') {
        <ruby-icon [icon]="searchIcon" />
      }
      <div
        #track
        class="ruby-chip-track"
      >
        @if (look() === 'chips') {
          @for (o of chosen(); track o.value) {
            <ruby-chip
              rubyLayout
              variant="sunken"
              [removable]="!isDisabled()"
              [removeLabel]="labels.removeItem(o.label)"
              (removed)="drop(o.value)"
              animate.enter="ruby-chip-in"
              (animate.leave)="fold($event)"
              >{{ o.label }}</ruby-chip
            >
          }
        }
        <!-- No rubyLayout: the caret must land with a new chip, and a folding chip already carries
             the entry along through layout. A glide hid the caret until it settled. -->
        <div class="ruby-multi-entry">
          <input
            ngpComboboxInput
            [id]="id()"
            class="ruby-input"
            [value]="query()"
            [placeholder]="value().length && look() === 'chips' ? '' : placeholder()"
            [attr.aria-label]="label()"
            [attr.aria-required]="formRequired()"
            [attr.aria-invalid]="showInvalid() || null"
            (input)="typed($event)"
            (click)="cb.openDropdown()"
            (keydown.backspace)="back()"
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
          [loading]="loading()"
          [selection]="value()"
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
  readonly id = input(uniqueId('ruby-multi-select'));
  readonly emptyText = input<string | null>(null);
  readonly filter = input(true, { transform: booleanAttribute });
  readonly queryChange = output<string>();
  readonly compareWith = input<(a: T | undefined, b: T | undefined) => boolean>(Object.is);
  readonly options = input.required<ReadonlyArray<RubyPickOption<T>>>();
  readonly value = model<T[]>([]);
  protected readonly primitiveValue = computed(() => this.value().map(comboValue));
  protected readonly control = this.value;
  readonly look = input<RubyMultiSelectLook>('chips');
  readonly placeholder = input(this.labels.multiSelectPlaceholder);
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly searchIcon = rubySearch;
  protected readonly chevrons = rubyChevronsUpDown;

  /** Picked options in the order they were picked. */
  protected readonly chosen = computed(() =>
    this.value().map(
      (v) => this.options().find((o) => this.same(o.value, v)) ?? { value: v, label: String(v) },
    ),
  );
  protected readonly rows = computed(() =>
    optionRows(this.options(), this.filter() ? this.query() : '', this.loading()),
  );
  protected readonly compareOptions = (a: T | undefined, b: T | undefined): boolean =>
    this.compareWith()(optionValue(a), optionValue(b));

  protected override same(a: T, b: T): boolean {
    return this.compareWith()(a, b);
  }

  protected typed(event: Event): void {
    this.setQuery(requireElement(event.target, HTMLInputElement).value, this.queryChange);
  }

  /** A pick from the list clears what was typed, ready for the next one. */
  protected picked(value: T[]): void {
    if (this.isDisabled()) {
      return;
    }
    this.commit(value.map(optionValue));
    this.setQuery('', this.queryChange);
  }
}
