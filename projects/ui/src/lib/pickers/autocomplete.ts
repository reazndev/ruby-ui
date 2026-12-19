import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgpCombobox } from 'ng-primitives/combobox';

import { RUBY_COMBO_INPUT_IMPORTS } from './combo-parts';
import { optionRows, type RubyPickOption } from './option';
import { RubyIconButton } from '../actions/button';
import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { RubyAnimateHeight } from '../effects/animate-height';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { nonEmpty } from '../foundations/text';
import { type RubyIconData } from '../icons/format';
import { RubyIcon } from '../icons/icon';
import { rubyX } from '../icons/icons';
import { RubyScrollFade } from '../layout/scroll-fade';
import { injectRubyLabels } from '../services/labels';

/** Either a plain suggestion string or a full option with icon, hint and keywords. */
export type RubyAutocompleteOption = string | RubyPickOption<string>;

/**
 * A free-text field that keeps what the user types when the list closes.
 * `commandScore` ranks suggestions and the list highlights matching letters.
 *
 *   <ruby-autocomplete [options]="cities" [(value)]="city" placeholder="City or airport" aria-label="City" />
 */
@Component({
  selector: 'ruby-autocomplete',
  imports: [RUBY_COMBO_INPUT_IMPORTS, RubyIcon, RubyIconButton, RubyScrollFade, RubyAnimateHeight],
  providers: [provideValueAccessor(() => RubyAutocomplete)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RubyShape],
  host: { class: 'ruby-autocomplete', 'data-layer': '-1' },
  template: `
    <ruby-field
      ngpCombobox
      #cb="ngpCombobox"
      [ngpComboboxValue]="selected()"
      (ngpComboboxValueChange)="pick($event)"
      (ngpComboboxOpenChange)="opened($event)"
      [ngpComboboxDisabled]="isDisabled()"
      [ngpComboboxDropdownContainer]="tray"
      [ngpComboboxDropdownFlip]="false"
    >
      @if (icon(); as leading) {
        <ruby-icon [icon]="leading" />
      }
      <input
        #input
        ngpComboboxInput
        class="ruby-input"
        rubyScrollFade
        [value]="value()"
        [placeholder]="placeholder()"
        [attr.aria-label]="label()"
        [attr.aria-required]="formRequired()"
        [attr.aria-invalid]="showInvalid() || null"
        (input)="typed($event, cb)"
        (focus)="onFocus(cb)"
        (click)="onFocus(cb)"
        (keydown.arrowdown)="skipDisabledEdge(cb, 'first')"
        (keydown.arrowup)="skipDisabledEdge(cb, 'last')"
        (keydown.enter)="onEnter($event, cb)"
      />
      @if (clearable() && !isDisabled()) {
        <button
          rubyIconButton
          type="button"
          size="sm"
          round
          class="ruby-auto-clear"
          [icon]="clearIcon"
          [attr.data-empty]="value() ? null : ''"
          [attr.tabindex]="value() ? 0 : -1"
          [attr.aria-hidden]="!value() || null"
          [aria-label]="labels.clear"
          (keydown.enter)="$event.stopPropagation()"
          (mousedown)="$event.preventDefault()"
          (click)="clear(cb)"
        ></button>
      }

      <div
        *ngpComboboxPortal
        ngpComboboxDropdown
        class="ruby-auto-suggestions"
        [inert]="!cb.open()"
      >
        @if (visiblePanel(); as panel) {
          <div
            rubyComboPanel
            rubyLayer="1"
            [combo]="cb"
            [rows]="panel.rows"
            [loading]="panel.loading"
            [selection]="[panel.selected]"
            [query]="panel.query"
            [emptyText]="panel.emptyText"
          >
          </div>
        }
      </div>
    </ruby-field>
    <div
      rubyAnimateHeight
      class="ruby-auto-tray"
      ><div #tray></div
    ></div>
  `,
  styleUrls: ['./autocomplete.scss', './combobox.scss', './pick-panel.scss'],
})
export class RubyAutocomplete extends RubyFormControl<string> {
  protected readonly labels = injectRubyLabels();
  /** Suggestions shown while typing: plain strings or `RubyPickOption<string>` objects. */
  readonly options = input<readonly RubyAutocompleteOption[]>([]);
  /** The current free-text value. Always reflects what the user typed or picked. */
  readonly value = model('');
  readonly placeholder = input(this.labels.autocompletePlaceholder);
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Optional leading icon inside the field. */
  readonly icon = input<RubyIconData | null>(null);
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

