import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { ngpToggleGroup, provideToggleGroupState } from 'ng-primitives/toggle-group';
import { RuIndicator } from '../foundations/indicator/indicator';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuFormControl, provideValueAccessor } from './form-control';
import { nearestHover, travel } from './group';
import { liquidStretch } from './stretch';
import { RU_TOGGLE_HOST, RuToggle, RuToggleHost } from './toggle';

/**
 * - `thumb`: the sketch control. A raised neutral thumb springs to the picked option.
 * - `ruby`: a ruby thumb with white text that stretches like liquid as it travels.
 * - `expand`: icon options; the picked one opens to show its label and the thumb follows.
 */
export type RuSegmentedLook = 'thumb' | 'ruby' | 'expand';

/**
 * Pick one of a few options with a sliding thumb. Options are `ruToggle` buttons:
 *
 *   <ru-segmented [(value)]="range" aria-label="Range">
 *     <button ruToggle="day">Day</button>
 *     <button ruToggle="week">Week</button>
 *   </ru-segmented>
 *
 * Track −1, thumb +1 (the shared sliding indicator), nearest-option hover. Works with signal
 * forms (`value` model), reactive and template forms. Behaviour, roving focus and ARIA come from
 * ng-primitives' toggle group in single mode.
 */
@Component({
  selector: 'ru-segmented',
  imports: [RuIndicator, RuShape, RuLayer],
  hostDirectives: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    provideToggleGroupState(),
    provideRovingFocusGroupState({ inherit: true }),
    provideValueAccessor(() => RuSegmented),
    { provide: RU_TOGGLE_HOST, useExisting: forwardRef(() => RuSegmented) },
  ],
  host: { class: 'ru-segmented ru-toggles', 'data-layer': '-1', '[attr.data-look]': 'look()' },
  template: `
    <span
      #thumb
      class="ru-toggles-thumb"
      [ruIndicator]="active()"
      ruShape
      ruLayer="1"
      [ruPaint]="look() === 'ruby' ? 'primary' : 'control'"
    ></span>
    <ng-content />
  `,
  styleUrl: './toggles.scss',
})
export class RuSegmented<T = unknown> extends RuFormControl<T | null> implements RuToggleHost {
  readonly value = model<T | null>(null);
  readonly look = input<RuSegmentedLook>('thumb');

  protected readonly control = this.value;
  protected readonly empty = null;

  private readonly toggles = contentChildren(RuToggle, { descendants: true });
  protected readonly active = computed(() => this.toggles().find((t) => t.selected())?.element ?? null);
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  private readonly motion = inject(RuMotion);

  constructor() {
    super();
    ngpToggleGroup<T>({
      type: signal('single'),
      allowDeselection: signal(false),
      value: computed(() => {
        const value = this.value();
        return value === null ? [] : [value];
      }),
      disabled: this.isDisabled,
      onValueChange: (value) => this.commit(value[0] ?? null),
    });
    nearestHover('.ru-toggle-item');

    let from: HTMLElement | null = null;
    effect(() => {
      const to = this.active();
      untracked(() => {
        if (from && to && from !== to && this.look() === 'ruby') {
          liquidStretch(this.thumb().nativeElement, travel(from, to), this.motion.ms(RU_DURATION.move), 0.12);
        }
        from = to;
      });
    });
  }

  readonly selectOnFocus = true;

  layerFor(): null {
    return null;
  }
}
