import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RubyButton,
  RubyCtaBand,
  RubyFaq,
  RubyLogoStrip,
  RubyPricing,
  RubyPricingPeriod,
  RubyProjectGrid,
  RubyQuotes,
  RubySiteFooter,
  RubyTopBar,
  rubyArrowRight,
} from '@reazndev/ruby-ui';
import { FAQ, FOOTER, LOGOS, PROJECTS, QUOTES, TIERS } from '../blk-shared/blk-data';
import { ScHeroDemo } from '../blk-shared/blk-demos';

/** A whole landing page built from the blocks, for the portfolio and product sites. */
@Component({
  selector: 'sc-blk-landing-page',
  imports: [
    RubyTopBar,
    RubyButton,
    RubyLogoStrip,
    RubyProjectGrid,
    RubyQuotes,
    RubyPricing,
    RubyFaq,
    RubyCtaBand,
    RubySiteFooter,
    ScHeroDemo,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-top-bar class="bar">
      <a class="brand" href="#top"><i></i>Ruby</a>
      <span class="grow"></span>
      <nav class="links" aria-label="Sections">
        <a rubyButton variant="ghost" size="sm" href="#work">Work</a>
        <a rubyButton variant="ghost" size="sm" href="#pricing">Pricing</a>
      </nav>
      <a rubyButton variant="primary" size="sm" href="#pricing">Get started</a>
    </ruby-top-bar>

    <main class="page" id="top">
      <sc-hero-demo />
      <ruby-logo-strip eyebrow="Trusted by teams at" layout="aside" [logos]="logos" />

      <ruby-project-grid id="work" align="start" eyebrow="Work" heading="Selected projects" [projects]="projects" look="covers" />

      <ruby-quotes eyebrow="Kind words" heading="Teams ship with it" [quotes]="quotes" />

      <ruby-pricing id="pricing" eyebrow="Pricing" heading="Pick a plan" lede="Change or cancel any time." [tiers]="tiers" [(period)]="period" yearlyNote="−20%" />

      <ruby-faq layout="aside" heading="Questions" lede="Short answers to what people ask first." [items]="faq" />

      <ruby-cta-band heading="Start building today" lede="Free while you try it. No card needed.">
        <a rubyButton variant="primary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
      </ruby-cta-band>

      <ruby-site-footer [columns]="footer" note="© 2026 Ruby Labs">
        <span rubyFooterBrand class="brand"><i></i>Ruby</span>
      </ruby-site-footer>
    </main>
  `,
  styles: `
    :host { display: block; max-width: 1120px; margin-inline: auto; }
    .bar { margin-bottom: 8px; }
    .brand { display: inline-flex; align-items: center; gap: 8px; font-weight: 650; font-size: 15px; color: var(--fg); text-decoration: none; }
    .brand i { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(var(--pri-top), var(--pri-bot)); }
    .grow { flex: 1; }
    .links { display: flex; gap: 2px; margin-right: 6px; }
    .page { display: flex; flex-direction: column; gap: clamp(72px, 10vw, 120px); padding-bottom: 32px; }
    .page > ruby-logo-strip { margin-top: calc(clamp(72px, 10vw, 120px) * -0.5); }
    [id] { scroll-margin-top: 80px; }
    @media (max-width: 640px) {
      .links { display: none; }
    }
  `,
})
export class BlkLandingPage {
  protected readonly logos = LOGOS;
  protected readonly projects = PROJECTS;
  protected readonly quotes = QUOTES;
  protected readonly tiers = TIERS;
  protected readonly faq = FAQ;
  protected readonly footer = FOOTER;
  protected readonly period = signal<RubyPricingPeriod>('month');
  protected readonly arrow = rubyArrowRight;
}
