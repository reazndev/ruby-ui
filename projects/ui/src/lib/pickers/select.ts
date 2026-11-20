import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import {
  NgpSelect,
  NgpSelectDropdown,
  NgpSelectInput,
  NgpSelectList,
  NgpSelectOption,
  NgpSelectPortal,
  injectSelectState,
  provideSelectConfig,
} from 'ng-primitives/select';
import { uniqueId } from 'ng-primitives/utils';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuField, RuInput } from '../fields/field';
import { RuSearch, RuSearchClear } from '../fields/search';
import { RuIcon } from '../icons/icon';
import { ruChevronsUpDown, ruSearch } from '../icons/icons';
import { RuAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RuPickOption, isTypingKey, loadingOptions, rankOptions, typeahead } from './option';
import { RuOptionContent, RuOptionEmpty, RuOptionList } from './option-list';
import { RuPickFloat } from './pick-float';

/**
 * - `raised`: a +1 control pill.
 * - `quiet`: no paint until hovered or open, for a toolbar that already sits on a raised surface
 *   (a raised pill there would stack two steps).
 */
export type RuSelectLook = 'raised' | 'quiet';

/**
 * A +1 pill that opens a +2 list to pick one value, on ng-primitives select (arrows, Home/End,
 * Enter, Escape, focus return). The panel springs out of the trigger; one highlight slides
 * between rows; the check draws itself on the picked row. Type letters on the closed or open
 * select to jump to an option.
 *
 *   <ru-select [options]="statuses" [(value)]="status" placeholder="Status" aria-label="Status" />
 *   <ru-select search [options]="people" [(value)]="owner" placeholder="Owner" />
 *   <ru-select look="quiet" …/>   a flat label until hovered, for toolbars on a raised surface
 *
 * `search` puts the library search field on top of the list. It takes focus on open, arrows still
 * move through the options, and results are ranked like the combobox's (cmdk's command score).
 * Typing on the closed trigger opens it with those letters.
 */
