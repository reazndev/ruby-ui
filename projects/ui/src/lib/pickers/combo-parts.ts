import {
  afterRenderEffect,
  type AnimationCallbackEvent,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  type ModelSignal,
  output,
  type OutputEmitterRef,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  NgpCombobox,
  NgpComboboxButton,
  NgpComboboxDropdown,
  NgpComboboxInput,
  NgpComboboxOption,
  NgpComboboxPortal,
} from 'ng-primitives/combobox';

import { heldWhileClosing, optionName, type RubyPickOption, updateQuery } from './option';
import {
  RubyOptionContent,
  RubyOptionEmpty,
  RubyOptionEmptyTemplate,
  RubyOptionGroup,
  RubyOptionGroupTemplate,
  RubyOptionList,
  type RubyOptionLook,
  RubyOptionTemplate,
} from './option-list';
import { RubyPickFloat, type RubyPickPlacement } from './pick-float';
import { RubyFormControl } from '../choice/form-control';
import { foldChip, RubyChip } from '../display/chip';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RubyField } from '../fields/field';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { layoutSize } from '../foundations/shape/box';
import { cupShape } from '../foundations/shape/kinds';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { relatedNode, requireElement } from '../foundations/targets';
import { RubyIcon } from '../icons/icon';

// ng-primitives reserves the literal 'all' for its bulk selection command.
const allOption = Symbol('all');
export function comboValue<T>(value: T): T | symbol {
  return value === 'all' ? allOption : value;
}
export function optionValue<T>(value: T | symbol): T {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- ng-primitives reserves all. Only comboValue encodes this private symbol from the original T.
  return (value === allOption ? 'all' : value) as T;
}

/**
 * Keeps an `[(open)]` model and a combobox in step. The model opens and closes the list; the
 * component writes the list's own changes back from `(ngpComboboxOpenChange)`. A request the list
 * cannot follow (disabled, or nothing to show) sets the model back to false.
 */
export function syncComboOpen(
  open: ModelSignal<boolean>,
  combobox: () => NgpCombobox,
  blocked: () => boolean,
  show: (cb: NgpCombobox) => Promise<void> = (cb) => cb.openDropdown(),
): void {
  afterRenderEffect(() => {
    const requested = open();
    const cb = combobox();
    untracked(() => {
      if (requested === cb.open()) {
        return;
      }
      if (!requested) {
        cb.closeDropdown();
      } else if (blocked()) {
        open.set(false);
      } else {
        show(cb).then(
          () => {
            if (!cb.open()) {
              open.set(false);
            }
          },
          (error: unknown) => reportError(error),
        );
      }
    });
  });
}

/** Keys that make the combobox input open its list: arrows, Backspace and typed characters. */
function opensList(event: KeyboardEvent): boolean {
  const { key } = event;
  if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Backspace') {
    return true;
  }
  return (
    key === 'Unidentified' ||
    (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey)
  );
}

/**
 * Keeps a read-only (or disabled) combobox closed while its input stays focusable. The primitive
 * opens on a key or a button click before our handlers run, and announces the open before the
 * list shows, so closing from `(ngpComboboxOpenChange)` comes too late. The opening keys and
 * clicks are stopped on the way down, and a list that is open when the lock turns on closes.
 */
export function closeWhileLocked(combobox: () => NgpCombobox, locked: () => boolean): void {
  const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const keydown = (event: KeyboardEvent) => {
    if (locked() && event.target instanceof HTMLInputElement && opensList(event)) {
      event.stopPropagation();
    }
  };
  const click = (event: MouseEvent) => {
    if (
      locked() &&
      event.target instanceof Element &&
      event.target.closest('[ngpComboboxButton]') !== null
    ) {
      event.stopPropagation();
    }
  };
  host.addEventListener('keydown', keydown, true);
  host.addEventListener('click', click, true);
  inject(DestroyRef).onDestroy(() => {
    host.removeEventListener('keydown', keydown, true);
    host.removeEventListener('click', click, true);
  });
  afterRenderEffect(() => {
    const cb = combobox();
    if (locked() && cb.open()) {
      untracked(() => cb.closeDropdown());
    }
  });
}

