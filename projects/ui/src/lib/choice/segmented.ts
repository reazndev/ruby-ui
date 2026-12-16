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
import { RubyIndicator } from '../foundations/indicator/indicator';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyControlShape } from '../foundations/shape/control-shape';
import { RubyFormControl, provideValueAccessor } from './form-control';
import { nearestHover } from './group';
import { RUBY_TOGGLE_HOST, RubyToggle, RubyToggleHost } from './toggle';

/**
 * Pick one of a few options with a sliding thumb. Options are `rubyToggle` buttons:
 *
 *   <ruby-segmented [(value)]="range" aria-label="Range">
 *     <button rubyToggle="day">Day</button>
 *     <button rubyToggle="week">Week</button>
 *   </ruby-segmented>
 *
 * Track −1, a raised neutral thumb (the shared sliding indicator) that springs to the picked
 * option, nearest-option hover. Works with signal forms (`value` model), reactive and template
 * forms. Behaviour, roving focus and ARIA come from ng-primitives' toggle group in single mode.
 */
@Component({
  selector: 'ruby-segmented',
  imports: [RubyIndicator, RubyControlShape, RubyLayer],
  hostDirectives: [RubyControlShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    provideToggleGroupState(),
    provideRovingFocusGroupState({ inherit: true }),
    provideValueAccessor(() => RubySegmented),
    { provide: RUBY_TOGGLE_HOST, useExisting: forwardRef(() => RubySegmented) },
  ],
  host: { class: 'ruby-segmented ruby-toggles', 'data-layer': '-1', '[attr.role]': "'radiogroup'" },
  template: `
    <span
      class="ruby-toggles-thumb"
      [rubyIndicator]="active()"
      rubyControlShape
      rubyLayer="1"
      rubyPaint="quiet"></span>
    <ng-content />
  `,
  styleUrl: './toggles.scss',
})
export class RubySegmented<T = unknown> extends RubyFormControl<T | null> implements RubyToggleHost {
  readonly value = model<T | null>(null);

  protected readonly control = this.value;
  protected readonly empty = null;

  private readonly toggles = contentChildren(RubyToggle, { descendants: true });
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
    nearestHover('.ruby-toggle-item');
  }

  readonly selectOnFocus = true;
}

export const RubySegmentedImports = [RubySegmented, RubyToggle] as const;
