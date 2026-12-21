import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectListboxState,
  NgpListbox,
  ngpListboxOption,
  provideListboxOptionState,
} from 'ng-primitives/listbox';

import { type RubyPickOption } from './option';
import { RubyOptionList } from './option-list';
import { listen } from '../foundations/dom';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { RubyIcon } from '../icons/icon';

/**
 * One row of a listbox. `[rubyOptionLead]` (an avatar or icon) sits before the label and
 * `[rubyMeta]` on the right. For a two-line row, mark the title `[rubyOptionLabel]` and the second
 * line `[rubyOptionHint]`. Typeahead matches the `[rubyOptionLabel]` text, or the whole label when
 * there is none, never the lead or the meta.
 *
 *   <div rubyOption [value]="file.id">{{ file.name }} <span rubyMeta>2 KB</span></div>
 *   <div rubyOption [value]="c.id">
 *     <ruby-avatar rubyOptionLead [name]="c.name" />
 *     <span rubyOptionLabel>{{ c.name }}</span><span rubyOptionHint>{{ c.preview }}</span>
 *   </div>
 */
@Component({
  selector: '[rubyOption]:not(ng-template)',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideListboxOptionState()],
  // ng-primitives sets no aria-selected; some readers only say "not selected" when it is explicit.
  host: {
    class: 'ruby-option ruby-listbox-row',
    '[attr.aria-selected]': 'state.selected() ? "true" : "false"',
  },
  template: `
    <ng-content select="[rubyOptionLead]" />
    <span
      #label
      class="ruby-option-label"
      ><ng-content
    /></span>
    <ng-content select="[rubyMeta]" />
  `,
})
export class RubyOption<T = unknown> {
  readonly value = input.required<T>();
  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly label = viewChild.required<ElementRef<HTMLElement>>('label');
  /** @internal */
  readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** @internal */
  readonly state = ngpListboxOption<T>({ value: this.value, disabled: this.disabled });

  constructor() {
    // ng-primitives reads the whole row's text; the lead (avatar initials) and meta would pollute it.
    this.state.getLabel = () => {
      const label = this.label().nativeElement;
      return (label.querySelector('[rubyOptionLabel]') ?? label).textContent.trim();
    };
  }
}

/**
 * - `thumb`: a sunken pill in a −1 well; inside the well it sits one step deeper.
 * - `pill`: a soft fill that springs between rows, in a −1 well.
 */
export type RubyListboxLook = 'thumb' | 'pill';

/**
 * A list to pick one or several options from, on ng-primitives listbox (arrows, Home/End,
 * type-ahead, Enter/Space, aria-activedescendant). One highlight springs between rows and follows
 * the pointer to the nearest row.
 *
 *   <ruby-listbox [options]="people" [(value)]="picked" aria-label="Assignee" />
 *   <ruby-listbox mode="multiple" look="pill" [options]="labels" [(value)]="labels" />
 *
 * `value` is always an array, like the primitive's. Use `rubyOption` children for custom rows.
 */
@Component({
  selector: 'ruby-listbox',
  imports: [RubyOption, RubyOptionList, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    {
      directive: NgpListbox,
      inputs: [
        'id',
        'ngpListboxValue: value',
        'ngpListboxMode: mode',
        'ngpListboxDisabled: disabled',
        'ngpListboxCompareWith: compareWith',
      ],
      outputs: ['ngpListboxValueChange: valueChange'],
    },
    RubyShape,
  ],
  host: {
    class: 'ruby-listbox',
    // The primitive sets this after a popover's focus trap has looked for something to focus.
    '[attr.tabindex]': 'state().disabled() ? -1 : 0',
    '[attr.data-look]': 'look()',
    '[attr.data-layer]': 'bare() ? null : -1',
    '[attr.data-bare]': 'bare() ? "" : null',
  },
  template: `
    <ruby-option-list
      [look]="look()"
      [multiple]="multiple()"
      [quiet]="!state().isFocused()"
      [active]="state().activeDescendantManager.id()"
      [rest]="rest()"
      (activate)="activate($event)"
    >
      @for (o of options(); track o.value) {
        <div
          rubyOption
          [value]="o.value"
          [disabled]="!!o.disabled"
        >
          @if (o.icon; as icon) {
            <ruby-icon
              rubyOptionLead
              [icon]="icon"
            />
          }
          {{ o.label }}
          @if (o.hint) {
            <span rubyMeta>{{ o.hint }}</span>
          }
        </div>
      }
      <ng-content />
    </ruby-option-list>
  `,
  styleUrl: './listbox.scss',
})
export class RubyListbox<T> {
  readonly options = input<ReadonlyArray<RubyPickOption<T>>>([]);
  readonly look = input<RubyListboxLook>('thumb');
  /** No surface of its own, for a listbox inside another surface. */
  readonly bare = input(false, { transform: booleanAttribute });

