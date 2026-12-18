import {
  AnimationCallbackEvent, ChangeDetectionStrategy, Component, Directive, ElementRef, ModelSignal, OutputEmitterRef,
  afterRenderEffect, booleanAttribute, contentChild, inject, input, signal, viewChild, viewChildren,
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
import { RubyChip, foldChip } from '../display/chip';
import { layoutSize } from '../foundations/shape/box';
import { rubySizes, RubyMeasure } from '../foundations/layout/sizes';
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../foundations/motion/motion';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RubyField } from '../fields/field';
import { RubyLayer, RubyShape, cupShape } from '../foundations/shape';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyIcon } from '../icons/icon';
import { RubyPickOption } from './option';
import { RubyOptionTemplate, RubyOptionContent, RubyOptionEmpty, RubyOptionList, RubyOptionLook } from './option-list';
import { RubyPickFloat, RubyPickPlacement } from './pick-float';

// ng-primitives reserves the literal 'all' for its bulk selection command.
const allOption = Symbol('all');
export function comboValue<T>(value: T): T | symbol {
  return value === 'all' ? allOption : value;
}
export function optionValue<T>(value: T | symbol): T {
  return (value === allOption ? 'all' : value) as T;
}

/** The combobox-based fields. `V` is the value: one option, or a list for the chip fields. */
@Directive()
export abstract class RubyComboField<V> extends RubyFormControl<V> {
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  protected readonly optionTemplate = contentChild(RubyOptionTemplate);
  protected readonly fieldEl = viewChild.required('field', { read: ElementRef<HTMLElement> });
  protected readonly query = signal('');

  protected setQuery(text: string, change: OutputEmitterRef<string>): void {
    if (this.query() === text) return;
    this.query.set(text);
    change.emit(text);
  }

  /** Above or below the field (see RubyPickPlacement). */
  readonly placement = input<RubyPickPlacement>('bottom-start');
  /** The panel's well, cut out under the field (see RubyPickFloat). */
  protected readonly cup = cupShape;
}

@Directive()
export abstract class RubyChipField<T> extends RubyComboField<T[]> {
  abstract readonly value: ModelSignal<T[]>;
  protected readonly empty: T[] = [];
  protected readonly motion = inject(RubyMotion);
  private readonly chips = viewChildren(RubyChip);
  private readonly track = viewChild.required('track', { read: ElementRef<HTMLElement> });

  constructor() {
    super();
    // The track keeps its natural height. A folding chip can move the input to another row
    // between Angular renders, while the field is still easing to its previous height.
    afterRenderEffect((cleanup) => {
      const track = this.track().nativeElement;
      const field = this.fieldEl().nativeElement;
      let previous: DOMRectReadOnly | undefined;
      let resize: Animation | undefined;
      const measure: RubyMeasure = ([entry]) => {
        const rows = entry.contentRect;
        if (rows.height === previous?.height && rows.width === previous.width) return;
        const animate = previous?.width === rows.width && rows.height > 0 && !this.motion.instant();
        previous = rows;
        const [, from] = layoutSize(field);
        return () => {
          resize?.cancel();
          field.style.setProperty('--chip-rows', `${rows.height}px`);
          if (!animate) return;
          resize = field.animate([{ height: `${from}px`, offset: 0 }], {
            duration: this.motion.ms(RUBY_DURATION.morph),
            easing: RUBY_EASE.out,
            fill: 'backwards',
          });
        };
      };
      rubySizes.observe(track, measure);
      cleanup(() => {
        resize?.cancel();
        rubySizes.unobserve(track, measure);
      });
    });
  }

  /** Backspace and the remove button already fold the chip before emitting the change. */
  protected fold(event: AnimationCallbackEvent): void {
    const chip = event.target as HTMLElement;
    if (this.motion.instant() || chip.offsetWidth < 1) return event.animationComplete();
    foldChip(chip, this.motion.ms(RUBY_DURATION.move)).finished.then(event.animationComplete, event.animationComplete);
  }

  protected same(a: T, b: T): boolean {
    return Object.is(a, b);
  }

  protected drop(value: T): void {
    if (this.isDisabled()) return;
    this.commit(this.value().filter((v) => !this.same(v, value)));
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
        @if (o.group && o.group !== rows()[$index - 1]?.group) {
          <div class="ruby-option-group" aria-hidden="true">{{ o.group }}</div>
        }
        <div
          class="ruby-option"
          ngpComboboxOption
          [ngpComboboxOptionIndex]="$index"
          [ngpComboboxOptionValue]="comboValue(o.value)"
          [attr.aria-label]="o.group ? o.group + ', ' + o.label : null"
          [ngpComboboxOptionDisabled]="!!o.disabled">
          <ruby-option-content
            [row]="loading() ? undefined : row()"
            [option]="o"
            [selected]="selected(o.value)"
            [query]="query()" />
        </div>
      } @empty {
        <ruby-option-empty [text]="emptyText()" />
      }
    </ruby-option-list>
  `,
})
export class RubyComboPanel<T> {
  protected readonly comboValue = comboValue;
  readonly row = input<RubyOptionTemplate>();
  readonly combo = input.required<NgpCombobox>();
  readonly rows = input.required<readonly RubyPickOption<T>[]>();
  readonly selection = input<readonly (T | undefined)[]>([]);
  readonly query = input('');
  readonly loading = input(false);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly emptyText = input<string | null>(null);
  readonly look = input<RubyOptionLook>('pill');

  protected selected(value: T): boolean {
    return !this.loading() && this.selection().some((v) => v !== undefined && this.combo().compareWith()(comboValue(v), comboValue(value)));
  }
}

export const RUBY_COMBO_INPUT_IMPORTS = [
  RubyField, NgpCombobox, NgpComboboxInput, NgpComboboxPortal, NgpComboboxDropdown, RubyPickFloat, RubyComboPanel,
] as const;

export const RUBY_COMBO_IMPORTS = [
  RUBY_COMBO_INPUT_IMPORTS, RubyIcon, NgpComboboxButton, RubyInteractive,
] as const;
