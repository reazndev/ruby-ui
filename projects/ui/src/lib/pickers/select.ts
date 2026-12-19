import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  ElementRef,
  inject,
  input,
  model,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import {
  ngpSelect,
  NgpSelectDropdown,
  NgpSelectInput,
  NgpSelectList,
  NgpSelectOption,
  NgpSelectPortal,
  provideSelectState,
} from 'ng-primitives/select';
import { uniqueId } from 'ng-primitives/utils';

import { isTypingKey, optionRows, type RubyPickOption, typeahead } from './option';
import {
  RubyOptionContent,
  RubyOptionEmpty,
  RubyOptionList,
  RubyOptionTemplate,
} from './option-list';
import { PICK_OFFSET, RubyPickFloat, type RubyPickPlacement } from './pick-float';
import { provideValueAccessor, RubyFormControl } from '../choice/form-control';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RubyField, RubyInput } from '../fields/field';
import { RubySearch, RubySearchClear } from '../fields/search';
import { cupShape } from '../foundations/shape/kinds';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { relatedNode, requireElement } from '../foundations/targets';
import { RubyIcon } from '../icons/icon';
import { rubyChevronsUpDown, rubySearch } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

/**
 * - `field`: a −1 well with a chevron, like a text field.
 * - `quiet`: no paint until hovered or open, for toolbars and other dense rows.
 */
export type RubySelectLook = 'field' | 'quiet';