/** The combobox-based fields. `V` is the value: one option, or a list for the chip fields. */
@Directive()
export abstract class RubyComboField<V> extends RubyFormControl<V> {
  readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
  protected readonly optionTemplate = contentChild(RubyOptionTemplate);
  protected readonly emptyTemplate = contentChild(RubyOptionEmptyTemplate);
  protected readonly groupTemplate = contentChild(RubyOptionGroupTemplate);
  protected readonly fieldEl = viewChild.required<unknown, ElementRef<HTMLElement>>('field', {
    read: ElementRef,
  });
  protected readonly query = signal('');
  /** Blocks every edit: picking, typing a query, clearing and removing chips. */
  protected readonly locked = computed(() => this.isDisabled() || this.readonly());
  protected readonly combobox = viewChild.required(NgpCombobox);
  /** The role and its ARIA state sit on the inner input. */
  protected override readonly ariaOnHost: boolean = false;

  /** Above or below the field (see RubyPickPlacement). */
  readonly placement = input<RubyPickPlacement>('bottom-start');
  /** The panel's well, cut out under the field (see RubyPickFloat). */
  protected readonly cup = cupShape;

  constructor() {
    super();
    closeWhileLocked(this.combobox, this.locked);
  }

  protected setQuery(text: string, change: OutputEmitterRef<string>): void {
    updateQuery(this.query, change, text);
  }

  /**
   * Whether focus went elsewhere on the page. The list is still part of the field, and a window
   * that loses focus keeps its active element.
   */
  protected hasLeft(event: FocusEvent): boolean {
    const field = requireElement(event.currentTarget, Element);
    const list = this.combobox().dropdown()?.elementRef.nativeElement;
    const to = relatedNode(event.relatedTarget) ?? field.ownerDocument.activeElement;
    return !field.contains(to) && list?.contains(to) !== true;
  }
}

@Directive()
export abstract class RubyChipField<T> extends RubyComboField<T[]> {
  abstract readonly value: ModelSignal<T[]>;
  protected readonly empty: T[] = [];
  protected readonly motion = inject(RubyMotion);
  private readonly chips = viewChildren(RubyChip);
  private readonly track = viewChild.required<unknown, ElementRef<HTMLElement>>('track', {
    read: ElementRef,
  });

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
        if (rows.height === previous?.height && rows.width === previous.width) {
          return;
        }
        const instant = this.motion.instant();
        const animate = previous?.width === rows.width && rows.height > 0 && !instant;
        // Without the variable the field already has its new height, so take the change back out.
        const held = field.style.getPropertyValue('--chip-rows') !== '';
        const grown = held || !previous ? 0 : rows.height - previous.height;
        const from = layoutSize(field)[1] - grown;
        previous = rows;
        return () => {
          resize?.cancel();
          // At Instant the field follows its rows in CSS. Resizing it here, inside the delivery,
          // makes the browser report a ResizeObserver loop.
          if (instant) {
            field.style.removeProperty('--chip-rows');
            return;
          }
          field.style.setProperty('--chip-rows', `${rows.height}px`);
          if (!animate) {
            return;
          }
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
    const chip = requireElement(event.target, HTMLElement);
    if (this.motion.instant() || chip.offsetWidth < 1) {
      event.animationComplete();
      return;
    }
    foldChip(chip, this.motion.ms(RUBY_DURATION.move)).finished.then(
      event.animationComplete,
      event.animationComplete,
    );
  }

  protected same(a: T, b: T): boolean {
    return Object.is(a, b);
  }

  protected drop(value: T): void {
    if (this.locked()) {
      return;
    }
    this.commit(this.value().filter((v) => !this.same(v, value)));
  }

  protected back(event: Event): void {
    if (this.locked() || Boolean(this.query())) {
      return;
    }
    const chips = this.chips();
    // A second Backspace can arrive before Angular renders the previous change.
    if (chips.length > 0 && chips.length === this.value().length) {
      // Each press takes one more chip, even while the last still folds. A held key waits for it.
      const held = event instanceof KeyboardEvent && event.repeat;
      const staying = held ? chips : chips.filter((chip) => !chip.leaving);
      staying.at(-1)?.remove();
    } else {
      this.commit(this.value().slice(0, -1));
    }
  }
}

