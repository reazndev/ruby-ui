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
import { RuFuse } from '../foundations/fuse';
import { RuShape } from '../foundations/shape/shape';
import { RuFormControl, provideValueAccessor } from './form-control';
import { nearestHover } from './group';
import { RU_TOGGLE_HOST, RuToggle, RuToggleHost } from './toggle';

/**
 * Pick several options from a row of toggles. Options are `ruToggle` buttons, as in the
 * segmented control, whose styles it shares:
 *
 *   <ru-toggle-group [(value)]="marks" aria-label="Format">
 *     <button ruToggle="bold" aria-label="Bold"><ru-icon [icon]="ruBold" /></button>
 *     <button ruToggle="italic" aria-label="Italic"><ru-icon [icon]="ruItalic" /></button>
 *   </ru-toggle-group>
 *
 * A −1 tray; picked neighbours fuse into one quiet pill (`ru-fuse`) that stretches and splits.
 * Works with signal forms (`value` model, an array), reactive and template forms. Behaviour,
 * roving focus and ARIA come from ng-primitives' toggle group in multiple mode.
 */
@Component({
  selector: 'ru-toggle-group',
  imports: [RuFuse],
  hostDirectives: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    provideToggleGroupState(),
    provideRovingFocusGroupState({ inherit: true }),
    provideValueAccessor(() => RuToggleGroup),
    { provide: RU_TOGGLE_HOST, useExisting: forwardRef(() => RuToggleGroup) },
  ],
  host: { class: 'ru-toggle-group ru-toggles', 'data-layer': '-1' },
  template: `
    <ru-fuse [items]="items()" [on]="picked()" paint="quiet" />
    <ng-content />
  `,
  styleUrl: './toggles.scss',
})
export class RuToggleGroup<T = unknown> extends RuFormControl<T[]> implements RuToggleHost {
  readonly value = model<T[]>([]);

  protected readonly control = this.value;
  protected readonly empty: T[] = [];

  private readonly toggles = contentChildren(RuToggle, { descendants: true });
  protected readonly items = computed(() => this.toggles().map((t) => t.element));
  protected readonly picked = computed(() => this.toggles().map((t) => t.selected()));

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
  }

  readonly selectOnFocus = false;
}
