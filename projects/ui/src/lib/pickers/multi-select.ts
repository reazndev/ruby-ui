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
import { RuChip } from '../display/chip';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RU_COMBO_IMPORTS } from './combo-parts';
import { ruChevronsUpDown, ruSearch } from '../icons/icons';
import { RuPickOption, loadingOptions, rankOptions } from './option';

/** A chip at zero width with its gap pulled in: the layout around it is as if it were gone. */
function folded(chip: HTMLElement): Keyframe {
  const gap = parseFloat(getComputedStyle(chip.parentElement ?? chip).columnGap) || 0;
  return { width: '0px', paddingLeft: '0px', paddingRight: '0px', marginRight: `${-gap}px`, opacity: 0, transform: 'scale(0.85)', filter: 'blur(1.2px)', overflow: 'clip' };
}

/**
 * - `chips`: chips sit in the field before the text, and the field grows to fit them.
 * - `count`: no chips; a rolling count in the field (ticks in the list show which).
 */
export type RuMultiSelectLook = 'chips' | 'count';

/**
 * A combobox that picks several values, on ng-primitives combobox (multiple). Picked values show
 * as chips that unfold from zero width and fold away again, so the chips after them and the text
 * slide along in the layout.
 * Backspace in an empty field removes the last one.
 *
 *   <ru-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />
 *   <ru-multi-select look="count" …/>   a rolling count instead of chips
 */
@Component({
  selector: 'ru-multi-select',
  imports: [RU_COMBO_IMPORTS, RuChip, RuSlidingNumber],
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
      @if (look() === 'chips') {
        @for (o of chosen(); track o.value) {
          <ru-chip variant="sunken" removable [removeLabel]="'Remove ' + o.label" (removed)="drop(o.value)" (animate.enter)="unfold($event)" (animate.leave)="fold($event)">{{ o.label }}</ru-chip>
        }
      } @else {
        <ru-icon [icon]="searchIcon" />
      }
      <input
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
      <button ngpComboboxButton type="button" class="ru-combo-button" tabindex="-1" aria-label="Show options">
        <ru-icon [icon]="chevrons" />
      </button>

      <div *ngpComboboxPortal ngpComboboxDropdown [ruPickFloat]="fieldEl().nativeElement">
        <div class="ru-float-surface ru-pick-surface" ruShape ruLayer="2">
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

  /**
   * A new chip grows from zero width. Width, not a transform, so the chips after it and the input
   * move in the layout itself. (A FLIP on them would start from where they stood at the last
   * render, which a chip folding itself away between renders makes stale.)
   */
  protected unfold(event: AnimationCallbackEvent): void {
    const chip = event.target as HTMLElement;
    if (this.motion.instant()) return event.animationComplete();
    const shown: Keyframe = { width: `${chip.offsetWidth}px`, marginRight: '0px', opacity: 1, transform: 'none', filter: 'blur(0)', overflow: 'clip' };
    chip
      .animate([folded(chip), shown], { duration: this.motion.ms(RU_DURATION.enter), easing: this.motion.spring })
      .finished.then(event.animationComplete, event.animationComplete);
  }

  /** A chip unticked in the list folds away like one removed with its X (which folds itself first). */
  protected fold(event: AnimationCallbackEvent): void {
    const chip = event.target as HTMLElement;
    if (this.motion.instant() || chip.offsetWidth < 1) return event.animationComplete();
    chip.style.pointerEvents = 'none';
    chip
      .animate([{ width: `${chip.offsetWidth}px`, overflow: 'clip' }, folded(chip)], { duration: this.motion.ms(RU_DURATION.enter), easing: RU_EASE.out, fill: 'forwards' })
      .finished.then(event.animationComplete, event.animationComplete);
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
