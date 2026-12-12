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
import { rubyChevronsUpDown, rubySearch } from '../icons/icons';
import { RUBY_COMBO_IMPORTS } from './combo-parts';
import { RubyPickOption, loadingOptions, rankOptions } from './option';

/**
 * A text field with a list of suggestions that narrows as you type, on ng-primitives combobox
 * (arrows, Home/End, Enter, Escape). Suggestions are ranked with cmdk's command score, so
 * "dw" finds "Deniz Wiker", and the letters that matched are bold.
 *
 *   <ruby-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />
 */
@Component({
  selector: 'ruby-combobox',
  imports: [RUBY_COMBO_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-combobox' },
  template: `
    <ruby-field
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
      <ruby-icon [icon]="searchIcon" />
      <input
        #input
        ngpComboboxInput
        class="ruby-input"
        [value]="text()"
        [placeholder]="placeholder()"
        [attr.aria-label]="label()"
        (input)="typed($event)"
        (focus)="selectLabel()"
        (click)="cb.openDropdown()"
        (keydown.enter)="enter(cb)"
      />
      <button ngpComboboxButton type="button" class="ruby-combo-button" tabindex="-1" aria-label="Show suggestions">
        <ruby-icon [icon]="chevrons" />
      </button>

      <div *ngpComboboxPortal ngpComboboxDropdown [rubyPickFloat]="fieldEl().nativeElement">
        <div class="ruby-float-surface ruby-pick-surface" rubyShape rubyLayer="1">
          <ruby-option-list
            [rubySkeleton]="loading()"
            [active]="cb.activeDescendantManager.id()"
            (activate)="cb.activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
          >
            @for (o of rows(); track o.value) {
              <div class="ruby-option" ngpComboboxOption [ngpComboboxOptionValue]="o.value" [ngpComboboxOptionDisabled]="!!o.disabled">
                <ruby-option-content [option]="o" [selected]="o.value === value()" [query]="query()" />
              </div>
            } @empty {
              <ruby-option-empty />
            }
          </ruby-option-list>
        </div>
      </div>
    </ruby-field>
  `,
  styleUrls: ['./combobox.scss', './pick-panel.scss'],
})
export class RubyCombobox<T> {
  readonly options = input.required<readonly RubyPickOption<T>[]>();
  readonly value = model<T | undefined>(undefined);
  readonly placeholder = input('Search');
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly searchIcon = rubySearch;
  protected readonly chevrons = rubyChevronsUpDown;
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** What the user typed since the list opened. While not typing, the field shows the picked label. */
  protected readonly query = signal('');
  private readonly typing = signal(false);

  private readonly selected = computed(() => this.options().find((o) => o.value === this.value()) ?? null);
  protected readonly text = computed(() => (this.typing() ? this.query() : (this.selected()?.label ?? '')));
  private readonly shown = computed(() => (this.typing() ? rankOptions(this.options(), this.query()) : [...this.options()]));
  protected readonly rows = computed(() => (this.loading() ? loadingOptions<T>() : this.shown()));

  private readonly combobox = viewChild.required(NgpCombobox);

  constructor() {
    // While typing, the best match is the active one, so Enter picks it.
    afterRenderEffect(() => {
      const rows = this.rows();
      if (!this.typing() || !rows.length) return;
      untracked(() => {
        const cb = this.combobox();
        if (cb.open()) cb.activeDescendantManager.first({ origin: 'keyboard' });
      });
    });
  }

  /**
   * Focus and a pick select the picked label, so typing replaces it. A frame later: the click
   * that focused the input places its caret after the focus event.
   */
  protected selectLabel(): void {
    const input = this.input().nativeElement;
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
    this.selectLabel();
  }

  /**
   * Enter right after a keystroke can beat the render that makes the best match active; pick the
   * best match then, as the list shows it.
   */
  protected enter(cb: NgpCombobox): void {
    const best = this.rows()[0];
    if (!this.typing() || !best || best.disabled || cb.activeDescendantManager.id()) return;
    this.pick(best.value);
    cb.closeDropdown();
  }

  protected opened(open: boolean): void {
    if (open) return;
    this.typing.set(false);
    this.query.set('');
  }
}
