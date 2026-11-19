import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  model,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { RuChip } from '../display/chip';
import { RuLayout } from '../effects/layout';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RU_COMBO_IMPORTS } from './combo-parts';
import { ruChevronsUpDown, ruSearch } from '../icons/icons';
import { RuPickOption, rankOptions } from './option';

/**
 * - `inside`: chips sit in the field before the text, and the field grows to fit them.
 * - `below`: the field stays a pill; chips gather under it.
 * - `count`: no chips; a rolling count in the field (ticks in the list show which).
 */
export type RuMultiSelectLook = 'inside' | 'below' | 'count';

/**
 * A combobox that picks several values, on ng-primitives combobox (multiple). Picked values show
 * as chips that scale in, glide when others move (ruLayout) and play out when removed.
 * Backspace in an empty field removes the last one.
 *
 *   <ru-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />
 */
@Component({
  selector: 'ru-multi-select',
  imports: [RU_COMBO_IMPORTS, RuChip, RuLayout, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-multi-select', '[attr.data-look]': 'look()' },
  template: `
    <ru-field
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
      @if (look() === 'inside') {
        @for (o of chosen(); track o.value) {
          <ru-chip ruLayout variant="sunken" removable [removeLabel]="'Remove ' + o.label" (removed)="drop(o.value)" animate.enter="ru-chip-in" animate.leave="ru-chip-out">{{ o.label }}</ru-chip>
        }
      } @else {
        <ru-icon [icon]="searchIcon" />
      }
      <input
        ruLayout
        ngpComboboxInput
        class="ru-input"
        [value]="query()"
        [placeholder]="value().length && look() === 'inside' ? '' : placeholder()"
        [attr.aria-label]="label()"
        (input)="typed($event)"
        (click)="cb.openDropdown()"
        (keydown.backspace)="back()"
      />
      @if (look() === 'count' && value().length) {
        <span class="ru-multi-count" animate.enter="ru-chip-in" animate.leave="ru-chip-out"><ru-sliding-number [value]="value().length" /></span>
      }
      <button ngpComboboxButton type="button" class="ru-combo-button" tabindex="-1" aria-label="Show options">
        <ru-icon [icon]="chevrons" />
      </button>

      <div *ngpComboboxPortal ngpComboboxDropdown [ruPickFloat]="fieldEl().nativeElement">
        <div class="ru-float-surface ru-pick-surface" ruShape ruLayer="2">
          <ru-option-list
            [look]="look() === 'count' ? 'tint' : 'pill'"
            [active]="cb.activeDescendantManager.id()"
            (activate)="cb.activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
          >
            @for (o of shown(); track o.value) {
              <div class="ru-option" ngpComboboxOption [ngpComboboxOptionValue]="o.value" [ngpComboboxOptionDisabled]="!!o.disabled">
                <ru-option-content [option]="o" [selected]="value().includes(o.value)" mark="box" />
              </div>
            } @empty {
              <p class="ru-pick-empty">No matches</p>
            }
          </ru-option-list>
        </div>
      </div>
    </ru-field>
    @if (look() === 'below' && chosen().length) {
      <div class="ru-multi-chips">
        @for (o of chosen(); track o.value) {
          <ru-chip ruLayout variant="tint" tone="neutral" removable [removeLabel]="'Remove ' + o.label" (removed)="drop(o.value)" animate.enter="ru-chip-in" animate.leave="ru-chip-out">{{ o.label }}</ru-chip>
        }
      </div>
    }
  `,
  styleUrls: ['./multi-select.scss', './combobox.scss', './pick-panel.scss'],
})
export class RuMultiSelect<T> {
  readonly options = input.required<readonly RuPickOption<T>[]>();
  readonly value = model<T[]>([]);
  readonly look = input<RuMultiSelectLook>('inside');
  readonly placeholder = input('Add');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly searchIcon = ruSearch;
  protected readonly chevrons = ruChevronsUpDown;
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });
  protected readonly query = signal('');

  /** Picked options in the order they were picked. */
  protected readonly chosen = computed(() =>
    this.value()
      .map((v) => this.options().find((o) => o.value === v))
      .filter((o): o is RuPickOption<T> => !!o),
  );
  protected readonly shown = computed(() => rankOptions(this.options(), this.query()));

  private readonly chips = viewChildren(RuChip);

  protected typed(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** A pick from the list clears what was typed, ready for the next one. */
  protected changed(value: T[]): void {
    this.value.set(value);
    this.query.set('');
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