  /** Emits when the user selects a suggestion from the list. */
  readonly picked = output<RubyPickOption<string>>();
  /** Emits when the user presses Enter without picking a highlighted suggestion. */
  readonly submitted = output<string>();

  protected readonly clearIcon = rubyX;
  private readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly combobox = viewChild.required(NgpCombobox);

  protected readonly control = this.value;
  protected readonly empty = '';

  private readonly normalized = computed(() => {
    const unique = new Map<string, RubyPickOption<string>>();
    for (const item of this.options()) {
      const option = typeof item === 'string' ? { value: item, label: item } : item;
      if (!unique.has(option.value)) {
        unique.set(option.value, option);
      }
    }
    return unique;
  });
  protected readonly selected = computed(() => this.normalized().get(this.value()));
  // Use objects as keys because ng-primitives reserves the string "all" for select-all.
  private readonly optionsForPanel = computed(() =>
    Array.from(this.normalized().values(), (option) => ({ ...option, value: option })),
  );
  private readonly panel = computed(() => {
    const query = this.value();
    const loading = this.loading();
    const emptyText = this.emptyText();
    const rows = optionRows(this.optionsForPanel(), this.filter() ? query : '', loading);
    return rows.length > 0 || Boolean(emptyText)
      ? { rows, query, loading, emptyText, selected: this.selected() }
      : null;
  });
  // A pick changes the query before the portal closes. Keep the last visible
  // results during exit, including when typing removes the final match.
  private readonly presenting = signal(false);
  protected readonly visiblePanel = linkedSignal({
    source: this.presenting,
    computation: (open, previous): ReturnType<typeof this.panel> => {
      if (!open) {
        return previous?.value ?? null;
      }
      return this.panel() ?? (previous?.source === true ? previous.value : null);
    },
  });

  private editing = false;

  constructor() {
    super();
    // Let the input method handle its own navigation and confirmation before the combobox.
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const composing = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229) {
        event.stopImmediatePropagation();
      }
    };
    host.addEventListener('keydown', composing, true);
    inject(DestroyRef).onDestroy(() => host.removeEventListener('keydown', composing, true));

    afterRenderEffect(() => {
      const combo = this.combobox();
      if (!combo.open()) {
        return;
      }
      const panel = this.panel();
      const disabled = this.isDisabled();
      untracked(() => {
        if (!panel || disabled) {
          combo.closeDropdown();
        }
        // The primitive activates the first row whenever results change. Keep
        // Enter free for typed text unless the user opened the list with an arrow.
        else if (this.editing) {
          combo.activeDescendantManager.reset();
        }
      });
    });
  }

  protected opened(open: boolean): void {
    this.presenting.set(open);
    if (!open) {
      this.editing = false;
    }
  }

  protected onFocus(cb: NgpCombobox): void {
    if (this.openOnFocus() && !cb.open()) {
      this.openForText(cb);
    }
  }

  protected typed(event: Event, cb: NgpCombobox): void {
    this.commit(requireElement(event.target, HTMLInputElement).value);
    this.openForText(cb);
  }

  private openForText(cb: NgpCombobox): void {
    cb.activeDescendantManager.reset();
    if (!this.panel()) {
      return;
    }
    this.editing = true;
    cb.openDropdown().catch((error: unknown) => reportError(error));
  }

  protected pick(option: RubyPickOption<string> | undefined): void {
    if (!option || option.disabled === true) {
      return;
    }
    this.presenting.set(false);
    this.commit(option.value);
    this.picked.emit(option);
  }

  // From free text, ng-primitives tries the literal first or last index.
  // If that row is disabled, ask its manager for the first or last enabled row.
  protected skipDisabledEdge(cb: NgpCombobox, edge: 'first' | 'last'): void {
    const manager = cb.activeDescendantManager;
    if (cb.open() && manager.index() === -1) {
      manager[edge]({ origin: 'keyboard' });
    }
  }

  protected onEnter(event: Event, cb: NgpCombobox): void {
    if (nonEmpty(cb.activeDescendantManager.id()) !== undefined) {
      return;
    }
    event.preventDefault();
    cb.closeDropdown();
    this.submitted.emit(this.value());
  }

  protected clear(cb: NgpCombobox): void {
    this.commit('');
    this.inputEl().nativeElement.focus();
    cb.activeDescendantManager.reset();
    this.onFocus(cb);
  }
}
