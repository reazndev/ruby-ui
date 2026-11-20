import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuBlock,
  RuButton,
  RuCtaBand,
  RuFaq,
  RuLogoStrip,
  RuPricing,
  RuPricingPeriod,
  RuProjectGrid,
  RuQuotes,
  RuSiteFooter,
  RuTopBar,
  ruArrowRight,
} from '@ruby/ui';
import { FAQ, FOOTER, LOGOS, PROJECTS, QUOTES, TIERS } from '../blk-shared/blk-data';
import { ScBentoDemo, ScHeroDemo } from '../blk-shared/blk-demos';

/** A whole landing page built from the blocks, for the portfolio and product sites. */
@Component({
  selector: 'sc-blk-landing-page',
  imports: [
    RuTopBar,
    RuButton,
    RuBlock,
    RuLogoStrip,
    RuProjectGrid,
    RuQuotes,
    RuPricing,
    RuFaq,
    RuCtaBand,
    RuSiteFooter,
    ScHeroDemo,
    ScBentoDemo,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-top-bar variant="float" class="bar">
      <a class="brand" href="#top"><i></i>Ruby</a>
      <span class="grow"></span>
      <nav class="links" aria-label="Sections">
        <a ruButton variant="ghost" size="sm" href="#features">Features</a>
        <a ruButton variant="ghost" size="sm" href="#work">Work</a>
        <a ruButton variant="ghost" size="sm" href="#pricing">Pricing</a>
      </nav>
      <a ruButton variant="primary" size="sm" href="#pricing">Get started</a>
    </ru-top-bar>

    <main class="page" id="top">
      <sc-hero-demo look="device" />
      <ru-logo-strip [logos]="logos" />

      <ru-block id="features" eyebrow="Features" heading="Small parts you feel everywhere">
        <sc-bento-demo look="well" />
      </ru-block>

      <ru-block id="work" layout="start" eyebrow="Work" heading="Selected projects">
        <ru-project-grid [projects]="projects" look="covers" />
      </ru-block>

      <ru-block eyebrow="Kind words" heading="Teams ship with it">
        <ru-quotes [quotes]="quotes" look="rail" />
      </ru-block>

      <ru-block id="pricing" eyebrow="Pricing" heading="Pick a plan" lede="Change or cancel any time.">
        <ru-pricing [tiers]="tiers" [(period)]="period" yearlyNote="−20%" />
      </ru-block>

      <ru-block layout="aside" heading="Questions" lede="Short answers to what people ask first.">
        <ru-faq [items]="faq" />
      </ru-block>

      <ru-cta-band heading="Start building today" text="Free while you try it. No card needed.">
        <a ruButton variant="primary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
      </ru-cta-band>

      <ru-site-footer [columns]="footer" note="© 2026 Ruby Labs" look="wordmark" wordmark="RUBY">
        <span ruFooterBrand class="brand"><i></i>Ruby</span>
      </ru-site-footer>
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
    .page > ru-logo-strip { margin-top: calc(clamp(72px, 10vw, 120px) * -0.5); }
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
  protected readonly period = signal<RuPricingPeriod>('month');
  protected readonly arrow = ruArrowRight;
}