/** Keep the options inside the combobox portal so ng-primitives owns focus and selection. */
@Component({
  selector: 'div[rubyComboPanel]',
  imports: [
    RubyOptionList,
    RubyOptionContent,
    RubyOptionEmpty,
    RubyOptionGroup,
    NgpComboboxOption,
    RubyAutoSkeleton,
  ],
  hostDirectives: [
    { directive: RubyShape, inputs: ['rubyShape'] },
    { directive: RubyLayer, inputs: ['rubyLayer'] },
  ],
  host: { class: 'ruby-float-surface ruby-pick-surface' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-option-list
      [rubySkeleton]="view().loading"
      [look]="look()"
      [multiple]="multiple()"
      [active]="combo().activeDescendantManager.id()"
      (activate)="
        combo().activeDescendantManager.activateById($event, { origin: 'pointer', scroll: false })
      "
      (scrollEnd)="scrollEnd.emit()"
    >
      <!-- Ranking can move a row without changing its identity. Keep keyboard order in sync. -->
      @for (o of view().rows; track o.value) {
        @if (o.group && o.group !== view().rows[$index - 1]?.group) {
          <ruby-option-group
            [name]="o.group"
            [template]="groupTemplate()"
          />
        }
        <div
          class="ruby-option"
          ngpComboboxOption
          [ngpComboboxOptionIndex]="$index"
          [ngpComboboxOptionValue]="comboValue(o.value)"
          [attr.aria-label]="optionName(o, !!row() && !view().loading)"
          [ngpComboboxOptionDisabled]="!!o.disabled"
        >
          <ruby-option-content
            [row]="view().loading ? undefined : row()"
            [option]="o"
            [selected]="selected(o.value)"
            [query]="view().query"
          />
        </div>
      }
      @if (view().create; as c) {
        <!-- Always the default row: a custom row template expects a real option. -->
        <div
          class="ruby-option"
          ngpComboboxOption
          [ngpComboboxOptionIndex]="view().rows.length"
          [ngpComboboxOptionValue]="c.value"
        >
          <ruby-option-content [option]="c" />
        </div>
      } @else if (view().rows.length === 0) {
        <ruby-option-empty
          [text]="emptyText()"
          [template]="emptyTemplate()"
          [query]="view().query"
        />
      }
    </ruby-option-list>
  `,
})
/** @public Angular imports this class by name via RUBY_COMBO_INPUT_IMPORTS (NG3004). */
export class RubyComboPanel<T> {
  protected readonly comboValue = comboValue;
  protected readonly optionName = optionName;
  readonly row = input<RubyOptionTemplate<unknown>>();
  readonly emptyTemplate = input<RubyOptionEmptyTemplate>();
  readonly groupTemplate = input<RubyOptionGroupTemplate>();
  readonly combo = input.required<NgpCombobox>();
  readonly rows = input.required<ReadonlyArray<RubyPickOption<T>>>();
  readonly selection = input<ReadonlyArray<T | undefined>>([]);
  readonly query = input('');
  readonly loading = input(false);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly emptyText = input<string | null>(null);
  readonly look = input<RubyOptionLook>('pill');
  /** A row after the options that offers to add what was typed (combobox `createLabel`). */
  readonly create = input<RubyPickOption<unknown> | null>(null);
  /** The list reached its last rows (see RubyOptionList). */
  readonly scrollEnd = output<void>();

  protected readonly view = heldWhileClosing(
    () => ({
      rows: this.rows(),
      query: this.query(),
      loading: this.loading(),
      create: this.create(),
    }),
    () => !this.combo().open(),
  );

  protected selected(value: T): boolean {
    return (
      !this.view().loading &&
      this.selection().some(
        (v) => v !== undefined && this.combo().compareWith()(comboValue(v), comboValue(value)),
      )
    );
  }
}

export const RUBY_COMBO_INPUT_IMPORTS = [
  RubyField,
  NgpCombobox,
  NgpComboboxInput,
  NgpComboboxPortal,
  NgpComboboxDropdown,
  RubyPickFloat,
  RubyComboPanel,
] as const;

export const RUBY_COMBO_IMPORTS = [
  RUBY_COMBO_INPUT_IMPORTS,
  RubyIcon,
  NgpComboboxButton,
  RubyInteractive,
] as const;
