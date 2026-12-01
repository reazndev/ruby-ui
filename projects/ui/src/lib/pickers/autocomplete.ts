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
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgpCombobox } from 'ng-primitives/combobox';
import { RuIconData } from '../icons/format';
import { ruSearch, ruX } from '../icons/icons';
import { RU_COMBO_IMPORTS } from './combo-parts';
import { RuPickOption, loadingOptions, rankOptions } from './option';

/** A suggestion: a plain string, or an option with an icon, hint or extra keywords. */
export type RuAutocompleteSuggestion = string | RuPickOption<string>;

const asOption = (s: RuAutocompleteSuggestion): RuPickOption<string> => (typeof s === 'string' ? { value: s, label: s } : s);

/**
 * A text field that suggests completions as you type. Unlike `ru-combobox`, the value is the text
 * itself: any text is valid, and a suggestion only fills it in. Built on ng-primitives combobox
 * (arrows, Enter, Escape, `aria-activedescendant`); suggestions are ranked with the command score
 * and the matched letters are bold.
 *
 *   <ru-autocomplete [suggestions]="cities" [(value)]="city" placeholder="City" aria-label="City" />
 *
 * Enter keeps what was typed unless the arrows moved onto a suggestion. With no match the list
 * stays closed, so the field never shows an empty panel.
 */
@Component({
  selector: 'ru-autocomplete',
  imports: [RU_COMBO_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-autocomplete', '[attr.data-disabled]': 'disabled() ? "" : null' },
  template: `
    <ru-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      [ngpComboboxValue]="undefined"
      (ngpComboboxValueChange)="pick($event)"
      [ngpComboboxDisabled]="disabled()"
      ngpComboboxDropdownPlacement="bottom-start"
      [ngpComboboxDropdownOffset]="6"
    >
      @if (icon(); as i) {
        <ru-icon [icon]="i" />
      }
      <input
        #input
        ngpComboboxInput
        class="ru-input"
        autocomplete="off"
        [value]="value()"
        [placeholder]="placeholder()"
        [attr.aria-label]="label()"
        [disabled]="disabled()"
        (input)="typed($event, cb)"
        (keydown)="key($event, cb)"
        (focus)="focused()"
        (blur)="committed.emit(value())"
      />
      @if (clearable() && value()) {
        <button type="button" class="ru-combo-button ru-autocomplete-clear" tabindex="-1" aria-label="Clear" (click)="clear()">
          <ru-icon [icon]="clearIcon" />
        </button>
      }

      <div *ngpComboboxPortal ngpComboboxDropdown [ruPickFloat]="fieldEl().nativeElement">
        <div class="ru-float-surface ru-pick-surface" ruShape ruLayer="2">
          <ru-option-list
            [ruSkeleton]="loading()"
            [active]="cb.activeDescendantManager.id()"
            (activate)="cb.activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
          >
            @for (o of rows(); track o.value) {
              <div class="ru-option" ngpComboboxOption [ngpComboboxOptionValue]="o.value" [ngpComboboxOptionDisabled]="!!o.disabled">
                <ru-option-content [option]="o" [query]="value()" mark="none" />
              </div>
            }
          </ru-option-list>
        </div>
      </div>
    </ru-field>
  `,
  styleUrls: ['./combobox.scss', './pick-panel.scss'],
})
export class RuAutocomplete {
  /** Completions to offer. Strings, or options with an icon, hint or keywords. */
  readonly suggestions = input.required<readonly RuAutocompleteSuggestion[]>();
  /** The text in the field. */
  readonly value = model('');
  readonly placeholder = input('');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Leading icon; `null` for none. */
  readonly icon = input<RuIconData | null>(ruSearch);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The suggestions are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Show a clear button while the field has text. */
  readonly clearable = input(false, { transform: booleanAttribute });
  /** Letters to type before suggestions appear (1). 0 suggests on focus too. */
  readonly minLength = input(1, { transform: numberAttribute });
  /** At most this many suggestions (8). */
  readonly limit = input(8, { transform: numberAttribute });
  /** Leave the typed text out of the list when a suggestion matches it exactly (true). */
  readonly hideExact = input(true, { transform: booleanAttribute });

  /** A suggestion was picked (click, or Enter on an active row). */
  readonly selected = output<string>();
  /** Enter on the typed text, or the field lost focus: the value the user settled on. */
  readonly committed = output<string>();

  protected readonly clearIcon = ruX;
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly combobox = viewChild.required(NgpCombobox);
  /** Typed since the last pick; a picked value doesn't reopen the list. */
  private readonly typing = signal(false);

  private readonly matches = computed(() => {
    const q = this.value();
    if (q.trim().length < this.minLength()) return [];
    const ranked = rankOptions(this.suggestions().map(asOption), q).slice(0, this.limit());
    const exact = q.trim().toLowerCase();
    return this.hideExact() && ranked.length === 1 && ranked[0].label.toLowerCase() === exact ? [] : ranked;
  });
  protected readonly rows = computed(() => (this.loading() ? loadingOptions<string>() : this.matches()));

  constructor() {
    // The list follows the matches: it opens while typing finds some and closes when none are left.
    afterRenderEffect(() => {
      const any = this.rows().length > 0;
      if (!this.typing()) return;
      untracked(() => {
        const cb = this.combobox();
        if (any && !cb.open()) cb.openDropdown();
        else if (!any && cb.open()) cb.closeDropdown();
      });
    });
  }

  protected typed(event: Event, cb: NgpCombobox): void {
    this.value.set((event.target as HTMLInputElement).value);
    this.typing.set(true);
    // The arrows choose a row; typing again starts from the text.
    cb.activeDescendantManager.reset();
  }

  protected focused(): void {
    if (this.minLength() === 0) this.typing.set(true);
  }

  protected key(event: KeyboardEvent, cb: NgpCombobox): void {
    if (event.key === 'Enter' && !cb.activeDescendantManager.id()) {
      this.committed.emit(this.value());
      cb.closeDropdown();
    }
    if (event.key === 'ArrowDown' && !cb.open() && this.rows().length) {
      this.typing.set(true);
      cb.openDropdown();
    }
  }

  protected pick(value: string | undefined): void {
    if (value === undefined) return;
    const option = this.suggestions().map(asOption).find((o) => o.value === value);
    const text = option?.label ?? value;
    this.typing.set(false);
    this.value.set(text);
    this.input().nativeElement.value = text;
    this.selected.emit(value);
    this.committed.emit(text);
  }

  protected clear(): void {
    this.value.set('');
    this.typing.set(false);
    this.combobox().closeDropdown();
    this.input().nativeElement.focus();
  }
}
