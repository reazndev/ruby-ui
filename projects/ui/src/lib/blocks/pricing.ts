import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { RuButton } from '../actions/button';
import { RuSegmented } from '../choice/segmented';
import { RuToggle } from '../choice/toggle';
import { RuStagger } from '../effects/in-view';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { edgeNotchShape } from '../foundations/shape/joins';
import { RuIcon } from '../icons/icon';
import { ruCheck } from '../icons/icons';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RU_BLOCK_OPTIONS, RuBlock, RuBlockOptions } from './block';

export interface RuPriceTier {
  readonly name: string;
  /** Price per month when billed monthly. */
  readonly monthly: number;
  /** Price per month when billed yearly. */
  readonly yearly: number;
  readonly blurb?: string;
  readonly features: readonly string[];
  /** Button label, starting with a verb. */
  readonly cta: string;
  /** A badge label such as "Popular". The tier with a badge is a −1 card, and its top edge is cut around the badge. */
  readonly badge?: string;
}

export type RuPricingPeriod = 'month' | 'year';

/**
 * One pricing tier: on the ground, or a −1 card with its badge on the middle of the top edge,
 * half outside, and the edge cut around it with flared walls.
 */
@Component({
  selector: 'ru-price-tier',
  imports: [RuShape, RuLayer, RuButton, RuIcon, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-price-tier' },
  template: `
    <div class="ru-price-surface" [ruShape]="edge" [ruShapeTarget]="badge()?.nativeElement" [ruLayer]="tier().badge ? -1 : 0">
      <div class="ru-price-head">
        <h3 class="ru-price-name">{{ tier().name }}</h3>
        @if (tier().blurb) {
          <p class="ru-price-blurb">{{ tier().blurb }}</p>
        }
      </div>
      <p class="ru-price-amount">
        <ru-sliding-number [value]="price()" [format]="format()" [announce]="false" />
        <span class="ru-price-per">/ mo</span>
      </p>
      <button ruButton class="ru-price-cta" [variant]="tier().badge ? 'primary' : 'secondary'" (click)="choose.emit()">
        {{ tier().cta }}
      </button>
      <ul class="ru-price-features">
        @for (f of tier().features; track f) {
          <li><ru-icon [icon]="check" />{{ f }}</li>
        }
      </ul>
    </div>
    @if (tier().badge) {
      <span #badge class="ru-price-badge" ruShape ruLayer="1" ruPaint="primary">{{ tier().badge }}</span>
    }
  `,
})
export class RuPriceTierCard {
  readonly tier = input.required<RuPriceTier>();
  readonly period = input<RuPricingPeriod>('month');
  readonly currency = input('EUR');
  readonly choose = output<void>();

  protected readonly check = ruCheck;
  protected readonly edge = edgeNotchShape;
  protected readonly badge = viewChild<ElementRef<HTMLElement>>('badge');
  protected readonly price = computed(() => (this.period() === 'year' ? this.tier().yearly : this.tier().monthly));
  protected readonly format = computed<Intl.NumberFormatOptions>(() => ({
    style: 'currency',
    currency: this.currency(),
    maximumFractionDigits: 0,
  }));
}

/**
 * Pricing tiers with a monthly/yearly switch; prices flow to their new value. The tier with a
 * `badge` is a −1 card cut around it, the others stay on the ground (0). Takes the shared
 * block heading (`heading`, `eyebrow`, `lede`, `layout`, `align`).
 *
 *   <ru-pricing heading="Pick a plan" [tiers]="tiers" [(period)]="period" yearlyNote="−20%" (choose)="start($event)" />
 */
@Component({
  selector: 'ru-pricing',
  imports: [RuBlock, RuSegmented, RuToggle, RuStagger, RuPriceTierCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RU_BLOCK_OPTIONS],
  host: { class: 'ru-pricing' },
  template: `
    <ru-block [options]="options">
      <ng-container ngProjectAs="[ruBlockHead]"><ng-content select="[ruBlockHead]" /></ng-container>
      <div class="ru-pricing-body">
        <ru-segmented class="ru-pricing-period" [(value)]="period" aria-label="Billing period">
          <button ruToggle="month">Monthly</button>
          <button ruToggle="year">
            Yearly
            @if (yearlyNote()) {
              <span class="ru-pricing-note">{{ yearlyNote() }}</span>
            }
          </button>
        </ru-segmented>
        <div class="ru-pricing-tiers" ruStagger [ruStaggerStep]="70">
          @for (t of tiers(); track t.name) {
            <ru-price-tier [tier]="t" [period]="period()" [currency]="currency()" (choose)="choose.emit(t)" />
          }
        </div>
      </div>
    </ru-block>
  `,
  styleUrl: './pricing.scss',
})
export class RuPricing {
  readonly tiers = input.required<readonly RuPriceTier[]>();
  readonly currency = input('EUR');
  /** A short note on the yearly option, such as "−20%". */
  readonly yearlyNote = input('');
  readonly period = model<RuPricingPeriod>('month');
  readonly choose = output<RuPriceTier>();

  protected readonly options = inject(RuBlockOptions);
}
