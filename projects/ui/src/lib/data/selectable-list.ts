import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core';
import { ngpListbox, ngpListboxOption, provideListboxOptionState, provideListboxState } from 'ng-primitives/listbox';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RU_BOUNCE, RuSpring } from '../foundations/motion/spring';
import { RuShapeAnimator } from '../foundations/shape/animator';
import { RuShape } from '../foundations/shape/shape';
import { fusedRowsShape } from './kinds';

/**
 * Either way, neighbouring selected rows fuse into one shape and split again when a row between
 * them is deselected.
 * - `check`: a small check box leads each row; selected rows share one accent tint.
 * - `raised`: selected rows rise onto one raised (+1) card.
 */
export type RuSelectableLook = 'check' | 'raised';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Where a row's pad grows from or shrinks to: the edge it shares with a selected neighbour, so the
 * selection flows into the row from its run and retreats back into it, or its centre when alone.
 */
export type RuPadAnchor = 'top' | 'bottom' | 'center';

/**
 * A list with keyboard selection and multi-select, on ng-primitives' listbox.
 *
 *   <ru-selectable-list [(value)]="picked" aria-label="Files">
 *     @for (f of files; track f.id) { <div ruOption [value]="f.id">{{ f.name }}</div> }
 *   </ru-selectable-list>
 *
 * Click toggles a row, Shift-click selects the range from the last clicked row, arrows move,
 * Shift+arrows extend, Space toggles, Ctrl/⌘+A selects all and Escape clears.
 *
 * The selection is one shaped surface behind the rows, drawn around each row's pad. A spring per
 * row grows its pad out of the row's centre or shrinks it back; while any spring runs, every frame
 * writes the pads and the shape redraws in the same batch. At rest CSS holds the pads.
 */
@Component({
  selector: 'ru-selectable-list',
  imports: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideListboxState()],
  host: {
    class: 'ru-selectable',
    '[attr.data-look]': 'look()',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    <span class="ru-selectable-fill" [ruShape]="fused" [ruShapeTargets]="pads()" aria-hidden="true"></span>
    <ng-content />
  `,
  styleUrl: './selectable-list.scss',
})
export class RuSelectableList<T = unknown> {
  readonly value = model<T[]>([]);
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly look = input<RuSelectableLook>('check');

  protected readonly fused = fusedRowsShape;
  private readonly listbox = ngpListbox<T>({
    mode: computed(() => (this.multiple() ? 'multiple' : 'single')),
    value: this.value,
    onValueChange: (v) => this.value.set(v),
  });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly options = contentChildren(RuOption, { descendants: true });
  protected readonly pads = computed(() => this.options().map((o) => o.pad()));
  private readonly fill = viewChild.required(RuShape);
  private readonly motion = inject(RuMotion);
  private readonly animator = inject(RuShapeAnimator);
  private driving = false;
  private stop: (() => void) | null = null;
  /** A range runs from the anchor; `base` is what was selected before the range started. */
  private anchor: T | undefined;
  private base: T[] = [];

  constructor() {
    const destroyRef = inject(DestroyRef);
    let ready = false;
    afterNextRender(() => {
      ready = true;
      const zone = hoverZone(this.host, '.ru-option');
      // Capture phase, so a Shift-click selects the range before the option toggles itself.
      const click = (e: MouseEvent) => this.onClick(e);
      this.host.addEventListener('click', click, { capture: true });
      destroyRef.onDestroy(() => {
        zone.destroy();
        this.host.removeEventListener('click', click, { capture: true });
      });
    });
    // After render: the options' inputs are set by then, and the first frame is written before paint.
    afterRenderEffect(() => {
      const options = this.options();
      const on = options.map((o) => o.state.selected());
      untracked(() => this.retarget(options, on, ready));
    });
    destroyRef.onDestroy(() => this.stop?.());
  }

  /** Points every row's spring at its selection and starts the frame loop if anything moves. */
  private retarget(options: readonly RuOption<T>[], on: readonly boolean[], animate: boolean): void {
    const now = performance.now();
    const duration = animate ? this.motion.ms(RU_DURATION.morph) : 0;
    const anchor = (i: number): RuPadAnchor => (on[i - 1] ? 'top' : on[i + 1] ? 'bottom' : 'center');
    const moved = options.filter((o, i) => o.springTo(on[i] ? 1 : 0, duration, now, anchor(i)));
    if (!moved.length || !duration || this.driving) return;
    this.driving = true;
    this.stop = this.animator.drive(
      (t) => this.frame(t),
      () => [this.fill()],
    );
  }

  /** One frame: write every pad from its spring. Settled, CSS takes over again. */
  private frame(now: number): boolean {
    const options = this.options();
    if (options.every((o) => o.spring.settled(now))) {
      options.forEach((o) => o.rest());
      this.driving = false;
      return false;
    }
    options.forEach((o) => o.paint(o.spring.at(now)));
    return true;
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
    <span #pad class="ru-option-pad" aria-hidden="true"></span>
    @if (list.look() === 'check') {
      <!-- Single select gets a bare check mark: a box would promise more than one pick. -->
      <span class="ru-option-check" [attr.data-mark]="list.multiple() ? null : ''" aria-hidden="true">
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
  private readonly padRef = viewChild.required<ElementRef<HTMLElement>>('pad');
  /** @internal */
  readonly host: HTMLElement = inject(ElementRef).nativeElement;
  /** @internal The box the list's fused selection shape draws around. */
  readonly pad = computed(() => this.padRef().nativeElement);
  /** @internal 0 unselected, 1 selected. */
  readonly spring = new RuSpring(0, RU_BOUNCE.calm);
  /** @internal */
  readonly state = ngpListboxOption<T>({ value: this.value, disabled: this.disabled });

  constructor() {
    // ng-primitives reads the whole row's text; the lead (avatar initials) and meta would pollute it.
    this.state.getLabel = () => {
      const label = this.label().nativeElement;
      return (label.querySelector('[ruOptionLabel]') ?? label).textContent?.trim() ?? '';
    };
  }

  private anchor: RuPadAnchor = 'center';

  /** @internal Retargets the spring; returns whether the target changed. */
  springTo(target: number, duration: number, now: number, anchor: RuPadAnchor): boolean {
    if (this.spring.target === target) return false;
    this.spring.to(target, duration, now);
    this.anchor = anchor;
    return true;
  }

  /**
   * @internal Writes one frame of the pad. From an edge it wipes across the row while it widens
   * from `--fuse-inset`, so where it meets its neighbour the join steps in with concave corners
   * until it is full width. From the centre it scales up evenly, a pill that blooms into the row.
   */
  paint(p: number): void {
    const k = clamp01(p);
    const f = k.toFixed(4);
    const s = this.padRef().nativeElement.style;
    const span = `${f} * (100% + 2 * var(--pad-out))`;
    if (this.anchor === 'center') {
      s.top = `calc(50% - ${f} * (50% + var(--pad-out)))`;
      s.left = s.right = `calc(${(1 - k).toFixed(4)} * 50%)`;
    } else {
      s.top = this.anchor === 'top' ? 'calc(-1 * var(--pad-out))' : `calc(100% + var(--pad-out) - ${span})`;
      s.left = s.right = `calc(${(1 - k).toFixed(4)} * var(--fuse-inset))`;
    }
    s.height = `calc(${span})`;
  }

  /** @internal Clears the frame styles; the CSS resting state matches the spring's end. */
  rest(): void {
    const s = this.padRef().nativeElement.style;
    ['top', 'height', 'left', 'right'].forEach((p) => s.removeProperty(p));
  }
}
