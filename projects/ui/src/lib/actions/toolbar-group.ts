import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  ElementRef,
  input,
  model,
  ViewEncapsulation,
} from '@angular/core';
import { ngpInteractions } from 'ng-primitives/interactions';
import { provideRovingFocusGroupState } from 'ng-primitives/roving-focus';
import {
  injectToggleGroupItemState,
  ngpToggleGroup,
  NgpToggleGroupItem,
  provideToggleGroupState,
} from 'ng-primitives/toggle-group';

import { RubyButtonBody } from './button-surface';
import {
  RUBY_TOGGLE_BUTTON_HOST,
  RUBY_TOGGLE_BUTTON_TEMPLATE,
  RubyToggleButtonLook,
} from './toggle-button';
import { RubyIndicator } from '../foundations/indicator/indicator';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';

/** `single`: one item on at a time, like radio buttons. `multiple`: any number on. */
export type RubyToolbarGroupType = 'single' | 'multiple';

/**
 * Toggles in a toolbar that share one value. In a `single` group one item is always on once
 * picked (alignment), and one raised highlight slides to it, as in a segmented control. In a
 * `multiple` group any number are on (formatting marks), and neighbours that are on fuse. The group
 * adds no box of its own: its items stay in the toolbar's row and arrow-key ring.
 *
 *   <ruby-toolbar aria-label="Format">
 *     <ruby-toolbar-group type="single" [(value)]="align" aria-label="Align">
 *       <button rubyToolbarToggle="left" iconOnly [icon]="rubyAlignLeft" aria-label="Align left"></button>
 *       <button rubyToolbarToggle="center" iconOnly [icon]="rubyAlignCenter" aria-label="Align center"></button>
 *     </ruby-toolbar-group>
 *   </ruby-toolbar>
 */
@Component({
  selector: 'ruby-toolbar-group',
  imports: [RubyIndicator, RubyShape, RubyLayer],
  // The highlight sits in the toolbar's box (the group is `display: contents`) and under the items.
  template: `
    @if (type() === 'single') {
      <span
        class="ruby-toolbar-thumb"
        [rubyIndicator]="active()"
        rubyShape
        rubyLayer="1"
        rubyPaint="quiet"
      ></span>
    }
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Joins the toolbar's focus ring instead of starting its own, so arrows cross the group's edge.
  providers: [provideToggleGroupState(), provideRovingFocusGroupState({ inherit: true })],
  host: { class: 'ruby-toolbar-group', '[attr.data-type]': 'type()' },
})
export class RubyToolbarGroup<T = unknown> {
  readonly type = input<RubyToolbarGroupType>('single');
  /** The values of the items that are on. A `single` group holds at most one. */
  readonly value = model<T[]>([]);
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly items = contentChildren(NgpToggleGroupItem, { descendants: true });
  private readonly elements = contentChildren<unknown, ElementRef<HTMLElement>>(
    NgpToggleGroupItem,
    { descendants: true, read: ElementRef },
  );
  /** The picked item of a single group. A disabled one paints its own face, so the highlight leaves it. */
  protected readonly active = computed(() => {
    const value: readonly unknown[] = this.value();
    const index = this.items().findIndex(
      (item) => value.includes(item.value()) && !item.disabled(),
    );
    return this.disabled() || index < 0 ? null : this.elements().at(index)?.nativeElement;
  });

  constructor() {
    ngpToggleGroup<T>({
      type: this.type,
      // A picked option in a single group stays picked, as in a radio group.
      allowDeselection: computed(() => this.type() === 'multiple'),
      value: this.value,
      disabled: this.disabled,
      onValueChange: (value) => this.value.set(value),
    });
  }
}

/**
 * A toggle button inside `ruby-toolbar-group`; its input is the value. It looks and sizes like
 * `rubyToggleButton` and is already a toolbar item, so it takes no `rubyToolbarItem`.
 */
@Component({
  selector: 'button[rubyToolbarToggle]',
  exportAs: 'rubyToolbarToggle',
  imports: [RubyButtonBody],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    {
      directive: NgpToggleGroupItem,
      inputs: [
        'ngpToggleGroupItemValue: rubyToolbarToggle',
        'ngpToggleGroupItemDisabled: disabled',
      ],
    },
    RubyShape,
  ],
  host: {
    ...RUBY_TOGGLE_BUTTON_HOST,
    class: `${RUBY_TOGGLE_BUTTON_HOST.class} ruby-toolbar-toggle`,
    type: 'button',
  },
  template: RUBY_TOGGLE_BUTTON_TEMPLATE,
  styleUrl: './toggle-button.scss',
})
export class RubyToolbarToggle extends RubyToggleButtonLook {
  private readonly item = injectToggleGroupItemState();
  protected readonly on = computed(() => this.item().selected());

  constructor() {
    super();
    ngpInteractions({ hover: true, press: true, focusVisible: true });
  }
}
