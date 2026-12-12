import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import { ngpListbox, ngpListboxOption, provideListboxOptionState, provideListboxState } from 'ng-primitives/listbox';
import { RubyFuse } from '../foundations/fuse';
import { hoverZone } from '../foundations/interactions/hover-zone';

/**
 * Either way, neighbouring selected rows fuse into one shape and split again when a row between
 * them is deselected.
 * - `check`: a small check box leads each row; selected rows share one accent tint.
 * - `thumb`: selected rows share one sunken pill.
 */
export type RubySelectableLook = 'check' | 'thumb';

/**
 * A list with keyboard selection and multi-select, on ng-primitives' listbox.
 *
 *   <ruby-selectable-list [(value)]="picked" aria-label="Files">
 *     @for (f of files; track f.id) { <div rubyOption [value]="f.id">{{ f.name }}</div> }
 *   </ruby-selectable-list>
 *
 * Click toggles a row, Shift-click selects the range from the last clicked row, arrows move,
 * Shift+arrows extend, Space toggles, Ctrl/⌘+A selects all and Escape clears. Neighbouring
 * selected rows fuse behind the list via `ruby-fuse`.
 */
@Component({
  selector: 'ruby-selectable-list',
  imports: [RubyFuse],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideListboxState()],
  host: {
    class: 'ruby-selectable',
    '[attr.data-look]': 'look()',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    <ruby-fuse [items]="rows()" [on]="selected()" [paint]="look() === 'thumb' ? 'well' : 'tint'" />
    <ng-content />
  `,
  styleUrl: './selectable-list.scss',
})
export class RubySelectableList<T = unknown> {
  readonly value = model<T[]>([]);
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly look = input<RubySelectableLook>('check');

  private readonly listbox = ngpListbox<T>({
    mode: computed(() => (this.multiple() ? 'multiple' : 'single')),
    value: this.value,
    onValueChange: (v) => this.value.set(v),
  });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly options = contentChildren(RubyOption, { descendants: true });
  protected readonly rows = computed(() => this.options().map((o) => o.host));
  protected readonly selected = computed(() => this.options().map((o) => o.state.selected()));
  /** A range runs from the anchor; `base` is what was selected before the range started. */
  private anchor: T | undefined;
  private base: T[] = [];

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.host, '.ruby-option');
      // Capture phase, so a Shift-click selects the range before the option toggles itself.
      const click = (e: MouseEvent) => this.onClick(e);
      this.host.addEventListener('click', click, { capture: true });
      destroyRef.onDestroy(() => {
        zone.destroy();
        this.host.removeEventListener('click', click, { capture: true });
      });
    });
  }

  private optionAt(el: Element | null): RubyOption<T> | undefined {
    return el ? this.options().find((o) => o.host === el) : undefined;
  }

  /** Option values in DOM order. */
  private ordered(): T[] {
    return this.options()
      .filter((o) => !o.disabled())
      .map((o) => o.value());
  }

  private active(): T | undefined {
    const id = this.listbox.activeDescendantManager.id();
    return this.options()
      .find((o) => o.state.id() === id)
      ?.value();
  }

  private setAnchor(value: T | undefined): void {
    this.anchor = value;
    this.base = this.value();
  }

  /** Selects the base plus every option between the anchor and `to`. */
  private extendTo(to: T): void {
    const order = this.ordered();
    const from = order.indexOf(this.anchor as T);
    const end = order.indexOf(to);
    if (from < 0 || end < 0) return;
    const range = order.slice(Math.min(from, end), Math.max(from, end) + 1);
    this.listbox.setValue([...this.base.filter((v) => !range.includes(v)), ...range]);
  }

  private onClick(event: MouseEvent): void {
    const option = this.optionAt((event.target as Element).closest('.ruby-option'));
    if (!option || option.disabled() || !this.multiple()) return;
    if (event.shiftKey && this.anchor !== undefined) {
      event.stopPropagation();
      this.extendTo(option.value());
      this.listbox.activateOption(option.value());
      return;
    }
    // Let the option toggle itself first, then start a new range from it.
    queueMicrotask(() => this.setAnchor(option.value()));
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.multiple()) return;
    const key = event.key;
    if ((key === 'ArrowDown' || key === 'ArrowUp') && event.shiftKey) {
      if (this.anchor === undefined) this.setAnchor(this.active());
      // The listbox moves the active option in its own keydown handler; extend once it has.
      queueMicrotask(() => {
        const to = this.active();
        if (to !== undefined) this.extendTo(to);
      });
    } else if (key === ' ' || key === 'Enter') {
      queueMicrotask(() => this.setAnchor(this.active()));
    } else if (key.toLowerCase() === 'a' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      this.listbox.setValue(this.ordered());
    } else if (key === 'Escape' && this.value().length) {
      event.preventDefault();
      this.listbox.setValue([]);
      this.setAnchor(undefined);
    }
  }
}

/**
 * One row of a selectable list. `[rubyOptionLead]` (an avatar or icon) sits before the label and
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
  selector: '[rubyOption]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideListboxOptionState()],
  // ng-primitives sets no aria-selected; some readers only say "not selected" when it is explicit.
  host: { class: 'ruby-option', '[attr.aria-selected]': 'state.selected() ? "true" : "false"' },
  template: `
    @if (list.look() === 'check') {
      <!-- Single select gets a bare check mark: a box would promise more than one pick. -->
      <span class="ruby-option-check" [attr.data-mark]="list.multiple() ? null : ''" aria-hidden="true">
        <svg viewBox="0 0 16 16" focusable="false"><path pathLength="1" d="M4.6 8.4 7 10.8 11.4 5.6" /></svg>
      </span>
    }
    <ng-content select="[rubyOptionLead]" />
    <span #label class="ruby-option-label"><ng-content /></span>
    <ng-content select="[rubyMeta]" />
  `,
})
export class RubyOption<T = unknown> {
  readonly value = input.required<T>();
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly list: RubySelectableList<T> = inject(RubySelectableList);
  private readonly label = viewChild.required<ElementRef<HTMLElement>>('label');
  /** @internal */
  readonly host: HTMLElement = inject(ElementRef).nativeElement;
  /** @internal */
  readonly state = ngpListboxOption<T>({ value: this.value, disabled: this.disabled });

  constructor() {
    // ng-primitives reads the whole row's text; the lead (avatar initials) and meta would pollute it.
    this.state.getLabel = () => {
      const label = this.label().nativeElement;
      return (label.querySelector('[rubyOptionLabel]') ?? label).textContent?.trim() ?? '';
    };
  }
}

export const RubySelectableListImports = [RubySelectableList, RubyOption] as const;
