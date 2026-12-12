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
import { RubyLayer, RubyShape } from '../foundations/shape';
import { RubyField, RubyInput } from '../fields/field';
import { RubySearch, RubySearchClear } from '../fields/search';
import { RubyIcon } from '../icons/icon';
import { rubyChevronsUpDown, rubySearch } from '../icons/icons';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RubyPickOption, isTypingKey, loadingOptions, rankOptions, typeahead } from './option';
import { RubyOptionContent, RubyOptionEmpty, RubyOptionList } from './option-list';
import { RubyPickFloat } from './pick-float';
import { restingOffset } from '../overlays/float';

/**
 * - `field`: a −1 well with a chevron, like a text field.
 * - `quiet`: no paint until hovered or open, for toolbars and other dense rows.
 */
export type RubySelectLook = 'field' | 'quiet';

/**
 * A −1 field that opens a +1 list to pick one value, on ng-primitives select (arrows, Home/End,
 * Enter, Escape, focus return). The panel springs out of the trigger; one highlight slides
 * between rows; the check draws itself on the picked row. Type letters on the closed or open
 * select to jump to an option.
 *
 *   <ruby-select [options]="statuses" [(value)]="status" placeholder="Status" aria-label="Status" />
 *   <ruby-select search [options]="people" [(value)]="owner" placeholder="Owner" />
 *   <ruby-select look="quiet" …/>   a flat label until hovered, for toolbars
 *
 * `search` puts the library search field on top of the list. It takes focus on open, arrows still
 * move through the options, and results are ranked like the combobox's (cmdk's command score).
 * Typing on the closed trigger opens it with those letters.
 */
@Component({
  selector: 'ruby-select',
  imports: [
    NgpSelectPortal,
    NgpSelectDropdown,
    NgpSelectOption,
    NgpSelectInput,
    NgpSelectList,
    RubyIcon,
    RubyShape,
    RubyLayer,
    RubyField,
    RubyInput,
    RubySearch,
    RubySearchClear,
    RubyOptionList,
    RubyOptionContent,
    RubyOptionEmpty,
    RubyPickFloat,
    RubyAutoSkeleton,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideSelectConfig({ offset: restingOffset(6), placement: 'bottom-start' })],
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
    RubyShape,
  ],
  host: {
    class: 'ruby-select ruby-interactive',
    'data-layer': '-1',
    '[attr.data-look]': 'look()',
    '[attr.data-ruby-open]': 'state().open() ? "" : null',
    '(keydown)': 'type($event)',
  },
  template: `
    @if (selected(); as o) {
      @if (o.icon; as icon) {
        <ruby-icon class="ruby-select-icon" [icon]="icon" />
      }
      <span class="ruby-select-value">{{ o.label }}</span>
    } @else {
      <span class="ruby-select-value ruby-select-placeholder">{{ placeholder() }}</span>
    }
    <ruby-icon class="ruby-select-chevron" [icon]="chevrons" />

    <div *ngpSelectPortal ngpSelectDropdown [rubyPickFloat]="host" [class.ruby-pick-float-search]="search()" [attr.aria-label]="search() ? null : host.getAttribute('aria-label')">
      <div class="ruby-float-surface ruby-pick-surface" rubyShape rubyLayer="1">
        <!-- With search, the dropdown is a dialog holding the input and a named listbox; without it,
             the dropdown itself is the listbox (ng-primitives picks the role from ngpSelectList). -->
        @if (search()) {
          <ruby-field class="ruby-pick-search" rubySearch>
            <ruby-icon [icon]="searchIcon" />
            <input rubyInput ngpSelectInput [id]="searchId" [placeholder]="searchPlaceholder()" [value]="query()" (input)="filter($event)" />
            <button rubySearchClear></button>
          </ruby-field>
          <ruby-option-list ngpSelectList [rubySkeleton]="loading()" [attr.aria-label]="host.getAttribute('aria-label')" [active]="state().activeDescendantManager.id()" (activate)="activate($event)">
            <ng-container [ngTemplateOutlet]="optionRows" />
          </ruby-option-list>
        } @else {
          <ruby-option-list [rubySkeleton]="loading()" [active]="state().activeDescendantManager.id()" (activate)="activate($event)">
            <ng-container [ngTemplateOutlet]="optionRows" />
          </ruby-option-list>
        }
        <ng-template #optionRows>
          @for (o of rows(); track o.value) {
            <div class="ruby-option" ngpSelectOption [ngpSelectOptionValue]="o.value" [ngpSelectOptionDisabled]="!!o.disabled">
              <ruby-option-content [option]="o" [selected]="isSelected(o.value)" [query]="query()" />
            </div>
          } @empty {
            <ruby-option-empty />
          }
        </ng-template>
      </div>
    </div>
  `,
  styleUrls: ['./select.scss', './pick-panel.scss'],
})
export class RubySelect<T> {
  readonly options = input.required<readonly RubyPickOption<T>[]>();
  readonly look = input<RubySelectLook>('field');
  readonly placeholder = input('Select');
  /** A filter field on top of the list. */
  readonly search = input(false, { transform: booleanAttribute });
  readonly searchPlaceholder = input('Search');
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly state: ReturnType<typeof injectSelectState<T>> = injectSelectState<T>();
  protected readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly chevrons = rubyChevronsUpDown;
  protected readonly searchIcon = rubySearch;
  protected readonly query = signal('');
  /** One id for both directives on the search input (ng-primitives input and select input). */
  protected readonly searchId = uniqueId('ruby-select-search');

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
