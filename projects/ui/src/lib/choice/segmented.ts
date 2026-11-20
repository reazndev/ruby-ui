import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  contentChildren,
  forwardRef,
  model,
  signal,
} from '@angular/core';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { ngpToggleGroup, provideToggleGroupState } from 'ng-primitives/toggle-group';
import { RuIndicator } from '../foundations/indicator/indicator';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuFormControl, provideValueAccessor } from './form-control';
import { nearestHover } from './group';
import { RU_TOGGLE_HOST, RuToggle, RuToggleHost } from './toggle';

/**
 * Pick one of a few options with a sliding thumb. Options are `ruToggle` buttons:
 *
 *   <ru-segmented [(value)]="range" aria-label="Range">
 *     <button ruToggle="day">Day</button>
 *     <button ruToggle="week">Week</button>
 *   </ru-segmented>
 *
 * Track −1, a raised neutral thumb (the shared sliding indicator) that springs to the picked
 * option, nearest-option hover. Works with signal forms (`value` model), reactive and template
 * forms. Behaviour, roving focus and ARIA come from ng-primitives' toggle group in single mode.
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
  host: { class: 'ru-segmented ru-toggles', 'data-layer': '-1' },
  template: `
    <span class="ru-toggles-thumb" [ruIndicator]="active()" ruShape ruLayer="1" ruPaint="control"></span>
    <ng-content />
  `,
  styleUrl: './toggles.scss',
})
export class RuSegmented<T = unknown> extends RuFormControl<T | null> implements RuToggleHost {
  readonly value = model<T | null>(null);

  protected readonly control = this.value;
  protected readonly empty = null;

  private readonly toggles = contentChildren(RuToggle, { descendants: true });
  protected readonly active = computed(() => this.toggles().find((t) => t.selected())?.element ?? null);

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
  }

  readonly selectOnFocus = true;
}