/**
 * A −1 field that opens a list to pick one value, on ng-primitives select (arrows, Home/End,
 * Enter, Escape, focus return). The list is a sunken well that slides out from under the trigger;
 * one highlight slides between rows; the picked row shows its label in bold. Type letters on the
 * closed or open select to jump to an option.
 *
 *   <ruby-select [options]="statuses" [(value)]="status" placeholder="Status" aria-label="Status" />
 *   <ruby-select search [options]="people" [(value)]="owner" placeholder="Owner" />
 *   <ruby-select look="quiet" …/>   a flat label until hovered, for toolbars
 *   <ruby-select [options]="statuses" formControlName="status" aria-label="Status" />
 *   <ruby-select [options]="statuses" [formField]="form.status" aria-label="Status" />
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
  providers: [provideSelectState(), provideValueAccessor(() => RubySelect)],
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-select ruby-interactive',
    'data-layer': '-1',
    '[attr.data-look]': 'look()',
    '[attr.data-labelled]': 'label() ? "" : null',
    '[attr.aria-disabled]': 'state.disabled() || null',
    '[attr.data-ruby-open]': 'state.open() ? "" : null',
    '(keydown)': 'type($event)',
  },
  template: `
    @if (label(); as l) {
      <span class="ruby-select-label">{{ l }}</span>
    }
    @if (selected(); as o) {
      @if (o.icon; as icon) {
        <ruby-icon
          class="ruby-select-icon"
          [icon]="icon"
        />
      }
      <span class="ruby-select-value">{{ o.label }}</span>
    } @else {
      <span class="ruby-select-value ruby-select-placeholder">{{ placeholder() }}</span>
    }
    <ruby-icon
      class="ruby-select-chevron"
      [icon]="chevrons"
    />

    <div
      *ngpSelectPortal
      ngpSelectDropdown
      (focusout)="leaveDropdown($event)"
      [rubyPickFloat]="host"
      [attr.aria-label]="search() ? null : host.getAttribute('aria-label')"
    >
      <div
        class="ruby-float-surface ruby-pick-surface"
        [rubyShape]="cup"
        rubyLayer="-2"
      >
        <!-- With search, the dropdown is a dialog holding the input and a named listbox; without it,
             the dropdown itself is the listbox (ng-primitives picks the role from ngpSelectList). -->
        @if (search()) {
          <ruby-field
            class="ruby-pick-search"
            rubySearch
          >
            <ruby-icon [icon]="searchIcon" />
            <input
              rubyInput
              ngpSelectInput
              [id]="searchId"
              [placeholder]="searchPlaceholder()"
              [value]="query()"
              (input)="filter($event)"
            />
            <button rubySearchClear></button>
          </ruby-field>
          <ruby-option-list
            ngpSelectList
            [rubySkeleton]="loading()"
            [attr.aria-label]="host.getAttribute('aria-label')"
            [active]="state.activeDescendantManager.id()"
            (activate)="activate($event)"
          >
            <ng-container [ngTemplateOutlet]="optionRows" />
          </ruby-option-list>
        } @else {
          <ruby-option-list
            [rubySkeleton]="loading()"
            [active]="state.activeDescendantManager.id()"
            (activate)="activate($event)"
          >
            <ng-container [ngTemplateOutlet]="optionRows" />
          </ruby-option-list>
        }
        <ng-template #optionRows>
          @for (o of rows(); track o.value) {
            @if (o.group && o.group !== rows()[$index - 1]?.group) {
              <div
                class="ruby-option-group"
                aria-hidden="true"
                >{{ o.group }}</div
              >
            }
            <div
              class="ruby-option"
              ngpSelectOption
              [ngpSelectOptionValue]="o.value"
              [attr.aria-label]="o.group ? o.group + ', ' + o.label : null"
              [ngpSelectOptionDisabled]="!!o.disabled"
            >
              <ruby-option-content
                [row]="loading() ? undefined : optionTemplate()"
                [option]="o"
                [selected]="isSelected(o.value)"
                [query]="query()"
              />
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
export class RubySelect<T> extends RubyFormControl<T | undefined> {
  protected readonly optionTemplate = contentChild(RubyOptionTemplate);
  private readonly t = injectRubyLabels();
  readonly options = input.required<ReadonlyArray<RubyPickOption<T>>>();
  readonly value = model<T | undefined>(undefined);
  /** How two values are matched, for object values that are not the same instance. */
  readonly compareWith = input<(a: T | undefined, b: T | undefined) => boolean>(Object.is);
  /** Above or below the trigger (see RubyPickPlacement). */
  readonly placement = input<RubyPickPlacement>('bottom-start');
  readonly open = model(false);
  readonly look = input<RubySelectLook>('field');
  /** A quiet name at the start of the field, with the value after it, for a select without a label above it. */
  readonly label = input<string>();
  readonly placeholder = input(this.t.selectPlaceholder);
  /** A filter field on top of the list. */
  readonly search = input(false, { transform: booleanAttribute });
  readonly searchPlaceholder = input(this.t.search);
  /** The options are on their way: the open list shows skeleton rows. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly control = this.value;
  protected readonly empty = undefined;
  protected readonly state: ReturnType<typeof ngpSelect<T>> = ngpSelect<T>({
    value: this.value,
    disabled: this.isDisabled,
    compareWith: this.compareWith,
    placement: this.placement,
    offset: signal(PICK_OFFSET),
    onValueChange: (value) => this.commit(value),
    onOpenChange: (open) => this.open.set(open),
  });
  protected readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly chevrons = rubyChevronsUpDown;
  protected readonly cup = cupShape;
  protected readonly searchIcon = rubySearch;
  protected readonly query = signal('');
  /** One id for both directives on the search input (ng-primitives input and select input). */
  protected readonly searchId = uniqueId('ruby-select-search');

  protected readonly selected = computed(() => {
    const value = this.state.value();
    const same = this.state.compareWith();
    return value === undefined || value === null
      ? null
      : (this.options().find((o) => same(o.value, value)) ?? null);
  });
  protected readonly rows = computed(() =>
    optionRows(this.options(), this.search() ? this.query() : '', this.loading()),
  );

  private readonly jump = typeahead(this.rows, () => this.activeValue() ?? this.selected()?.value);

  constructor() {
    super();
    afterRenderEffect(() => {
      const requested = this.open();
      if (this.state.disabled()) {
        return;
      }
      untracked(() => {
        if (requested) {
          this.state.openDropdown().catch((error: unknown) => reportError(error));
        } else {
          this.state.closeDropdown();
        }
      });
    });
    // A closed search list starts empty next time.
    let wasOpen = false;
    effect(() => {
      const open = this.state.open();
      if (wasOpen && !open) {
        untracked(() => this.query.set(''));
      }
      wasOpen = open;
    });
  }

  protected leaveDropdown(event: FocusEvent): void {
    const next = relatedNode(event.relatedTarget);
    if (next && !this.host.contains(next)) {
      super.focusLeft(event);
    }
  }

  protected override focusLeft(event: FocusEvent): void {
    if (
      this.state.dropdown()?.elementRef.nativeElement.contains(relatedNode(event.relatedTarget)) ===
      true
    ) {
      return;
    }
    super.focusLeft(event);
  }

  protected activate(id: string): void {
    this.state.activeDescendantManager.activateById(id, { origin: 'pointer', scroll: false });
  }

  protected filter(event: Event): void {
    this.query.set(requireElement(event.target, HTMLInputElement).value);
  }

  protected isSelected(value: T): boolean {
    const current = this.state.value();
    return current !== undefined && current !== null && this.state.compareWith()(current, value);
  }

  /** Type-ahead: jump to the matching option, or pick it when closed (like a native select). */
  protected type(event: KeyboardEvent): void {
    if (!isTypingKey(event) || this.state.disabled()) {
      return;
    }
    if (this.search()) {
      // Typing on the closed trigger opens it and starts the search with that letter.
      if (!this.state.open()) {
        this.query.set(event.key);
        this.state.openDropdown().catch((error: unknown) => reportError(error));
      }
      return;
    }
    const match = this.jump(event.key);
    if (!match) {
      return;
    }
    if (this.state.open()) {
      this.state.activeDescendantManager.activateByIndex(this.rows().indexOf(match), {
        origin: 'keyboard',
      });
    } else {
      this.state.setValue(match.value);
    }
  }

  /** The value of the highlighted option while open. */
  private activeValue(): T | undefined {
    if (!this.state.open()) {
      return undefined;
    }
    return this.rows()[this.state.activeDescendantManager.index()]?.value;
  }
}
