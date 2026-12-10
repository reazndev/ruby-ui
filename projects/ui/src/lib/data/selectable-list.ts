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
import { RuFuse } from '../foundations/fuse';
import { hoverZone } from '../foundations/interactions/hover-zone';

/**
 * Either way, neighbouring selected rows fuse into one shape and split again when a row between
 * them is deselected.
 * - `check`: a small check box leads each row; selected rows share one accent tint.
 * - `raised`: selected rows rise onto one raised (+1) card.
 */
export type RuSelectableLook = 'check' | 'raised';

/**
 * A list with keyboard selection and multi-select, on ng-primitives' listbox.
 *
 *   <ru-selectable-list [(value)]="picked" aria-label="Files">
 *     @for (f of files; track f.id) { <div ruOption [value]="f.id">{{ f.name }}</div> }
 *   </ru-selectable-list>
 *
 * Click toggles a row, Shift-click selects the range from the last clicked row, arrows move,
 * Shift+arrows extend, Space toggles, Ctrl/⌘+A selects all and Escape clears. Neighbouring
 * selected rows fuse behind the list via `ru-fuse`.
 */
@Component({
  selector: 'ru-selectable-list',
  imports: [RuFuse],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideListboxState()],
  host: {
    class: 'ru-selectable',
    '[attr.data-look]': 'look()',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    <ru-fuse [items]="rows()" [on]="selected()" [paint]="look() === 'raised' ? 'surface' : 'tint'" />
    <ng-content />
  `,
  styleUrl: './selectable-list.scss',
})
export class RuSelectableList<T = unknown> {
  readonly value = model<T[]>([]);
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly look = input<RuSelectableLook>('check');

  private readonly listbox = ngpListbox<T>({
    mode: computed(() => (this.multiple() ? 'multiple' : 'single')),
    value: this.value,
    onValueChange: (v) => this.value.set(v),
  });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly options = contentChildren(RuOption, { descendants: true });
  protected readonly rows = computed(() => this.options().map((o) => o.host));
  protected readonly selected = computed(() => this.options().map((o) => o.state.selected()));
  /** A range runs from the anchor; `base` is what was selected before the range started. */
  private anchor: T | undefined;
  private base: T[] = [];

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.host, '.ru-option');
      // Capture phase, so a Shift-click selects the range before the option toggles itself.
      const click = (e: MouseEvent) => this.onClick(e);
      this.host.addEventListener('click', click, { capture: true });
      destroyRef.onDestroy(() => {
        zone.destroy();
        this.host.removeEventListener('click', click, { capture: true });
      });
    });
  }

  private optionAt(el: Element | null): RuOption<T> | undefined {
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
    const option = this.optionAt((event.target as Element).closest('.ru-option'));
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
 * One row of a selectable list. `[ruOptionLead]` (an avatar or icon) sits before the label and
 * `[ruMeta]` on the right. For a two-line row, mark the title `[ruOptionLabel]` and the second
 * line `[ruOptionHint]`. Typeahead matches the `[ruOptionLabel]` text, or the whole label when
 * there is none, never the lead or the meta.
 *
 *   <div ruOption [value]="file.id">{{ file.name }} <span ruMeta>2 KB</span></div>
 *   <div ruOption [value]="c.id">
 *     <ru-avatar ruOptionLead [name]="c.name" />
 *     <span ruOptionLabel>{{ c.name }}</span><span ruOptionHint>{{ c.preview }}</span>
 *   </div>
 */
@Component({
  selector: '[ruOption]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideListboxOptionState()],
  // ng-primitives sets no aria-selected; some readers only say "not selected" when it is explicit.
  host: { class: 'ru-option', '[attr.aria-selected]': 'state.selected() ? "true" : "false"' },
  template: `
    <!-- Only multi-select gets a box. In single select the selected tint already marks the row,
         so a check would only take width from the content. -->
    @if (list.look() === 'check' && list.multiple()) {
      <span class="ru-option-check" aria-hidden="true">
        <svg viewBox="0 0 16 16" focusable="false"><path pathLength="1" d="M4.6 8.4 7 10.8 11.4 5.6" /></svg>
      </span>
    }
    <ng-content select="[ruOptionLead]" />
    <span #label class="ru-option-label"><ng-content /></span>
    <ng-content select="[ruMeta]" />
  `,
})
export class RuOption<T = unknown> {
  readonly value = input.required<T>();
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly list: RuSelectableList<T> = inject(RuSelectableList);
  private readonly label = viewChild.required<ElementRef<HTMLElement>>('label');
  /** @internal */
  readonly host: HTMLElement = inject(ElementRef).nativeElement;
  /** @internal */
  readonly state = ngpListboxOption<T>({ value: this.value, disabled: this.disabled });

  constructor() {
    // ng-primitives reads the whole row's text; the lead (avatar initials) and meta would pollute it.
    this.state.getLabel = () => {
      const label = this.label().nativeElement;
      return (label.querySelector('[ruOptionLabel]') ?? label).textContent?.trim() ?? '';
    };
  }
}