@Component({
  selector: 'ru-select',
  imports: [
    NgpSelectPortal,
    NgpSelectDropdown,
    NgpSelectOption,
    NgpSelectInput,
    NgpSelectList,
    RuIcon,
    RuShape,
    RuLayer,
    RuField,
    RuInput,
    RuSearch,
    RuSearchClear,
    RuOptionList,
    RuOptionContent,
    RuOptionEmpty,
    RuPickFloat,
    RuAutoSkeleton,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideSelectConfig({ offset: 6, placement: 'bottom-start' })],
  hostDirectives: [
    {
      directive: NgpSelect,
      inputs: [
        'ngpSelectValue: value',
        'ngpSelectDisabled: disabled',
        'ngpSelectCompareWith: compareWith',
        'ngpSelectDropdownPlacement: placement',
      ],
      outputs: ['ngpSelectValueChange: valueChange', 'ngpSelectOpenChange: openChange'],
    },
    RuShape,
  ],
  host: {
    class: 'ru-select ru-interactive',
    'data-layer': '1',
    'data-paint': 'control',
    '[attr.data-look]': 'look()',
    '[attr.data-ru-open]': 'state().open() ? "" : null',
    '(keydown)': 'type($event)',
  },
  template: `
    @if (selected(); as o) {
      @if (o.icon; as icon) {
        <ru-icon class="ru-select-icon" [icon]="icon" />
      }
      <span class="ru-select-value">{{ o.label }}</span>
    } @else {
      <span class="ru-select-value ru-select-placeholder">{{ placeholder() }}</span>
    }
    <ru-icon class="ru-select-chevron" [icon]="chevrons" />

    <div *ngpSelectPortal ngpSelectDropdown [ruPickFloat]="host" [class.ru-pick-float-search]="search()" [attr.aria-label]="search() ? null : host.getAttribute('aria-label')">
      <div class="ru-float-surface ru-pick-surface" ruShape ruLayer="2">
        <!-- With search, the dropdown is a dialog holding the input and a named listbox; without it,
             the dropdown itself is the listbox (ng-primitives picks the role from ngpSelectList). -->
        @if (search()) {
          <ru-field class="ru-pick-search" ruSearch>
            <ru-icon [icon]="searchIcon" />
            <input ruInput ngpSelectInput [id]="searchId" [placeholder]="searchPlaceholder()" [value]="query()" (input)="filter($event)" />
            <!-- Keep focus in the input, so typing goes on filtering after a clear. -->
            <button ruSearchClear (mousedown)="$event.preventDefault()"></button>
          </ru-field>
          <ru-option-list ngpSelectList [ruSkeleton]="loading()" [attr.aria-label]="host.getAttribute('aria-label')" [active]="state().activeDescendantManager.id()" (activate)="activate($event)">
            <ng-container [ngTemplateOutlet]="optionRows" />
          </ru-option-list>
        } @else {
          <ru-option-list [ruSkeleton]="loading()" [active]="state().activeDescendantManager.id()" (activate)="activate($event)">
            <ng-container [ngTemplateOutlet]="optionRows" />
          </ru-option-list>
        }
        <ng-template #optionRows>
          @for (o of rows(); track o.value) {
            <div class="ru-option" ngpSelectOption [ngpSelectOptionValue]="o.value" [ngpSelectOptionDisabled]="!!o.disabled">
              <ru-option-content [option]="o" [selected]="isSelected(o.value)" [query]="query()" />
            </div>
          } @empty {
            <ru-option-empty />
          }
        </ng-template>
      </div>
    </div>
  `,
  styleUrls: ['./select.scss', './pick-panel.scss'],
})
export class RuSelect<T> {
  readonly options = input.required<readonly RuPickOption<T>[]>();
  readonly look = input<RuSelectLook>('raised');
  readonly placeholder = input('Select');
  /** A filter field on top of the list. */
  readonly search = input(false, { transform: booleanAttribute });
  readonly searchPlaceholder = input('Search');
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly state: ReturnType<typeof injectSelectState<T>> = injectSelectState<T>();
  protected readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly chevrons = ruChevronsUpDown;
  protected readonly searchIcon = ruSearch;
  protected readonly query = signal('');
  /** One id for both directives on the search input (ng-primitives input and select input). */
  protected readonly searchId = uniqueId('ru-select-search');

  protected readonly selected = computed(() => {
    const value = this.state().value();
    const same = this.state().compareWith();
    return value === undefined || value === null ? null : (this.options().find((o) => same(o.value, value)) ?? null);
  });
  protected readonly shown = computed(() => (this.search() ? rankOptions(this.options(), this.query()) : this.options()));
  protected readonly rows = computed(() => (this.loading() ? loadingOptions<T>() : this.shown()));

  constructor() {
    // A closed search list starts empty next time.
    let wasOpen = false;
    effect(() => {
      const open = this.state().open();
      if (wasOpen && !open) untracked(() => this.query.set(''));
      wasOpen = open;
    });
  }

  private readonly jump = typeahead(this.rows, () => this.activeValue() ?? this.selected()?.value);

  protected activate(id: string): void {
    this.state().activeDescendantManager.activateById(id, { origin: 'pointer', scroll: false });
  }

  protected filter(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected isSelected(value: T): boolean {
    const current = this.state().value();
    return current !== undefined && current !== null && this.state().compareWith()(current, value);
  }

  /** Type-ahead: jump to the matching option, or pick it when closed (like a native select). */
  protected type(event: KeyboardEvent): void {
    if (!isTypingKey(event) || this.state().disabled()) return;
    if (this.search()) {
      // Typing on the closed trigger opens it and starts the search with that letter.
      if (!this.state().open()) {
        this.query.set(event.key);
        void this.state().openDropdown();
      }
      return;
    }
    const match = this.jump(event.key);
    if (!match) return;
    if (this.state().open()) {
      this.state().activeDescendantManager.activateByIndex(this.rows().indexOf(match), { origin: 'keyboard' });
    } else {
      this.state().setValue(match.value);
    }
  }

  /** The value of the highlighted option while open. */
  private activeValue(): T | undefined {
    if (!this.state().open()) return undefined;
    return this.rows()[this.state().activeDescendantManager.index()]?.value;
  }
}
