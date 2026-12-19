import {
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  inject,
  input,
  model,
  output,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { RUBY_BLOCK_OPTIONS, RubyBlock, RubyBlockOptions } from './block';
import { RubyButton } from '../actions/button';
import { RubySegmented } from '../choice/segmented';
import { RubyToggle } from '../choice/toggle';
import { RubyStagger } from '../effects/in-view';
import { RubySlidingNumber } from '../effects/sliding-number';
import { RUBY_CONFIG } from '../foundations/config/tokens';
import { edgeNotchShape } from '../foundations/shape/joins';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { RubyIcon } from '../icons/icon';
import { rubyCheck } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

export interface RubyPriceTier {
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

export type RubyPricingPeriod = 'month' | 'year';

/** The ISO 4217 currency of prices: `provideRuby({ dates: { currency } })`, else euro. */
const appCurrency = () => inject(RUBY_CONFIG).dates?.currency ?? 'EUR';

/**
 * One pricing tier: on the ground, or a −1 card with its badge on the middle of the top edge,
 * half outside, and the edge cut around it with flared walls.
 */
@Component({
  selector: 'ruby-price-tier',
  imports: [RubyShape, RubyLayer, RubyButton, RubyIcon, RubySlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-price-tier' },
  template: `
    <div
      class="ruby-price-surface"
      [rubyShape]="edge"
      [rubyShapeTarget]="badge()?.nativeElement"
      [rubyLayer]="tier().badge ? -1 : 0"
    >
      <div class="ruby-price-head">
        <h3 class="ruby-price-name">{{ tier().name }}</h3>
        @if (tier().blurb) {
          <p class="ruby-price-blurb">{{ tier().blurb }}</p>
        }
      </div>
      <p class="ruby-price-amount">
        <ruby-sliding-number
          [value]="price()"
          [format]="format()"
          [announce]="false"
        />
        <span class="ruby-price-per">{{ labels.perMonth }}</span>
      </p>
      <button
        rubyButton
        class="ruby-price-cta"
        [variant]="tier().badge ? 'primary' : 'secondary'"
        (click)="choose.emit()"
      >
        {{ tier().cta }}
      </button>
      <ul class="ruby-price-features">
        @for (f of tier().features; track f) {
          <li><ruby-icon [icon]="check" />{{ f }}</li>
        }
      </ul>
    </div>
    @if (tier().badge) {
      <span
        #badge
        class="ruby-price-badge"
        rubyShape
        rubyLayer="1"
        rubyPaint="primary"
        >{{ tier().badge }}</span
      >
    }
  `,
})
export class RubyPriceTierCard {
  protected readonly labels = injectRubyLabels();
  readonly tier = input.required<RubyPriceTier>();
  readonly period = input<RubyPricingPeriod>('month');
  readonly currency = input(appCurrency());
  readonly choose = output<void>();

  protected readonly check = rubyCheck;
  protected readonly edge = edgeNotchShape;
  protected readonly badge = viewChild<ElementRef<HTMLElement>>('badge');
  protected readonly price = computed(() =>
    this.period() === 'year' ? this.tier().yearly : this.tier().monthly,
  );
  protected readonly format = computed<Intl.NumberFormatOptions>(() => ({
    style: 'currency',
    currency: /^[a-z]{3}$/i.test(this.currency()) ? this.currency() : 'EUR',
    maximumFractionDigits: 0,
  }));
}

/**
 * Pricing tiers with a monthly/yearly switch; prices flow to their new value. The tier with a
 * `badge` is a −1 card cut around it, the others stay on the ground (0). Takes the shared
 * block heading (`heading`, `eyebrow`, `lede`, `layout`, `align`).
 *
 *   <ruby-pricing heading="Pick a plan" [tiers]="tiers" [(period)]="period" yearlyNote="−20%" (choose)="start($event)" />
 */
@Component({
  selector: 'ruby-pricing',
  imports: [RubyBlock, RubySegmented, RubyToggle, RubyStagger, RubyPriceTierCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RUBY_BLOCK_OPTIONS],
  host: { class: 'ruby-pricing' },
  template: `
    <ruby-block [options]="options">
      <ng-container ngProjectAs="[rubyBlockHead]"
        ><ng-content select="[rubyBlockHead]"
      /></ng-container>
      <div class="ruby-pricing-body">
        <ruby-segmented
          class="ruby-pricing-period"
          [(value)]="period"
          [attr.aria-label]="labels.billingPeriod"
        >
          <button rubyToggle="month">{{ labels.monthly }}</button>
          <button rubyToggle="year">
            {{ labels.yearly }}
            @if (yearlyNote()) {
              <span class="ruby-pricing-note">{{ yearlyNote() }}</span>
            }
          </button>
        </ruby-segmented>
        <div
          class="ruby-pricing-tiers"
          rubyStagger
          [rubyStaggerStep]="70"
        >
          @for (t of tiers(); track t.name) {
            <ruby-price-tier
              [tier]="t"
              [period]="period()"
              [currency]="currency()"
              (choose)="choose.emit(t)"
            />
          }
        </div>
      </div>
    </ruby-block>
  `,
  styleUrl: './pricing.scss',
})
export class RubyPricing {
  protected readonly labels = injectRubyLabels();
  readonly tiers = input.required<readonly RubyPriceTier[]>();
  readonly currency = input(appCurrency());
  /** A short note on the yearly option, such as "−20%". */
  readonly yearlyNote = input('');
  readonly period = model<RubyPricingPeriod>('month');
  readonly choose = output<RubyPriceTier>();

  protected readonly options = inject(RubyBlockOptions);
}

export const RubyPricingImports = [RubyPricing, RubyPriceTierCard] as const;
