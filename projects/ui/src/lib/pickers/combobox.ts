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
import { cupShape } from '../foundations/shape';
import { RU_COMBO_IMPORTS, RU_COMBO_PROVIDERS } from './combo-parts';
import { RuPickOption, loadingOptions, rankOptions } from './option';

/**
 * A text field with a list of suggestions that narrows as you type, on ng-primitives combobox
 * (arrows, Home/End, Enter, Escape). Suggestions are ranked with cmdk's command score, so
 * "gh" finds "Grace Hopper", and the letters that matched are bold.
 *
 *   <ru-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />
 */
@Component({
  selector: 'ru-combobox',
  imports: [RU_COMBO_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [RU_COMBO_PROVIDERS],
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
    >
      <ru-icon [icon]="searchIcon" />
      <input
        #input
        ngpComboboxInput
        class="ru-input"
        [value]="text()"
        [placeholder]="placeholder()"
        [attr.aria-label]="label()"
        (input)="typed($event)"
        (focus)="selectLabel()"
        (click)="cb.openDropdown()"
        (keydown.enter)="enter(cb)"
      />
      <button ngpComboboxButton type="button" class="ru-combo-button" ruInteractive tabindex="-1" aria-label="Show suggestions">
        <ru-icon [icon]="chevrons" />
      </button>

      <div *ngpComboboxPortal ngpComboboxDropdown [ruPickFloat]="fieldEl().nativeElement">
        <div class="ru-float-surface ru-pick-surface" [ruShape]="cup" ruLayer="-2">
          <ru-option-list
            [ruSkeleton]="loading()"
            [active]="cb.activeDescendantManager.id()"
            (activate)="cb.activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
          >
            @for (o of rows(); track o.value) {
              <div class="ru-option" ngpComboboxOption [ngpComboboxOptionValue]="o.value" [ngpComboboxOptionDisabled]="!!o.disabled">
                <ru-option-content [option]="o" [selected]="o.value === value()" [query]="query()" />
              </div>
            } @empty {
              <ru-option-empty />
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
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly searchIcon = ruSearch;
  protected readonly chevrons = ruChevronsUpDown;
  protected readonly cup = cupShape;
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
