import {
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  computed,
  input,
  model,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { RubyChip, foldChip } from '../display/chip';
import { RubyLayout } from '../effects/layout';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubySlidingNumber } from '../effects/sliding-number';
import { RUBY_COMBO_IMPORTS } from './combo-parts';
import { rubyChevronsUpDown, rubySearch } from '../icons/icons';
import { RubyPickOption, loadingOptions, rankOptions } from './option';

/**
 * - `chips`: chips sit in the field before the text, and the field grows to fit them.
 * - `count`: no chips; a rolling count in the field (ticks in the list show which).
 */
export type RubyMultiSelectLook = 'chips' | 'count';

/**
 * A combobox that picks several values, on ng-primitives combobox (multiple). Picked values show
 * as chips that scale in while their neighbours glide over (rubyLayout), and fold away again.
 * Backspace in an empty field removes the last one.
 *
 *   <ruby-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />
 *   <ruby-multi-select look="count" …/>   a rolling count instead of chips
 */
@Component({
  selector: 'ruby-multi-select',
  imports: [RUBY_COMBO_IMPORTS, RubyChip, RubyLayout, RubySlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-multi-select', '[attr.data-look]': 'look()' },
  template: `
    <ruby-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      ngpComboboxMultiple
      [ngpComboboxValue]="value()"
      (ngpComboboxValueChange)="changed($event)"
      [ngpComboboxDisabled]="disabled()"
      ngpComboboxDropdownPlacement="bottom-start"
      [ngpComboboxDropdownOffset]="6"
    >
      @if (look() === 'chips') {
        @for (o of chosen(); track o.value) {
          <ruby-chip rubyLayout variant="sunken" removable [removeLabel]="'Remove ' + o.label" (removed)="drop(o.value)" animate.enter="ruby-chip-in" (animate.leave)="fold($event)">{{ o.label }}</ruby-chip>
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
        <span class="ruby-multi-count" animate.enter="ruby-chip-in" animate.leave="ruby-chip-out"><ruby-sliding-number [value]="value().length" /></span>
      }
      <button ngpComboboxButton type="button" class="ruby-combo-button" tabindex="-1" aria-label="Show options">
        <ruby-icon [icon]="chevrons" />
      </button>

      <div *ngpComboboxPortal ngpComboboxDropdown [rubyPickFloat]="fieldEl().nativeElement">
        <div class="ruby-float-surface ruby-pick-surface" rubyShape rubyLayer="1">
          <ruby-option-list
            [rubySkeleton]="loading()"
            [look]="look() === 'count' ? 'tint' : 'pill'"
            [active]="cb.activeDescendantManager.id()"
            (activate)="cb.activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
          >
            @for (o of rows(); track o.value) {
              <div class="ruby-option" ngpComboboxOption [ngpComboboxOptionValue]="o.value" [ngpComboboxOptionDisabled]="!!o.disabled">
                <ruby-option-content [option]="o" [selected]="value().includes(o.value)" mark="box" />
              </div>
            } @empty {
              <ruby-option-empty />
            }
          </ruby-option-list>
        </div>
      </div>
    </ruby-field>
  `,
  styleUrls: ['./multi-select.scss', './combobox.scss', './pick-panel.scss'],
})
export class RubyMultiSelect<T> {
  readonly options = input.required<readonly RubyPickOption<T>[]>();
  readonly value = model<T[]>([]);
  readonly look = input<RubyMultiSelectLook>('chips');
  readonly placeholder = input('Add');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly searchIcon = rubySearch;
  protected readonly chevrons = rubyChevronsUpDown;
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });
  protected readonly query = signal('');

  /** Picked options in the order they were picked. */
  protected readonly chosen = computed(() =>
    this.value()
      .map((v) => this.options().find((o) => o.value === v))
      .filter((o): o is RubyPickOption<T> => !!o),
  );
  private readonly shown = computed(() => rankOptions(this.options(), this.query()));
  protected readonly rows = computed(() => (this.loading() ? loadingOptions<T>() : this.shown()));

  private readonly chips = viewChildren(RubyChip);
  private readonly motion = inject(RubyMotion);

  protected typed(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** A pick from the list clears what was typed, ready for the next one. */
  protected changed(value: T[]): void {
    this.value.set(value);
    this.query.set('');
  }

  /** A chip unticked in the list folds away like one removed with its X (which folds itself first). */
  protected fold(event: AnimationCallbackEvent): void {
    const chip = event.target as HTMLElement;
    if (this.motion.instant() || chip.offsetWidth < 1) return event.animationComplete();
    foldChip(chip, this.motion.ms(RUBY_DURATION.enter)).finished.then(event.animationComplete, event.animationComplete);
  }

  protected drop(value: T): void {
    this.value.update((list) => list.filter((v) => v !== value));
  }

  protected back(): void {
    if (this.query()) return;
    const last = this.chips().at(-1);
    if (last) last.remove();
    else this.value.update((list) => list.slice(0, -1));
  }
}
