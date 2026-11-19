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
import { RuShape } from '../../foundations/shape/shape';
import { RuIndicator } from '../../foundations/indicator/indicator';
import { hoverZone } from '../../foundations/interactions/hover-zone';
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';

export interface RuTabBarItem {
  readonly value: string;
  readonly label: string;
  readonly icon: RuIconData;
  readonly badge?: number;
}

/**
 * - `pill`: a bar on a raised surface; a soft pill slides behind the active icon.
 * - `dock`: a floating +2 capsule; the active item is a ruby pill that opens to show its label.
 * - `dot`: icons only; a ruby dot slides under the active one.
 */
export type RuTabBarVariant = 'pill' | 'dock' | 'dot';

/**
 * A bottom bar with 3–5 destinations for phones, on ng-primitives tabs (arrow keys, Home, End).
 *
 *   <ru-tab-bar [items]="destinations" [(value)]="tab" variant="dock" />
 */
@Component({
  selector: 'ru-tab-bar',
  imports: [NgpTabList, NgpTabButton, RuShape, RuIndicator, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './tab-bar.scss',
  hostDirectives: [{ directive: NgpTabset, inputs: ['ngpTabsetValue: value'], outputs: ['ngpTabsetValueChange: valueChange'] }],
  template: `
    <div #list class="ru-tb-list" ngpTabList ruShape [attr.aria-label]="label()">
      <span class="ru-tb-thumb" ruShape [ruIndicator]="thumbTo()"></span>
      @for (item of items(); track item.value) {
        <button #tab class="ru-tb-item" ngpTabButton [ngpTabButtonValue]="item.value">
          <span class="ru-tb-icon">
            <ru-icon [icon]="item.icon" />
            @if (item.badge) {
              <span class="ru-tb-badge">{{ item.badge }}</span>
            }
          </span>
          <span class="ru-tb-label">{{ item.label }}</span>
        </button>
      }
    </div>
  `,
  host: { class: 'ru-tab-bar', '[attr.data-variant]': 'variant()' },
})
export class RuTabBar {
  readonly items = input.required<readonly RuTabBarItem[]>();
  readonly variant = input<RuTabBarVariant>('pill');
  readonly label = input('Main');

  private readonly state = injectTabsetState();
  private readonly tabs = viewChildren<ElementRef<HTMLElement>>('tab');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly activeTab = computed(() => {
    const i = this.items().findIndex((item) => item.value === this.state().selectedTab());
    return this.tabs()[i]?.nativeElement ?? null;
  });
  /** The pill hugs the icon in `pill`, the whole item otherwise. */
  protected readonly thumbTo = computed(() => {
    const tab = this.activeTab();
    return this.variant() === 'pill' ? (tab?.querySelector<HTMLElement>('.ru-tb-icon') ?? null) : tab;
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const zone = hoverZone(this.list().nativeElement, '.ru-tb-item');
      destroyRef.onDestroy(() => zone.destroy());
    });
  }
}
