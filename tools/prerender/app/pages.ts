import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { type Routes } from '@angular/router';
import { RubyMotion, RubyTheme } from '@reazndev/ruby-ui';
import { RubyToolCall } from '@reazndev/ruby-ui/ai';
import { type RubyPriceTier, RubyPricing } from '@reazndev/ruby-ui/blocks';
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import { RubyCodeBlock, type RubyColumn, RubyTable } from '@reazndev/ruby-ui/data';
import { RubyCollapsibleImports } from '@reazndev/ruby-ui/display';
import { RubyTransitionName } from '@reazndev/ruby-ui/effects';
import { RubyAlert, RubyEmptyState } from '@reazndev/ruby-ui/feedback';
import { RubyFieldImports, RubyFormFieldImports } from '@reazndev/ruby-ui/fields';
import { rubyCheck, RubyIcon } from '@reazndev/ruby-ui/icons';
import { RubyCompareImports } from '@reazndev/ruby-ui/media';
import { RubyPagination } from '@reazndev/ruby-ui/navigation';
import { RubyTooltipTrigger } from '@reazndev/ruby-ui/overlays';
import { RubyTimeField } from '@reazndev/ruby-ui/pickers';
import { injectRubyLabels } from '@reazndev/ruby-ui/services';
import { RubyCursor, RubyMorphDialog } from '@reazndev/ruby-ui/showpiece';

/**
 * Wraps each page: `data-smoke` names the entry point the page covers, and the icon proves that
 * resting icon paths reach the prerendered HTML.
 */
@Component({
  selector: 'smoke-page',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-smoke]': 'name()' },
  template: `
    <h1>{{ name() }}</h1>
    <ng-content />
    <ruby-icon [icon]="check" />
  `,
})
class SmokePage {
  readonly name = input.required<string>();
  protected readonly check = rubyCheck;
}

@Component({
  imports: [SmokePage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="root"
    >Speed {{ motion.speed() }}, {{ theme.mode() }} theme</smoke-page
  >`,
})
class RootPage {
  protected readonly motion = inject(RubyMotion);
  protected readonly theme = inject(RubyTheme);
}

@Component({
  imports: [SmokePage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="icons" />`,
})
class IconsPage {}

@Component({
  imports: [SmokePage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="services">{{ labels.nextPage }}</smoke-page>`,
})
class ServicesPage {
  protected readonly labels = injectRubyLabels();
}

@Component({
  imports: [SmokePage, RubyTooltipTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="overlays"
    ><button
      type="button"
      rubyTooltip="Save the draft"
      >Save</button
    ></smoke-page
  >`,
})
class OverlaysPage {}

@Component({
  imports: [SmokePage, RubyTimeField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="pickers"><ruby-time-field aria-label="Start time" /></smoke-page>`,
})
class PickersPage {}

@Component({
  imports: [SmokePage, RubyPricing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="blocks"><ruby-pricing [tiers]="tiers" /></smoke-page>`,
})
class BlocksPage {
  protected readonly tiers: readonly RubyPriceTier[] = [
    { name: 'Starter', monthly: 9, yearly: 7, features: ['One project'], cta: 'Start free' },
    {
      name: 'Team',
      monthly: 29,
      yearly: 24,
      features: ['Ten projects'],
      cta: 'Start trial',
      badge: 'Popular',
    },
  ];
}

@Component({
  imports: [SmokePage, RubyAlert],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="feedback"
    ><ruby-alert heading="Saved">Your changes are saved.</ruby-alert></smoke-page
  >`,
})
class FeedbackPage {}

/** These cancel frames and read layout when the server tears the page down. */
@Component({
  imports: [SmokePage, RubyCompareImports, RubyMorphDialog, RubyCursor],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="media"
    ><ruby-compare><div rubyBefore>Before</div><div rubyAfter>After</div></ruby-compare
    ><section rubyCursor>Point here</section
    ><ruby-morph-dialog
      src="/cover.jpg"
      title="Summit"
      ><p>Photos</p></ruby-morph-dialog
    ></smoke-page
  >`,
})
class MediaPage {}

@Component({
  imports: [SmokePage, RubyToolCall],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="ai"
    ><ruby-tool-call status="done">Read notes</ruby-tool-call></smoke-page
  >`,
})
class AiPage {}

/** The loading table keeps its projected empty state off the page, and hides its sample rows. */
@Component({
  imports: [SmokePage, RubyTable, RubyEmptyState, RubyCodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="data"
    ><ruby-table
      [data]="[]"
      [columns]="columns"
      [loading]="true"
      ><ruby-empty-state
        [icon]="icon"
        text="Nobody yet" /></ruby-table
    ><ruby-code-block
      lang="ts"
      code="const ready = true;"
  /></smoke-page>`,
})
class DataPage {
  protected readonly icon = rubyCheck;
  protected readonly columns: ReadonlyArray<RubyColumn<{ name: string }>> = [
    { key: 'name', label: 'Name' },
  ];
}

@Component({
  imports: [SmokePage, RubyTransitionName],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="effects"
    ><a
      rubyTransitionName="card"
      href="/"
      >Card</a
    ></smoke-page
  >`,
})
class EffectsPage {}

/** Collapsible content and the form field's message area both grow through `rubyAnimateHeight`. */
@Component({
  imports: [SmokePage, RubyCollapsibleImports, RubyFormFieldImports, RubyFieldImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <smoke-page name="animate-height">
      <div
        rubyCollapsible
        [defaultOpen]="true"
      >
        <button
          type="button"
          rubyCollapsibleTrigger
          >Advanced</button
        >
        <ruby-collapsible-content>Retries and timeouts.</ruby-collapsible-content>
      </div>
      <ruby-form-field>
        <label rubyLabel>Email</label>
        <ruby-field
          ><input
            rubyInput
            type="email"
        /></ruby-field>
        <p rubyError>Enter your email.</p>
      </ruby-form-field>
    </smoke-page>
  `,
})
class AnimateHeightPage {}

@Component({
  imports: [SmokePage, RubyPagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<smoke-page name="navigation"><ruby-pagination [pageCount]="3" /></smoke-page>`,
})
class NavigationPage {}

@Component({
  imports: [SmokePage, RubyLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <smoke-page name="charts">
      <ruby-line-chart
        aria-label="Visits"
        [labels]="labels"
        [series]="series"
      />
    </smoke-page>
  `,
})
class ChartsPage {
  protected readonly labels = ['Mon', 'Tue', 'Wed'];
  protected readonly series = [{ name: 'Visits', values: [3, 5, 4] }];
}

/** One prerendered route per entry point the central config touches. */
export const routes: Routes = [
  { path: '', component: RootPage },
  { path: 'icons', component: IconsPage },
  { path: 'services', component: ServicesPage },
  { path: 'overlays', component: OverlaysPage },
  { path: 'pickers', component: PickersPage },
  { path: 'blocks', component: BlocksPage },
  { path: 'feedback', component: FeedbackPage },
  { path: 'data', component: DataPage },
  { path: 'media', component: MediaPage },
  { path: 'ai', component: AiPage },
  { path: 'effects', component: EffectsPage },
  { path: 'animate-height', component: AnimateHeightPage },
  { path: 'navigation', component: NavigationPage },
  { path: 'charts', component: ChartsPage },
];
