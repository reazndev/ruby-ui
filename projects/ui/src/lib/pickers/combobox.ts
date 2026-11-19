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
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgpCombobox } from 'ng-primitives/combobox';
import { ruChevronsUpDown, ruSearch } from '../icons/icons';
import { RU_COMBO_IMPORTS } from './combo-parts';
import { RuPickOption, rankOptions } from './option';

/**
 * A text field with a list of suggestions that narrows as you type, on ng-primitives combobox
 * (arrows, Home/End, Enter, Escape). Suggestions are ranked with cmdk's command score, so
 * "gh" finds "Grace Hopper".
 *
 *   <ru-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />
 *   <ru-combobox complete …/>   the best match completes the text in grey; Tab or → accepts it
 *   <ru-combobox marks …/>      the letters that matched are bold
 */
@Component({
  selector: 'ru-combobox',
  imports: [RU_COMBO_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-combobox' },
  template: `
    <ru-field
      #field
      ngpCombobox
      #cb="ngpCombobox"
      [ngpComboboxValue]="value()"
      (ngpComboboxValueChange)="pick($event)"
      (ngpComboboxOpenChange)="opened($event)"
      [ngpComboboxDisabled]="disabled()"
      ngpComboboxDropdownPlacement="bottom-start"
      [ngpComboboxDropdownOffset]="6"
    >
      <ru-icon [icon]="searchIcon" />
      <span class="ru-combo-slot">
        @if (ghost(); as rest) {
          <span class="ru-combo-ghost" aria-hidden="true"><span>{{ query() }}</span>{{ rest }}</span>
        }
        <input
          ngpComboboxInput
          class="ru-input"
          [value]="text()"
          [placeholder]="placeholder()"
          [attr.aria-label]="label()"
          (input)="typed($event)"
          (focus)="selectLabel($event)"
          (click)="cb.openDropdown()"
          (keydown)="key($event, cb)"
        />
      </span>
      <button ngpComboboxButton type="button" class="ru-combo-button" tabindex="-1" aria-label="Show suggestions">
        <ru-icon [icon]="chevrons" />
      </button>

      <div *ngpComboboxPortal ngpComboboxDropdown [ruPickFloat]="fieldEl().nativeElement">
        <div class="ru-float-surface ru-pick-surface" ruShape ruLayer="2">
          <ru-option-list
            [active]="cb.activeDescendantManager.id()"
            (activate)="cb.activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
          >
            @for (o of shown(); track o.value) {
              <div class="ru-option" ngpComboboxOption [ngpComboboxOptionValue]="o.value" [ngpComboboxOptionDisabled]="!!o.disabled">
                <ru-option-content [option]="o" [selected]="o.value === value()" [query]="marks() ? query() : ''" />
              </div>
            } @empty {
              <p class="ru-pick-empty">No matches</p>
            }
          </ru-option-list>
        </div>
      </div>
    </ru-field>
  `,
  styleUrls: ['./combobox.scss', './pick-panel.scss'],
})
export class RuCombobox<T> {
  readonly options = input.required<readonly RuPickOption<T>[]>();
  readonly value = model<T | undefined>(undefined);
  readonly placeholder = input('Search');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The best match completes the text in grey; Tab or ArrowRight accepts it. */
  readonly complete = input(false, { transform: booleanAttribute });
  /** Bold the letters that matched. */
  readonly marks = input(false, { transform: booleanAttribute });

  protected readonly searchIcon = ruSearch;
  protected readonly chevrons = ruChevronsUpDown;
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });

  /** What the user typed since the list opened. While not typing, the field shows the picked label. */
  protected readonly query = signal('');
  private readonly typing = signal(false);

  private readonly selected = computed(() => this.options().find((o) => o.value === this.value()) ?? null);
  protected readonly text = computed(() => (this.typing() ? this.query() : (this.selected()?.label ?? '')));
  protected readonly shown = computed(() => (this.typing() ? rankOptions(this.options(), this.query()) : [...this.options()]));
  /** The rest of the best match's label, when it starts with what was typed. */
  protected readonly ghost = computed(() => {
    const q = this.query();
    const top = this.shown()[0];
    if (!this.complete() || !this.typing() || !q || !top) return null;
    return top.label.toLowerCase().startsWith(q.toLowerCase()) && top.label.length > q.length ? top.label.slice(q.length) : null;
  });

  private readonly combobox = viewChild.required(NgpCombobox);

  constructor() {
    // While typing, the best match is the active one, so Enter picks it.
    afterRenderEffect(() => {
      const shown = this.shown();
      if (!this.typing() || !shown.length) return;
      untracked(() => {
        const cb = this.combobox();
        if (cb.open()) cb.activeDescendantManager.first({ origin: 'keyboard' });
      });
    });
  }

  /**
   * Focus selects the picked label, so typing replaces it. A frame later: the click that focused
   * the input places its caret after the focus event.
   */
  protected selectLabel(event: FocusEvent): void {
    const input = event.target as HTMLInputElement;
    requestAnimationFrame(() => {
      if (document.activeElement === input && !this.typing()) input.select();
    });
  }

  protected typed(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.typing.set(true);
  }

  protected pick(value: T): void {
    this.value.set(value);
    this.typing.set(false);
    this.query.set('');
  }

  protected opened(open: boolean): void {
    if (open) return;
    this.typing.set(false);
    this.query.set('');
  }

  protected key(event: KeyboardEvent, cb: NgpCombobox): void {
    const input = event.target as HTMLInputElement;
    const atEnd = input.selectionStart === input.value.length;
    if (!this.ghost() || !(event.key === 'Tab' || (event.key === 'ArrowRight' && atEnd))) return;
    event.preventDefault();
    this.pick(this.shown()[0].value);
    cb.closeDropdown();
  }
}
