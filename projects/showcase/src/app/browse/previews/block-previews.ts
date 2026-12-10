import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChildren } from '@angular/core';
import {
  RuBento,
  RuBentoItem,
  RuBlock,
  RuBlockLayout,
  RuButton,
  RuCtaBand,
  RuCtaLook,
  RuSpinner,
  RuFaq,
  RuFeatureCard,
  RuLogoStrip,
  RuPricing,
  RuPricingPeriod,
  RuProjectGrid,
  RuProjectGridLook,
  RuQuotes,
  RuSiteFooter,
  RuSlidingNumber,
  RuSwitch,
  ruArrowRight,
} from '@reazndev/ruby-ui';
import { FAQ, FOOTER, LOGOS, PROJECTS, QUOTES, TIERS } from '../../pages/blk-shared/blk-data';
import { ScHeroDemo } from '../../pages/blk-shared/blk-demos';
import { previewLoop } from '../preview';
import { fitWidth } from './fit';

/*
 * Blocks are page sections, so each preview is a miniature: the real block laid out at desktop
 * width and zoomed into the card, with one of its settings changing.
 */

/** Steps that flip a block's heading between stacked and aside (R-block-heading). */
function layouts(set: (layout: RuBlockLayout) => void, first: RuBlockLayout = 'stacked') {
  const other: RuBlockLayout = first === 'stacked' ? 'aside' : 'stacked';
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

/** A whole landing page glides past: hero, logos, pricing, the closing band and the footer. */
@Component({
  selector: 'sc-landing-preview',
  imports: [ScHeroDemo, RuLogoStrip, RuPricing, RuCtaBand, RuSiteFooter, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page" [style.translate]="'0 ' + -offset() + 'px'">
      <sc-hero-demo #section />
      <ru-logo-strip eyebrow="Trusted by teams at" layout="aside" [logos]="logos" />
      <ru-pricing #section eyebrow="Pricing" heading="Pick a plan" [tiers]="tiers" />
      <ru-cta-band #section heading="Start building today" lede="Free while you try it.">
        <button ruButton variant="primary" size="lg" [iconEnd]="arrow">Get started</button>
      </ru-cta-band>
      <ru-site-footer #section [columns]="footer" note="© 2026 Ruby Labs" />
    </div>
  `,
  styles: `
    :host { align-self: start; }
    .page {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 72px;
      transition: translate calc(var(--t-morph) * 2.4) var(--ease-io);
    }
  `,
})
export class LandingPreview {
  protected readonly logos = LOGOS;
  protected readonly tiers = TIERS;
  protected readonly footer = FOOTER;
  protected readonly arrow = ruArrowRight;
  protected readonly offset = signal(0);
  private readonly sections = viewChildren('section', { read: ElementRef<HTMLElement> });

  constructor() {
    fitWidth(1040, 0.5);
    const show = (i: number) => () => this.offset.set(i ? this.sections()[i].nativeElement.offsetTop : 0);
    previewLoop([0, 1, 2, 3].map(show), 2600);
  }
}

/** A feature bento whose demos play: a number slides, a switch flips, a spinner waits. */
@Component({
  selector: 'sc-bento-preview',
  imports: [RuBlock, RuBento, RuBentoItem, RuFeatureCard, RuSlidingNumber, RuSwitch, RuSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-block eyebrow="Features" heading="Small parts you feel everywhere" [layout]="layout()">
      <ru-bento rowHeight="210px" [columns]="3">
        <ru-feature-card ruBentoItem [rows]="2" heading="Numbers that slide" text="Each digit rolls on its own.">
          <ru-sliding-number class="big" [value]="stars()" />
        </ru-feature-card>
        <ru-feature-card ruBentoItem [cols]="2" heading="Springs, not toggles" text="Thumbs land with a little give.">
          <ru-switch [checked]="on()">Auto-deploy</ru-switch>
        </ru-feature-card>
        <ru-feature-card ruBentoItem [cols]="2" heading="Quiet loading" text="A spinner that waits calmly.">
          <ru-spinner [size]="28" />
        </ru-feature-card>
      </ru-bento>
    </ru-block>
  `,
  styles: `
    :host { align-self: start; }
    .big { font-size: 64px; font-weight: 650; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
  `,
})
export class BentoPreview {
  protected readonly layout = signal<RuBlockLayout>('stacked');
  protected readonly stars = signal(2481);
  protected readonly on = signal(true);

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop([
      () => {
        this.stars.set(2481);
        this.on.set(true);
        this.layout.set('stacked');
      },
      () => this.stars.set(2496),
      () => this.on.set(false),
      () => this.stars.set(2510),
      () => this.layout.set('aside'),
      () => this.on.set(true),
    ]);
  }
}

/** The project grid in its three looks: expand gallery, tilt covers and index rows. */
@Component({
  selector: 'sc-projects-preview',
  imports: [RuProjectGrid],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-project-grid heading="Selected work" [projects]="projects" [look]="look()" />`,
  styles: ':host { align-self: start; }',
})
export class ProjectsPreview {
  protected readonly projects = PROJECTS;
  protected readonly look = signal<RuProjectGridLook>('gallery');

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop((['gallery', 'covers', 'index'] as const).map((l) => () => this.look.set(l)), 3000);
  }
}

/** The period switches between monthly and yearly; the prices roll. */
@Component({
  selector: 'sc-pricing-preview',
  imports: [RuPricing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-pricing heading="Pick a plan" lede="Change or cancel any time." [tiers]="tiers" [period]="period()" yearlyNote="−20%" />`,
  styles: ':host { align-self: start; }',
})
export class PricingPreview {
  protected readonly tiers = TIERS;
  protected readonly period = signal<RuPricingPeriod>('month');

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop((['month', 'year'] as const).map((p) => () => this.period.set(p)));
  }
}

