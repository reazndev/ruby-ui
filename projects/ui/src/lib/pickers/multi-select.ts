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
import { RuChip, foldChip } from '../display/chip';
import { RuLayout } from '../effects/layout';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuSlidingNumber } from '../effects/sliding-number';
import { cupShape } from '../foundations/shape';
import { RU_COMBO_IMPORTS, RU_COMBO_PROVIDERS } from './combo-parts';
import { ruChevronsUpDown, ruSearch } from '../icons/icons';
import { RuPickOption, loadingOptions, rankOptions } from './option';

/**
 * - `chips`: chips sit in the field before the text, and the field grows to fit them.
 * - `count`: no chips; a rolling count in the field (ticks in the list show which).
 */
export type RuMultiSelectLook = 'chips' | 'count';

/**
 * A combobox that picks several values, on ng-primitives combobox (multiple). Picked values show
 * as chips that scale in while their neighbours glide over (ruLayout), and fold away again.
 * Backspace in an empty field removes the last one.
 *
 *   <ru-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />
 *   <ru-multi-select look="count" …/>   a rolling count instead of chips
 */
@Component({
  selector: 'ru-multi-select',
  imports: [RU_COMBO_IMPORTS, RuChip, RuLayout, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [RU_COMBO_PROVIDERS],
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
    >
      @if (look() === 'chips') {
        @for (o of chosen(); track o.value) {
          <ru-chip ruLayout variant="sunken" removable [removeLabel]="'Remove ' + o.label" (removed)="drop(o.value)" animate.enter="ru-chip-in" (animate.leave)="fold($event)">{{ o.label }}</ru-chip>
        }
      } @else {
        <ru-icon [icon]="searchIcon" />
      }
      <input
        ruLayout
        ngpComboboxInput
        class="ru-input"
        [value]="query()"
        [placeholder]="value().length && look() === 'chips' ? '' : placeholder()"
        [attr.aria-label]="label()"
        (input)="typed($event)"
        (click)="cb.openDropdown()"
        (keydown.backspace)="back()"
      />
      @if (look() === 'count' && value().length) {
        <span class="ru-multi-count" animate.enter="ru-chip-in" animate.leave="ru-chip-out"><ru-sliding-number [value]="value().length" /></span>
      }
      <button ngpComboboxButton type="button" class="ru-combo-button" ruInteractive tabindex="-1" aria-label="Show options">
        <ru-icon [icon]="chevrons" />
      </button>

      <div *ngpComboboxPortal ngpComboboxDropdown [ruPickFloat]="fieldEl().nativeElement">
        <div class="ru-float-surface ru-pick-surface" [ruShape]="cup" ruLayer="-2">
          <ru-option-list
            [ruSkeleton]="loading()"
            [look]="look() === 'count' ? 'tint' : 'pill'"
            [active]="cb.activeDescendantManager.id()"
            (activate)="cb.activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
          >
            @for (o of rows(); track o.value) {
              <div class="ru-option" ngpComboboxOption [ngpComboboxOptionValue]="o.value" [ngpComboboxOptionDisabled]="!!o.disabled">
                <ru-option-content [option]="o" [selected]="value().includes(o.value)" mark="box" />
              </div>
            } @empty {
              <ru-option-empty />
            }
          </ru-option-list>
        </div>
      </div>
    </ru-field>
  `,
  styleUrls: ['./multi-select.scss', './combobox.scss', './pick-panel.scss'],
})
export class RuMultiSelect<T> {
  readonly options = input.required<readonly RuPickOption<T>[]>();
  readonly value = model<T[]>([]);
  readonly look = input<RuMultiSelectLook>('chips');
  readonly placeholder = input('Add');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly searchIcon = ruSearch;
  protected readonly chevrons = ruChevronsUpDown;
  protected readonly cup = cupShape;
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });
  protected readonly query = signal('');

  /** Picked options in the order they were picked. */
  protected readonly chosen = computed(() =>
    this.value()
      .map((v) => this.options().find((o) => o.value === v))
      .filter((o): o is RuPickOption<T> => !!o),
  );
  private readonly shown = computed(() => rankOptions(this.options(), this.query()));
  protected readonly rows = computed(() => (this.loading() ? loadingOptions<T>() : this.shown()));

  private readonly chips = viewChildren(RuChip);
  private readonly motion = inject(RuMotion);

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
    foldChip(chip, this.motion.ms(RU_DURATION.move)).finished.then(event.animationComplete, event.animationComplete);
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
