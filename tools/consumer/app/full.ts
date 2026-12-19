import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet, withInMemoryScrolling } from '@angular/router';
import { provideRuby, withRubyPalette } from '@reazndev/ruby-ui';
import { type RubyPriceTier, RubyPricing } from '@reazndev/ruby-ui/blocks';
import { RubyViewTransitionImports, withRubyViewTransitions } from '@reazndev/ruby-ui/effects';
import { RubyToaster, withRubyToaster } from '@reazndev/ruby-ui/feedback';
import { RubyIcon } from '@reazndev/ruby-ui/icons';
import { rubyCheck } from '@reazndev/ruby-ui/icons/c';
import { RubyLineChart } from '@reazndev/ruby-ui/line-chart';
import {
  RubyPagination,
  RubySidebarImports,
  withRubyInstantNav,
  withRubyKeepAlive,
} from '@reazndev/ruby-ui/navigation';
import {
  RubyHoverCardTrigger,
  RubyPopoverTrigger,
  RubyTooltipTrigger,
} from '@reazndev/ruby-ui/overlays';
import { RubyDatePicker, RubyTimeField } from '@reazndev/ruby-ui/pickers';
import { injectRubyLabels, withRubyPanelScrolling } from '@reazndev/ruby-ui/services';

/** An app that uses every feature and a component from each entry point the central config touches. */
@Component({
  selector: 'consumer-app',
  imports: [
    RouterOutlet,
    RubyViewTransitionImports,
    RubyIcon,
    RubyTooltipTrigger,
    RubyHoverCardTrigger,
    RubyPopoverTrigger,
    RubyDatePicker,
    RubyTimeField,
    RubyPricing,
    RubyLineChart,
    RubyPagination,
    RubySidebarImports,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main rubyRouteTransition><router-outlet /></main>
    <button
      type="button"
      rubyTooltip="Save the draft"
      (click)="toaster.show('Saved')"
    >
      <ruby-icon [icon]="check" />{{ labels.nextPage }}
    </button>
    <a
      href="/"
      [rubyHoverCardTrigger]="float"
      >Profile</a
    >
    <button
      type="button"
      [rubyPopoverTrigger]="float"
      >Open</button
    >
    <ng-template #float><span>Float</span></ng-template>
    <ruby-date-picker aria-label="Due date" />
    <ruby-time-field aria-label="Start time" />
    <ruby-pricing [tiers]="tiers" />
    <ruby-line-chart
      aria-label="Visits"
      [labels]="days"
      [series]="visits"
    />
    <ruby-pagination [pageCount]="3" />
    <!-- The item's tooltip is a host directive from the overlays entry point. -->
    <ruby-sidebar label="Workspace">
      <ruby-sidebar-section
        ><a
          rubySidebarItem
          href="/"
          label="Inbox"
        ></a
      ></ruby-sidebar-section>
    </ruby-sidebar>
  `,
})
class App {
  protected readonly toaster = inject(RubyToaster);
  protected readonly labels = injectRubyLabels();
  protected readonly check = rubyCheck;
  protected readonly tiers: readonly RubyPriceTier[] = [
    { name: 'Starter', monthly: 9, yearly: 7, features: ['One project'], cta: 'Start free' },
  ];
  protected readonly days = ['Mon', 'Tue', 'Wed'];
  protected readonly visits = [{ name: 'Visits', values: [3, 5, 4] }];
}

bootstrapApplication(App, {
  providers: [
    provideRouter(
      [],
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      withRubyViewTransitions(),
    ),
    provideRuby(
      { motion: { speed: 'swift' }, transitions: { defaultAxis: 'x', shift: 24 } },
      withRubyPalette({ accent: '#2563eb' }),
      withRubyInstantNav({ hoverDelay: 50, cacheMaxAge: 30_000 }),
      withRubyKeepAlive({ max: 5 }),
      withRubyToaster({ placement: 'bottom-end' }),
      withRubyPanelScrolling(),
    ),
  ],
}).catch(console.error);