  protected readonly state = injectListboxState<T>();
  private readonly listbox = inject<NgpListbox<T>>(NgpListbox);
  protected readonly multiple = computed(() => this.listbox.mode() === 'multiple');
  private readonly generated = viewChildren<RubyOption<T>>(RubyOption);
  private readonly custom = contentChildren<RubyOption<T>>(RubyOption, { descendants: true });
  private readonly rows = computed(() => [...this.generated(), ...this.custom()]);
  /** The sunken pill marks the picked row while the list is idle. */
  protected readonly rest = computed(() =>
    this.look() === 'thumb' && !this.multiple()
      ? (this.rows()
          .find((o) => o.state.selected())
          ?.state.id() ?? null)
      : null,
  );

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  // Shrinking a range must keep the picks that preceded it.
  private anchor?: RubyOption<T>;
  private base: T[] = [];

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // Capture Shift-click before the option toggles, and Shift+Arrow before focus moves.
      const options = { capture: true, destroyRef };
      listen<MouseEvent>(this.host, 'click', (event) => this.onClick(event), options);
      listen<KeyboardEvent>(
        this.host,
        'keydown',
        (event) => {
          if (this.multiple() && this.isRangeKey(event) && !this.hasAnchor()) {
            this.setAnchor(this.active());
          }
        },
        options,
      );
      // Native key events can flush microtasks between capture and the primitive's listener.
      listen<KeyboardEvent>(this.host, 'keydown', (event) => this.onKeydown(event), { destroyRef });
      listen<MouseEvent>(
        this.host,
        'click',
        (event) => {
          const row = this.clicked(event);
          if (row) {
            this.setAnchor(row);
          }
        },
        { destroyRef },
      );
    });
  }

  protected activate(id: string): void {
    this.state().activeDescendantManager.activateById(id, { origin: 'pointer', scroll: false });
  }

  private enabled() {
    return this.rows().filter((row) => !row.state.disabled());
  }

  private active() {
    const id = this.state().activeDescendantManager.id();
    return this.rows().find((row) => row.state.id() === id);
  }

  private hasAnchor(): boolean {
    return !!this.anchor && this.rows().includes(this.anchor) && !this.anchor.state.disabled();
  }

  private setAnchor(row?: RubyOption<T>): void {
    this.anchor = row;
    this.base = this.state().value();
  }

  private extendTo(row: RubyOption<T>): void {
    const rows = this.enabled();
    const from = this.anchor ? rows.indexOf(this.anchor) : -1;
    const to = rows.indexOf(row);
    if (from < 0 || to < 0) {
      return;
    }
    const range = rows
      .slice(Math.min(from, to), Math.max(from, to) + 1)
      .map((item) => item.value());
    const same = this.listbox.compareWith();
    this.state().setValue([
      ...this.base.filter((value) => !range.some((item) => same(value, item))),
      ...range,
    ]);
  }

  private clicked(event: MouseEvent) {
    if (!this.multiple() || this.state().disabled()) {
      return;
    }
    const target = requireElement(event.target, Element).closest('.ruby-option');
    return this.rows().find((item) => item.host === target && !item.state.disabled());
  }

  private onClick(event: MouseEvent): void {
    if (!event.shiftKey || !this.hasAnchor()) {
      return;
    }
    const row = this.clicked(event);
    if (!row) {
      return;
    }
    event.stopPropagation();
    this.extendTo(row);
    this.state().activateOption(row.value());
  }

  private isRangeKey(event: KeyboardEvent): boolean {
    return event.shiftKey && (event.key === 'ArrowDown' || event.key === 'ArrowUp');
  }

  private onKeydown(event: KeyboardEvent): void {
    if (!this.multiple() || this.state().disabled()) {
      return;
    }
    const key = event.key;
    if (this.isRangeKey(event)) {
      const row = this.active();
      if (row) {
        this.extendTo(row);
      }
    } else if (key === ' ' || key === 'Enter') {
      this.setAnchor(this.active());
    } else if (key.toLowerCase() === 'a' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      this.state().setValue(this.enabled().map((row) => row.value()));
      this.setAnchor();
    } else if (key === 'Escape' && this.state().value().length > 0) {
      event.preventDefault();
      this.state().setValue([]);
      this.setAnchor();
    }
  }
}

export const RubyListboxImports = [RubyListbox, RubyOption] as const;
