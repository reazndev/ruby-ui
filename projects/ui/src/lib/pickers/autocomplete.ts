import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgpCombobox } from 'ng-primitives/combobox';
import { RuIconData } from '../icons/format';
import { ruX } from '../icons/icons';
import { RU_COMBO_IMPORTS } from './combo-parts';
import { RuPickOption, loadingOptions, rankOptions } from './option';

/** Either a plain suggestion string or a full option with icon, hint and keywords. */
export type RuAutocompleteOption = string | RuPickOption<string>;

const normalize = (items: readonly RuAutocompleteOption[]): RuPickOption<string>[] =>
  items.map((item) => (typeof item === 'string' ? { value: item, label: item } : item));

/**
 * A free-text input with a ranked suggestion list, on ng-primitives combobox. Unlike `ru-combobox`,
 * any text the user types is a valid value and stays in the field on blur or close. Suggestions
 * are ranked with cmdk's command score (`commandScore`) and matching letters are highlighted.
 *
 *   <ru-autocomplete [options]="cities" [(value)]="city" placeholder="City or airport" aria-label="City" />
 */
@Component({
  selector: 'ru-autocomplete',
  imports: [RU_COMBO_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-autocomplete' },
  template: `
    <ru-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      [ngpComboboxValue]="value()"
      (ngpComboboxValueChange)="pick($event)"
      (ngpComboboxOpenChange)="onOpenChange($event)"
      [ngpComboboxDisabled]="disabled()"
      ngpComboboxDropdownPlacement="bottom-start"
      [ngpComboboxDropdownOffset]="6"
    >
      @if (icon(); as leading) {
        <ru-icon [icon]="leading" />
      }
      <input
        #input
        ngpComboboxInput
        class="ru-input"
        autocomplete="off"
        [value]="value()"
        [placeholder]="placeholder()"
        [attr.aria-label]="label()"
        (input)="typed($event, cb)"
        (focus)="onFocus(cb)"
        (click)="onFocus(cb)"
        (keydown.enter)="onEnter($event, cb)"
      />
      @if (clearable() && !disabled()) {
        <button
          type="button"
          class="ru-auto-clear"
          [class.on]="value().length > 0"
          [attr.tabindex]="value().length > 0 ? 0 : -1"
          [attr.aria-hidden]="value().length === 0 || null"
          aria-label="Clear"
          (mousedown)="$event.preventDefault()"
          (click)="clear(cb)"
        >
          <ru-icon [icon]="clearIcon" />
        </button>
      }

      <div *ngpComboboxPortal ngpComboboxDropdown [ruPickFloat]="fieldEl().nativeElement">
        @if (showPanel()) {
          <div class="ru-float-surface ru-pick-surface" ruShape ruLayer="2">
            <ru-option-list
              [ruSkeleton]="loading()"
              [active]="cb.activeDescendantManager.id()"
              (activate)="cb.activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
            >
              @for (o of rows(); track o.value) {
                <div
                  class="ru-option"
                  ngpComboboxOption
                  [ngpComboboxOptionValue]="o.value"
                  [ngpComboboxOptionDisabled]="!!o.disabled"
                >
                  <ru-option-content [option]="o" [selected]="o.value === value()" [mark]="mark()" [query]="value()" />
                </div>
              } @empty {
                @if (emptyText(); as msg) {
                  <ru-option-empty>{{ msg }}</ru-option-empty>
                }
              }
            </ru-option-list>
          </div>
        }
      </div>
    </ru-field>
  `,
  styleUrls: ['./autocomplete.scss', './combobox.scss', './pick-panel.scss'],
})
export class RuAutocomplete {
  /** Suggestions shown while typing: plain strings or `RuPickOption<string>` objects. */
  readonly options = input<readonly RuAutocompleteOption[]>([]);
  /** The current free-text value. Always reflects what the user typed or picked. */
  readonly value = model('');
  readonly placeholder = input('Type to search');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Optional leading icon inside the field. */
  readonly icon = input<RuIconData | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows skeleton rows while suggestions are loading. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Rank and filter options client-side with `commandScore`. Turn off for server-side filtering. */
  readonly filter = input(true, { transform: booleanAttribute });
  /** Open the suggestion panel when the field is focused or clicked. */
  readonly openOnFocus = input(true, { transform: booleanAttribute });
  /** Show a clear button while the field has text. */
  readonly clearable = input(true, { transform: booleanAttribute });
  /**
   * Message shown when nothing matches. Leave unset (default) to hide the panel instead, since
   * free-text input is always valid.
   */
  readonly emptyText = input<string | null>(null);
  /** Whether an exact match in the list shows a trailing check mark. */
  readonly mark = input<'none' | 'check'>('none');

  /** Emits when the user selects a suggestion from the list. */
  readonly picked = output<RuPickOption<string>>();
  /** Emits when the user presses Enter without picking a highlighted suggestion. */
  readonly submitted = output<string>();

  protected readonly clearIcon = ruX;
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });
  private readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly combobox = viewChild.required(NgpCombobox);

  private readonly normalized = computed(() => normalize(this.options()));
  private readonly shown = computed(() => (this.filter() ? rankOptions(this.normalized(), this.value()) : this.normalized()));
  protected readonly rows = computed(() => (this.loading() ? loadingOptions<string>() : this.shown()));
  protected readonly showPanel = computed(() => this.loading() || this.rows().length > 0 || this.emptyText() !== null);

  private readonly open = signal(false);

  constructor() {
    // Close the dropdown gracefully if nothing can be shown while open.
    afterRenderEffect(() => {
      const canShow = this.showPanel();
      if (!this.open()) return;
      untracked(() => {
        if (!canShow) this.combobox().closeDropdown();
      });
    });
  }

  protected onFocus(cb: NgpCombobox): void {
    if (this.disabled() || !this.openOnFocus()) return;
    if (this.showPanel() && !cb.open()) cb.openDropdown();
  }

  protected onOpenChange(isOpen: boolean): void {
    this.open.set(isOpen);
  }

  protected typed(event: Event, cb: NgpCombobox): void {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    // Do not force-highlight the first item while typing free text: the user can press Enter to
    // submit their exact text, or press ArrowDown to step into the suggestions.
    cb.activeDescendantManager.reset();
    if (this.showPanel() && !cb.open()) cb.openDropdown();
  }

  protected pick(val: string | undefined): void {
    if (val === undefined) return;
    const match = this.normalized().find((o) => o.value === val);
    this.value.set(val);
    this.inputEl().nativeElement.value = val;
    if (match) this.picked.emit(match);
  }

  protected onEnter(event: Event, cb: NgpCombobox): void {
    if (cb.open() && cb.activeDescendantManager.id()) return;
    event.preventDefault();
    cb.closeDropdown();
    this.submitted.emit(this.value());
  }

  protected clear(cb: NgpCombobox): void {
    this.value.set('');
    const el = this.inputEl().nativeElement;
    el.value = '';
    el.focus();
    cb.activeDescendantManager.reset();
    if (this.openOnFocus() && this.showPanel()) cb.openDropdown();
  }
}
