import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  forwardRef,
  model,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import { ngpToggleGroup, provideToggleGroupState } from 'ng-primitives/toggle-group';

import { provideValueAccessor, RubyFormControl } from './form-control';
import { nearestHover } from './group';
import { RUBY_TOGGLE_HOST, RubyToggle, type RubyToggleHost } from './toggle';
import { RubyFuse } from '../foundations/fuse/fuse';
import { RubyControlShape } from '../foundations/shape/control-shape';

/**
 * Pick several options from a row of toggles. Options are `rubyToggle` buttons, as in the
 * segmented control, whose styles it shares:
 *
 *   <ruby-toggle-group [(value)]="marks" aria-label="Format">
 *     <button rubyToggle="bold" aria-label="Bold"><ruby-icon [icon]="rubyBold" /></button>
 *     <button rubyToggle="italic" aria-label="Italic"><ruby-icon [icon]="rubyItalic" /></button>
 *   </ruby-toggle-group>
 *
 * A −1 tray; picked neighbours fuse into one quiet pill (`ruby-fuse`) that stretches and splits.
 * Works with signal forms (`value` model, an array), reactive and template forms. Behaviour,
 * roving focus and ARIA come from ng-primitives' toggle group in multiple mode.
 */
@Component({
  selector: 'ruby-toggle-group',
  imports: [RubyFuse],
  hostDirectives: [RubyControlShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    provideToggleGroupState(),
    provideRovingFocusGroupState({ inherit: true }),
    provideValueAccessor(() => RubyToggleGroup),
    { provide: RUBY_TOGGLE_HOST, useExisting: forwardRef(() => RubyToggleGroup) },
  ],
  host: {
    class: 'ruby-toggle-group ruby-toggles',
    'data-layer': '-1',
    '[attr.aria-invalid]': 'showInvalid() || null',
  },
  template: `
    <ruby-fuse
      [items]="items()"
      [on]="picked()"
      paint="quiet"
    />
    <ng-content />
  `,
  styleUrl: './toggles.scss',
})
export class RubyToggleGroup<T = unknown> extends RubyFormControl<T[]> implements RubyToggleHost {
  readonly value = model<T[]>([]);

  protected readonly control = this.value;
  protected readonly empty: T[] = [];

  private readonly toggles = contentChildren(RubyToggle, { descendants: true });
  protected readonly items = computed(() => this.toggles().map((t) => t.element));
  protected readonly picked = computed(() => this.toggles().map((t) => t.selected()));

  readonly selectOnFocus = false;
  // A group role has no required or read-only state; only the invalid state stays on the host.
  protected override readonly ariaOnHost = false;

  constructor() {
    super();
    ngpToggleGroup<T>({
      type: signal('multiple'),
      allowDeselection: signal(true),
      value: this.value,
      disabled: this.isDisabled,
      onValueChange: (value) => this.commit(value),
    });
    nearestHover('.ruby-toggle-item');
  }
}

export const RubyToggleGroupImports = [RubyToggleGroup, RubyToggle] as const;
