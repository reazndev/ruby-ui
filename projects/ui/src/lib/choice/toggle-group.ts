import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { ngpToggleGroup, provideToggleGroupState } from 'ng-primitives/toggle-group';
import { RuLayer, RuLayerLevel } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuFormControl, provideValueAccessor } from './form-control';
import { nearestHover } from './group';
import { RU_TOGGLE_HOST, RuToggle, RuToggleHost } from './toggle';

/**
 * - `caps`: a −1 tray; each picked option rises into its own raised cap.
 * - `fused`: a −1 tray; picked neighbours fuse into one raised pill that stretches and splits.
 * - `sunk`: a row of raised keys; a picked key is pressed into the surface and turns ruby.
 */
export type RuToggleGroupLook = 'caps' | 'fused' | 'sunk';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Pick several options from a row of toggles. Options are `ruToggle` buttons, as in the
 * segmented control, whose styles it shares:
 *
 *   <ru-toggle-group [(value)]="marks" aria-label="Format">
 *     <button ruToggle="bold" aria-label="Bold"><ru-icon [icon]="ruBold" /></button>
 *     <button ruToggle="italic" aria-label="Italic"><ru-icon [icon]="ruItalic" /></button>
 *   </ru-toggle-group>
 *
 * Works with signal forms (`value` model, an array), reactive and template forms. Behaviour,
 * roving focus and ARIA come from ng-primitives' toggle group in multiple mode.
 */
@Component({
  selector: 'ru-toggle-group',
  imports: [RuShape, RuLayer],
  hostDirectives: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    provideToggleGroupState(),
    provideRovingFocusGroupState({ inherit: true }),
    provideValueAccessor(() => RuToggleGroup),
    { provide: RU_TOGGLE_HOST, useExisting: forwardRef(() => RuToggleGroup) },
  ],
  host: {
    class: 'ru-toggle-group ru-toggles',
    '[attr.data-layer]': "look() === 'sunk' ? null : -1",
    '[attr.data-look]': 'look()',
    '[attr.data-ready]': 'ready() ? "" : null',
  },
  template: `
    @if (look() === 'fused') {
      @for (cap of caps(); track $index) {
        <span
          class="ru-toggles-cap"
          ruShape
          ruLayer="1"
          ruPaint="control"
          [attr.data-on]="cap.on ? '' : null"
          [attr.data-lead]="cap.lead ? '' : null"
          [style.top.px]="cap.y"
          [style.height.px]="cap.h"
          [style.width.px]="cap.w"
          [style.transform]="'translateX(' + cap.x + 'px)'"
        ></span>
      }
    }
    <ng-content />
  `,
  styleUrl: './toggles.scss',
})
export class RuToggleGroup<T = unknown> extends RuFormControl<T[]> implements RuToggleHost {
  readonly value = model<T[]>([]);
  readonly look = input<RuToggleGroupLook>('caps');

  protected readonly control = this.value;
  protected readonly empty: T[] = [];

  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly toggles = contentChildren(RuToggle, { descendants: true });
  private readonly boxes = signal<Box[]>([]);
  protected readonly ready = signal(false);

  /**
   * One cap per option. A picked option's cap covers its whole run of picked neighbours, so the
   * caps of a run lie on top of each other and read as one pill; picking or dropping a neighbour
   * stretches or splits it. An unpicked option's cap shrinks back onto the option and fades.
   */
  protected readonly caps = computed(() => {
    const boxes = this.boxes();
    const on = this.toggles().map((t) => t.selected());
    if (boxes.length !== on.length) return [];
    return boxes.map((box, i) => {
      if (!on[i]) return { ...box, on: false, lead: false };
      let start = i;
      let end = i;
      while (on[start - 1]) start--;
      while (on[end + 1]) end++;
      const x = boxes[start].x;
      return { ...box, x, w: boxes[end].x + boxes[end].w - x, on: true, lead: i === start };
    });
  });

  constructor() {
    super();
    ngpToggleGroup<T>({
      type: signal('multiple'),
      allowDeselection: signal(true),
      value: this.value,
      disabled: this.isDisabled,
      onValueChange: (value) => this.commit(value),
    });
    nearestHover('.ru-toggle-item');

    const measure = () =>
      this.boxes.set(
        this.toggles().map(({ element: el }) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })),
      );
    afterRenderEffect(() => {
      if (this.look() === 'fused') measure();
    });
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.look() === 'fused' && measure());
      observer.observe(this.host);
      destroyRef.onDestroy(() => observer.disconnect());
      // Caps start where they belong; transitions begin after the first layout.
      requestAnimationFrame(() => this.ready.set(true));
    });
  }

  readonly selectOnFocus = false;

  layerFor(selected: boolean): RuLayerLevel | null {
    switch (this.look()) {
      case 'caps':
        return selected ? 1 : null;
      case 'sunk':
        return selected ? -1 : 1;
      default:
        return null;
    }
  }
}
