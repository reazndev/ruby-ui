import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RubyBlockLayout,
  RubyButton,
  RubyCtaBand,
  RubyCtaLook,
  RubyFaq,
  RubyLogoStrip,
  RubyPricing,
  RubyPricingPeriod,
  RubyProjectGrid,
  RubyProjectGridLook,
  RubySiteFooter,
  rubyArrowRight,
} from '@reazndev/ruby-ui';
import { FAQ, FOOTER, LOGOS, PROJECTS, TIERS } from '../../pages/blk-shared/blk-data';
import { ScHeroDemo } from '../../pages/blk-shared/blk-demos';
import { previewLoop } from '../preview';
import { fitWidth } from './fit';

/*
 * Blocks are page sections, so each preview is a miniature: the real block laid out at desktop
 * width and zoomed into the card, with one of its settings changing.
 */

/** Steps that flip a block's heading between stacked and aside (R-block-heading). */
function layouts(set: (layout: RubyBlockLayout) => void, first: RubyBlockLayout = 'stacked') {
  const other: RubyBlockLayout = first === 'stacked' ? 'aside' : 'stacked';
  return [() => set(first), () => set(other)];
}

/** The hero in small: the ASCII field drifts and the headline's last word loops. */
@Component({
  selector: 'sc-hero-preview',
  imports: [ScHeroDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<sc-hero-demo />`,
  styles: ':host { align-self: start; }',
})
export class HeroPreview {
  constructor() {
    fitWidth(1040, 0.5);
  }
}

/** The miniature scrolls independently of the gallery. */
@Component({
  selector: 'sc-landing-preview',
  imports: [ScHeroDemo, RubyLogoStrip, RubyPricing, RubyCtaBand, RubySiteFooter, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <sc-hero-demo />
      <ruby-logo-strip eyebrow="Trusted by teams at" layout="aside" [logos]="logos" />
      <ruby-pricing eyebrow="Pricing" heading="Pick a plan" [tiers]="tiers" />
      <ruby-cta-band heading="Start building today" lede="Free while you try it.">
        <button rubyButton variant="primary" size="lg" [iconEnd]="arrow">Get started</button>
      </ruby-cta-band>
      <ruby-site-footer [columns]="footer" note="© 2026 Ruby Labs" />
    </div>
  `,
  styles: `
    :host { align-self: stretch; min-height: 0; overflow-y: auto; }
    .page {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 72px;
    }
  `,
})
export class LandingPreview {
  protected readonly logos = LOGOS;
  protected readonly tiers = TIERS;
  protected readonly footer = FOOTER;
  protected readonly arrow = rubyArrowRight;
  constructor() {
    fitWidth(1040, 0.5);
  }
}

/** The project grid in its three looks: expand gallery, tilt covers and index rows. */
@Component({
  selector: 'sc-projects-preview',
  imports: [RubyProjectGrid],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-project-grid heading="Selected work" [projects]="projects" [look]="look()" />`,
  styles: ':host { align-self: start; }',
})
export class ProjectsPreview {
  protected readonly projects = PROJECTS;
  protected readonly look = signal<RubyProjectGridLook>('gallery');

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop((['gallery', 'covers', 'index'] as const).map((l) => () => this.look.set(l)), 3000);
  }
}

/** The period switches between monthly and yearly; the prices roll. */
@Component({
  selector: 'sc-pricing-preview',
  imports: [RubyPricing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-pricing heading="Pick a plan" lede="Change or cancel any time." [tiers]="tiers" [period]="period()" yearlyNote="−20%" />`,
  styles: ':host { align-self: start; }',
})
export class PricingPreview {
  protected readonly tiers = TIERS;
  protected readonly period = signal<RubyPricingPeriod>('month');

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop((['month', 'year'] as const).map((p) => () => this.period.set(p)));
  }
}

@Component({
  selector: 'sc-faq-preview',
  imports: [RubyFaq],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-faq heading="Questions" [items]="faq" />`,
  styles: ':host { align-self: start; }',
})
export class FaqPreview {
  protected readonly faq = FAQ.slice(0, 4);

  constructor() {
    fitWidth(1040, 0.5);
  }
}

/** The closing band in both looks: the dot ripple and the ruby band. */
@Component({
  selector: 'sc-cta-preview',
  imports: [RubyCtaBand, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-cta-band heading="Start building today" lede="Free while you try it. No card needed." [look]="look()">
      <button rubyButton [variant]="look() === 'ruby' ? 'secondary' : 'primary'" size="lg" [iconEnd]="arrow">Get started</button>
    </ruby-cta-band>
  `,
  styles: ':host { align-self: center; }',
})
export class CtaPreview {
  protected readonly arrow = rubyArrowRight;
  protected readonly look = signal<RubyCtaLook>('ripple');

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop((['ripple', 'ruby'] as const).map((l) => () => this.look.set(l)), 3000);
  }
}

/** The footer's columns sit beside the brand, then under it. */
@Component({
  selector: 'sc-footer-preview',
  imports: [RubySiteFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-site-footer [columns]="columns" note="© 2026 Ruby Labs" [layout]="layout()">
      <span rubyFooterBrand class="brand"><i></i>Ruby</span>
    </ruby-site-footer>
  `,
  styles: `
    :host { align-self: start; }
    .brand { display: inline-flex; align-items: center; gap: 8px; }
    .brand i { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(var(--pri-top), var(--pri-bot)); }
  `,
})
export class FooterPreview {
  protected readonly columns = FOOTER;
  protected readonly layout = signal<RubyBlockLayout>('aside');

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop(layouts((l) => this.layout.set(l), 'aside'), 3000);
  }
}
