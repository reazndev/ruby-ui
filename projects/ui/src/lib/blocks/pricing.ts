import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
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
import { ShapeKind } from '../foundations/shape/kinds';
import { edgeNotchShape } from '../foundations/shape/joins';
import { RuIcon } from '../icons/icon';
import { ruCheck } from '../icons/icons';
import { cornerNotchShape } from '../layout/kinds';
import { RuNumberFlow } from '../showpiece/numberflow/number-flow';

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
  /** A badge label such as "Popular". The tier with a badge is raised and notched around it. */
  readonly badge?: string;
}

export type RuPricingPeriod = 'month' | 'year';

/**
 * - `edge`: the badge sits on the middle of the top edge, half outside, and the edge is cut
 *   around it with flared walls.
 * - `corner`: the badge sits in the top-right corner, and the corner is notched around it.
 */
export type RuPricingLook = 'edge' | 'corner';

const KINDS: Record<RuPricingLook, ShapeKind> = { edge: edgeNotchShape, corner: cornerNotchShape('top-right') };

/** One pricing tier: on the ground, or raised and notched around its badge. */
@Component({
  selector: 'ru-price-tier',
  imports: [RuShape, RuLayer, RuButton, RuIcon, RuNumberFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-price-tier', '[attr.data-look]': 'look()', '[attr.data-highlight]': 'tier().badge ? "" : null' },
  template: `
    <div class="ru-price-surface" [ruShape]="kind()" [ruShapeTarget]="badge()?.nativeElement" [ruLayer]="tier().badge ? 1 : 0">
      <div class="ru-price-head">
        <h3 class="ru-price-name">{{ tier().name }}</h3>
        @if (tier().blurb) {
          <p class="ru-price-blurb">{{ tier().blurb }}</p>
        }
      </div>
      <p class="ru-price-amount">
        <ru-number-flow [value]="price()" [format]="format()" />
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
  readonly look = input<RuPricingLook>('edge');
  readonly choose = output<void>();

  protected readonly check = ruCheck;
  protected readonly badge = viewChild<ElementRef<HTMLElement>>('badge');
  protected readonly kind = computed(() => KINDS[this.look()]);
  protected readonly price = computed(() => (this.period() === 'year' ? this.tier().yearly : this.tier().monthly));
  protected readonly format = computed<Intl.NumberFormatOptions>(() => ({
    style: 'currency',
    currency: this.currency(),
    maximumFractionDigits: 0,
  }));
}

/**
 * Pricing tiers with a monthly/yearly switch; prices flow to their new value. The tier with a
 * `badge` is raised (+1) and notched around it, the others stay on the ground (0).
 *
 *   <ru-pricing [tiers]="tiers" [(period)]="period" yearlyNote="−20%" (choose)="start($event)" />
 */
@Component({
  selector: 'ru-pricing',
  imports: [RuSegmented, RuToggle, RuStagger, RuPriceTierCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-pricing', '[attr.data-look]': 'look()' },
  template: `
    <ru-segmented class="ru-pricing-period" [(value)]="period" aria-label="Billing period">
      <button ruToggle="month">Monthly</button>
      <button ruToggle="year">
        Yearly
        @if (yearlyNote()) {
          <span class="ru-pricing-note">{{ yearlyNote() }}</span>
        }
      </button>
    </ru-segmented>
    <div class="ru-pricing-tiers" ruStagger="rise" [ruStaggerStep]="70">
      @for (t of tiers(); track t.name) {
        <ru-price-tier [tier]="t" [period]="period()" [currency]="currency()" [look]="look()" (choose)="choose.emit(t)" />
      }
    </div>
  `,
  styleUrl: './pricing.scss',
})
export class RuPricing {
  readonly tiers = input.required<readonly RuPriceTier[]>();
  readonly currency = input('EUR');
  readonly look = input<RuPricingLook>('edge');
  /** A short note on the yearly option, such as "−20%". */
  readonly yearlyNote = input('');
  readonly period = model<RuPricingPeriod>('month');
  readonly choose = output<RuPriceTier>();
}
