import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  type ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  type Signal,
  TemplateRef,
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
  /**
   * Price per month when billed monthly. A number rolls to its new value and reads "/ month"; text
   * such as "Custom" shows as it is.
   */
  readonly monthly: number | string;
  /** Price per month when billed yearly, as a number or text. */
  readonly yearly: number | string;
  readonly blurb?: string;
  readonly features: readonly string[];
  /** Button label, starting with a verb. */
  readonly cta: string;
  /** Makes the call to action a link to this URL, such as a sales form. `(choose)` still fires. */
  readonly href?: string;
  /** A badge label such as "Popular". The tier with a badge is a −1 card, and its top edge is cut around the badge. */
  readonly badge?: string;
}

export type RubyPricingPeriod = 'month' | 'year';

export interface RubyPriceAmountContext {
  readonly $implicit: RubyPriceTier;
  readonly period: RubyPricingPeriod;
  /** The tier's `monthly` or `yearly` value for the period. */
  readonly price: number | string;
}

export interface RubyPriceFeatureContext {
  readonly $implicit: string;
  readonly tier: RubyPriceTier;
  readonly index: number;
}

/**
 * Custom content for each tier's price line, in place of the rolling number and "/ month".
 *
 *   <ng-template rubyPriceAmount let-tier let-price="price">{{ price }} / seat</ng-template>
 */
@Directive({ selector: 'ng-template[rubyPriceAmount]' })
export class RubyPriceAmount {
  static ngTemplateContextGuard(
    _dir: RubyPriceAmount,
    _context: unknown,
  ): _context is RubyPriceAmountContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyPriceAmountContext>>(TemplateRef);
}

/**
 * Custom content for each row of a tier's feature list, in place of the check and the text.
 *
 *   <ng-template rubyPriceFeature let-feature>{{ feature }}</ng-template>
 */
@Directive({ selector: 'ng-template[rubyPriceFeature]' })
export class RubyPriceFeature {
  static ngTemplateContextGuard(
    _dir: RubyPriceFeature,
    _context: unknown,
  ): _context is RubyPriceFeatureContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyPriceFeatureContext>>(TemplateRef);
}

/** The templates a `ruby-pricing` hands to its tiers. */
abstract class RubyPriceSlots {
  abstract readonly amountSlot: Signal<RubyPriceAmount | undefined>;
  abstract readonly featureSlot: Signal<RubyPriceFeature | undefined>;
}

/** The ISO 4217 currency of prices: `provideRuby({ dates: { currency } })`, else euro. */
const appCurrency = () => inject(RUBY_CONFIG).dates?.currency ?? 'EUR';

/**
 * One pricing tier: on the ground, or a −1 card with its badge on the middle of the top edge,
 * half outside, and the edge cut around it with flared walls. Takes `rubyPriceAmount` and
 * `rubyPriceFeature` templates; inside `ruby-pricing` it uses the section's.
 */
