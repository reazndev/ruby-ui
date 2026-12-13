import {
  ChangeDetectionStrategy, Component, booleanAttribute, Directive, ElementRef, ModelSignal,
  input, signal, viewChild, viewChildren,
} from '@angular/core';
import {
  NgpCombobox,
  NgpComboboxButton,
  NgpComboboxDropdown,
  NgpComboboxInput,
  NgpComboboxOption,
  NgpComboboxPortal,
} from 'ng-primitives/combobox';
import { RubyFormControl } from '../choice/form-control';
import { RubyChip } from '../display/chip';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RubyField } from '../fields/field';
import { RubyLayer, RubyShape, cupShape } from '../foundations/shape';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyIcon } from '../icons/icon';
import { RubyPickOption } from './option';
import { RubyOptionContent, RubyOptionEmpty, RubyOptionList, RubyOptionLook } from './option-list';
import { PICK_OFFSET, RubyPickFloat, RubyPickPlacement } from './pick-float';

/** The combobox-based fields. `V` is the value: one option, or a list for the chip fields. */
@Directive()
export abstract class RubyComboField<V> extends RubyFormControl<V> {
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });
  protected readonly query = signal('');
  /** Above or below the field (see RubyPickPlacement). */
  readonly placement = input<RubyPickPlacement>('bottom-start');
  protected readonly offset = PICK_OFFSET;
  /** The panel's well, cut out under the field (see RubyPickFloat). */
  protected readonly cup = cupShape;
}

@Directive()
export abstract class RubyChipField<T> extends RubyComboField<T[]> {
  abstract readonly value: ModelSignal<T[]>;
  protected readonly empty: T[] = [];
  private readonly chips = viewChildren(RubyChip);

  protected drop(value: T): void {
    if (this.isDisabled()) return;
    this.commit(this.value().filter((v) => v !== value));
  }

  protected back(): void {
    if (this.isDisabled() || this.query()) return;
    const chips = this.chips();
    // A second Backspace can arrive before Angular renders the previous change.
    if (chips.length && chips.length === this.value().length) chips[chips.length - 1].remove();
    else this.commit(this.value().slice(0, -1));
  }
}

/** Keep the options inside the combobox portal so ng-primitives owns focus and selection. */
@Component({
  selector: 'div[rubyComboPanel]',
  imports: [RubyOptionList, RubyOptionContent, RubyOptionEmpty, NgpComboboxOption, RubyAutoSkeleton],
  hostDirectives: [
    { directive: RubyShape, inputs: ['rubyShape'] },
    { directive: RubyLayer, inputs: ['rubyLayer'] },
  ],
  host: { class: 'ruby-float-surface ruby-pick-surface' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-option-list
      [rubySkeleton]="loading()"
      [look]="look()"
      [multiple]="multiple()"
      [active]="combo().activeDescendantManager.id()"
      (activate)="combo().activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })"
    >
      <!-- Ranking can move a row without changing its identity. Keep keyboard order in sync. -->
      @for (o of rows(); track o.value) {
        <div
          class="ruby-option"
          ngpComboboxOption
          [ngpComboboxOptionIndex]="$index"
          [ngpComboboxOptionValue]="o.value"
          [ngpComboboxOptionDisabled]="!!o.disabled">
          <ruby-option-content [option]="o" [selected]="selection().includes(o.value)" [query]="query()" />
        </div>
      } @empty {
        <ruby-option-empty [text]="emptyText()" />
      }
    </ruby-option-list>
  `,
})
export class RubyComboPanel<T> {
  readonly combo = input.required<NgpCombobox>();
  readonly rows = input.required<readonly RubyPickOption<T>[]>();
  readonly selection = input<readonly (T | undefined)[]>([]);
  readonly query = input('');
  readonly loading = input(false);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly emptyText = input<string | null>(null);
  readonly look = input<RubyOptionLook>('pill');
}

export const RUBY_COMBO_INPUT_IMPORTS = [
  RubyField, NgpCombobox, NgpComboboxInput, NgpComboboxPortal, NgpComboboxDropdown, RubyPickFloat, RubyComboPanel,
] as const;

export const RUBY_COMBO_IMPORTS = [
  RUBY_COMBO_INPUT_IMPORTS, RubyIcon, NgpComboboxButton, RubyInteractive,
] as const;