/** The quote rail drifts by itself; the heading moves between stacked and aside. */
@Component({
  selector: 'sc-social-preview',
  imports: [RuQuotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-quotes eyebrow="Kind words" heading="Teams ship with it" [layout]="layout()" [quotes]="quotes" />`,
  styles: ':host { align-self: start; }',
})
export class SocialPreview {
  protected readonly quotes = QUOTES;
  protected readonly layout = signal<RuBlockLayout>('stacked');

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop(layouts((l) => this.layout.set(l)), 3200);
  }
}

/** Questions open one after another and split away from the stack, as a click would open them. */
@Component({
  selector: 'sc-faq-preview',
  imports: [RuFaq],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-faq heading="Questions" [items]="faq" />`,
  styles: ':host { align-self: start; }',
})
export class FaqPreview {
  protected readonly faq = FAQ.slice(0, 4);

  constructor() {
    fitWidth(1040, 0.5);
    const host: HTMLElement = inject(ElementRef).nativeElement;
    // A click that does not bubble: the card around the preview is a link and must not hear it.
    const toggle = (i: number) => () => void host.querySelectorAll('.ru-split-trigger')[i]?.dispatchEvent(new MouseEvent('click', { bubbles: false }));
    previewLoop([toggle(2), toggle(0), toggle(1), toggle(2)]);
  }
}

/** The closing band in both looks: the dot ripple and the ruby band. */
@Component({
  selector: 'sc-cta-preview',
  imports: [RuCtaBand, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-cta-band heading="Start building today" lede="Free while you try it. No card needed." [look]="look()">
      <button ruButton [variant]="look() === 'ruby' ? 'secondary' : 'primary'" size="lg" [iconEnd]="arrow">Get started</button>
    </ru-cta-band>
  `,
  styles: ':host { align-self: center; }',
})
export class CtaPreview {
  protected readonly arrow = ruArrowRight;
  protected readonly look = signal<RuCtaLook>('ripple');

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop((['ripple', 'ruby'] as const).map((l) => () => this.look.set(l)), 3000);
  }
}

/** The footer's columns sit beside the brand, then under it. */
@Component({
  selector: 'sc-footer-preview',
  imports: [RuSiteFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-site-footer [columns]="columns" note="© 2026 Ruby Labs" [layout]="layout()">
      <span ruFooterBrand class="brand"><i></i>Ruby</span>
    </ru-site-footer>
  `,
  styles: `
    :host { align-self: start; }
    .brand { display: inline-flex; align-items: center; gap: 8px; }
    .brand i { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(var(--pri-top), var(--pri-bot)); }
  `,
})
export class FooterPreview {
  protected readonly columns = FOOTER;
  protected readonly layout = signal<RuBlockLayout>('aside');

  constructor() {
    fitWidth(1040, 0.5);
    previewLoop(layouts((l) => this.layout.set(l), 'aside'), 3000);
  }
}