@Component({
  selector: 'ruby-price-tier',
  imports: [NgTemplateOutlet, RubyShape, RubyLayer, RubyButton, RubyIcon, RubySlidingNumber],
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
      @let rolling = amount();
      <p class="ruby-price-amount">
        @if (amountSlot(); as custom) {
          <ng-container
            *ngTemplateOutlet="
              custom.template;
              context: { $implicit: tier(), period: period(), price: price() }
            "
          />
        } @else if (rolling !== null) {
          <ruby-sliding-number
            [value]="rolling"
            [format]="format()"
            [announce]="false"
          />
          <span class="ruby-price-per">{{ labels.perMonth }}</span>
        } @else {
          <span class="ruby-price-value">{{ price() }}</span>
        }
      </p>
      @if (tier().href; as href) {
        <a
          rubyButton
          class="ruby-price-cta"
          [variant]="tier().badge ? 'primary' : 'secondary'"
          [href]="href"
          (click)="choose.emit()"
          >{{ tier().cta }}</a
        >
      } @else {
        <button
          rubyButton
          class="ruby-price-cta"
          [variant]="tier().badge ? 'primary' : 'secondary'"
          (click)="choose.emit()"
        >
          {{ tier().cta }}
        </button>
      }
      <ul class="ruby-price-features">
        @for (f of tier().features; track $index) {
          <li>
            @if (featureSlot(); as custom) {
              <ng-container
                *ngTemplateOutlet="
                  custom.template;
                  context: { $implicit: f, tier: tier(), index: $index }
                "
              />
            } @else {
              <ruby-icon [icon]="check" />{{ f }}
            }
          </li>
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
  private readonly section = inject(RubyPriceSlots, { optional: true });
  private readonly ownAmount = contentChild(RubyPriceAmount);
  private readonly ownFeature = contentChild(RubyPriceFeature);
  protected readonly amountSlot = computed(() => this.ownAmount() ?? this.section?.amountSlot());
  protected readonly featureSlot = computed(() => this.ownFeature() ?? this.section?.featureSlot());
  protected readonly price = computed(() =>
    this.period() === 'year' ? this.tier().yearly : this.tier().monthly,
  );
  /** The price when it is a number, for the rolling digits; text shows as it is. */
  protected readonly amount = computed(() => {
    const price = this.price();
    return typeof price === 'number' ? price : null;
  });
  protected readonly format = computed<Intl.NumberFormatOptions>(() => ({
    style: 'currency',
    currency: /^[a-z]{3}$/i.test(this.currency()) ? this.currency() : 'EUR',
    maximumFractionDigits: 0,
  }));
}

/**
 * Pricing tiers with a monthly/yearly switch; prices flow to their new value. The tier with a
 * `badge` is a −1 card cut around it, the others stay on the ground (0). Takes the shared
 * block heading (`heading`, `eyebrow`, `lede`, `layout`, `align`), and `rubyPriceAmount` and
 * `rubyPriceFeature` templates for every tier.
 *
 *   <ruby-pricing heading="Pick a plan" [tiers]="tiers" [(period)]="period" yearlyNote="−20%" (choose)="start($event)" />
 */
@Component({
  selector: 'ruby-pricing',
  imports: [RubyBlock, RubySegmented, RubyToggle, RubyStagger, RubyPriceTierCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RUBY_BLOCK_OPTIONS],
  providers: [{ provide: RubyPriceSlots, useExisting: forwardRef(() => RubyPricing) }],
  host: { class: 'ruby-pricing' },
  template: `
    <ruby-block [options]="options">
      <ng-container ngProjectAs="[rubyBlockHead]"
        ><ng-content select="[rubyBlockHead]"
      /></ng-container>
      <div class="ruby-pricing-body">
        @if (periods().length > 1) {
          <ruby-segmented
            class="ruby-pricing-period"
            [value]="shownPeriod()"
            (valueChange)="pick($event)"
            [attr.aria-label]="labels.billingPeriod"
          >
            @for (p of periods(); track p) {
              <button [rubyToggle]="p">
                @if (p === 'month') {
                  {{ labels.monthly }}
                } @else {
                  {{ labels.yearly }}
                  @if (yearlyNote()) {
                    <span class="ruby-pricing-note">{{ yearlyNote() }}</span>
                  }
                }
              </button>
            }
          </ruby-segmented>
        }
        <div
          class="ruby-pricing-tiers"
          rubyStagger
          [rubyStaggerStep]="70"
        >
          @for (t of tiers(); track $index) {
            <ruby-price-tier
              [tier]="t"
              [period]="shownPeriod()"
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
export class RubyPricing implements RubyPriceSlots {
  protected readonly labels = injectRubyLabels();
  readonly tiers = input.required<readonly RubyPriceTier[]>();
  readonly currency = input(appCurrency());
  /** A short note on the yearly option, such as "−20%". */
  readonly yearlyNote = input('');
  /** The billing periods on offer, in order. With one period the switch is hidden. */
  readonly periods = input<readonly RubyPricingPeriod[]>(['month', 'year']);
  readonly period = model<RubyPricingPeriod>('month');
  readonly choose = output<RubyPriceTier>();

  /** @internal The section's amount template, for its tiers. */
  readonly amountSlot = contentChild(RubyPriceAmount);
  /** @internal The section's feature template, for its tiers. */
  readonly featureSlot = contentChild(RubyPriceFeature);

  protected readonly options = inject(RubyBlockOptions);
  /** The bound period, or the first one on offer when `periods` leaves it out. */
  protected readonly shownPeriod = computed(() => {
    const offered = this.periods();
    return offered.includes(this.period()) ? this.period() : (offered[0] ?? this.period());
  });

  protected pick(period: RubyPricingPeriod | null): void {
    if (period !== null) {
      this.period.set(period);
    }
  }
}

export const RubyPricingImports = [
  RubyPricing,
  RubyPriceTierCard,
  RubyPriceAmount,
  RubyPriceFeature,
] as const;
