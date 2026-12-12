import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgpTabButton, NgpTabList, NgpTabset, injectTabsetState } from 'ng-primitives/tabs';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RubyIcon } from '../../icons/icon';
import { RubyIconData } from '../../icons/format';

export interface RubyTabBarItem {
  readonly value: string;
  readonly label: string;
  readonly icon: RubyIconData;
  readonly badge?: number;
}

/**
 * A bottom bar with 3–5 destinations for phones, on ng-primitives tabs (arrow keys, Home, End).
 * The bar is a raised surface; a −1 pill slides behind the active icon. A pressed item darkens its
 * icon well, and badges pop in and out.
 *
 *   <ruby-tab-bar [items]="destinations" [(value)]="tab" />
 */
@Component({
  selector: 'ruby-tab-bar',
  imports: [NgpTabList, NgpTabButton, RubyShape, RubyIndicator, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tab-bar.scss',
  hostDirectives: [{ directive: NgpTabset, inputs: ['ngpTabsetValue: value'], outputs: ['ngpTabsetValueChange: valueChange'] }],
  template: `
    <div #list class="ruby-tb-list" ngpTabList rubyShape [attr.aria-label]="label()">
      <span class="ruby-tb-thumb" rubyShape [rubyIndicator]="thumbTo()"></span>
      @for (item of items(); track item.value) {
        <button #tab class="ruby-tb-item" ngpTabButton [ngpTabButtonValue]="item.value" [attr.aria-label]="item.badge ? item.label + ' (' + item.badge + ')' : null">
          <span class="ruby-tb-icon">
            <ruby-icon [icon]="item.icon" />
            @if (item.badge) {
              <span class="ruby-tb-badge" animate.enter="ruby-tb-badge-in" animate.leave="ruby-tb-badge-out">{{ item.badge }}</span>
            }
          </span>
          <span class="ruby-tb-label">{{ item.label }}</span>
        </button>
      }
    </div>
  `,
  host: { class: 'ruby-tab-bar' },
})
export class RubyTabBar {
  readonly items = input.required<readonly RubyTabBarItem[]>();
  readonly label = input('Main');

  private readonly state = injectTabsetState();
  private readonly tabs = viewChildren<ElementRef<HTMLElement>>('tab');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  /** The pill hugs the active item's icon. */
  protected readonly thumbTo = computed(() => {
    const i = this.items().findIndex((item) => item.value === this.state().selectedTab());
    return this.tabs()[i]?.nativeElement.querySelector<HTMLElement>('.ruby-tb-icon') ?? null;
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.list().nativeElement, '.ruby-tb-item');
      destroyRef.onDestroy(() => zone.destroy());
    });
  }
}
