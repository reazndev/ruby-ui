import {
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  computed,
  input,
  model,
} from '@angular/core';
import { RubyChip, foldChip } from '../display/chip';
import { RubyLayout } from '../effects/layout';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubySlidingNumber } from '../effects/sliding-number';
import { provideValueAccessor } from '../choice/form-control';
import { RUBY_COMBO_IMPORTS, RubyChipField } from './combo-parts';
import { rubyChevronsUpDown, rubySearch } from '../icons/icons';
import { RubyPickOption, optionRows } from './option';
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
  host: { class: 'ruby-multi-select', '[attr.data-look]': 'look()' },
  template: `
    <ruby-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      ngpComboboxMultiple
      [ngpComboboxValue]="value()"
      (ngpComboboxValueChange)="picked($event)"
      [ngpComboboxDisabled]="isDisabled()"
      [ngpComboboxDropdownPlacement]="placement()"
      [ngpComboboxDropdownOffset]="offset"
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
            (animate.leave)="fold($event)">{{ o.label }}</ruby-chip>
        }
      } @else {
        <ruby-icon [icon]="searchIcon" />
      }
      <input
        rubyLayout
        ngpComboboxInput
        class="ruby-input"
        [value]="query()"
        [placeholder]="value().length && look() === 'chips' ? '' : placeholder()"
        [attr.aria-label]="label()"
        (input)="typed($event)"
        (click)="cb.openDropdown()"
        (keydown.backspace)="back()"
      />
      @if (look() === 'count' && value().length) {
        <span class="ruby-multi-count" animate.enter="ruby-chip-in" animate.leave="ruby-chip-out"><ruby-sliding-number centered [value]="value().length" /></span>
      }
      <button
        ngpComboboxButton
        type="button"
        class="ruby-combo-button"
        rubyInteractive
        tabindex="-1"
        [attr.aria-label]="labels.showOptions">
        <ruby-icon [icon]="chevrons" />
      </button>

      <div *ngpComboboxPortal ngpComboboxDropdown [rubyPickFloat]="fieldEl().nativeElement">
        <div
          rubyComboPanel
          [rubyShape]="cup"
          rubyLayer="-2"
          [combo]="cb"
          [rows]="rows()"
          [loading]="loading()"
          [selection]="value()"
          multiple>
        </div>
      </div>
    </ruby-field>
  `,
  styleUrls: ['./multi-select.scss', './combobox.scss', './pick-panel.scss'],
})
export class RubyMultiSelect<T> extends RubyChipField<T> {
  protected readonly labels = injectRubyLabels();
  readonly options = input.required<readonly RubyPickOption<T>[]>();
  readonly value = model<T[]>([]);
  protected readonly control = this.value;
  readonly look = input<RubyMultiSelectLook>('chips');
  readonly placeholder = input(this.labels.multiSelectPlaceholder);
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly searchIcon = rubySearch;
  protected readonly chevrons = rubyChevronsUpDown;

  /** Picked options in the order they were picked. */
  protected readonly chosen = computed(() =>
    this.value()
      .map((v) => this.options().find((o) => o.value === v))
      .filter((o): o is RubyPickOption<T> => !!o),
  );
  protected readonly rows = computed(() => optionRows(this.options(), this.query(), this.loading()));

  private readonly motion = inject(RubyMotion);

  protected typed(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** A pick from the list clears what was typed, ready for the next one. */
  protected picked(value: T[]): void {
    if (this.isDisabled()) return;
    this.commit(value);
    this.query.set('');
  }

  /** A chip unpicked in the list folds away like one removed with its X (which folds itself first). */
  protected fold(event: AnimationCallbackEvent): void {
    const chip = event.target as HTMLElement;
    if (this.motion.instant() || chip.offsetWidth < 1) return event.animationComplete();
    foldChip(chip, this.motion.ms(RUBY_DURATION.move)).finished.then(event.animationComplete, event.animationComplete);
  }
}
