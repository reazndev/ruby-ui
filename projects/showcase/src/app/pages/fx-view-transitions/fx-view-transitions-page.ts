import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { RU_SPEEDS, RuMotion, RuRouteTransition, RuSegmented, RuToggle } from '@reazndev/ruby-ui';
import { filter, map } from 'rxjs';
import { FX_IMPORTS } from '../fx-shared/fx';
import { BASE } from './screens';

const TABS = [
  { label: 'Projects', path: BASE },
  { label: 'Activity', path: `${BASE}/activity` },
  { label: 'Settings', path: `${BASE}/settings` },
];

@Component({
  selector: 'sc-fx-view-transitions-page',
  imports: [FX_IMPORTS, RouterLink, RouterOutlet, RuRouteTransition, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="View transitions" lede="Route changes slide the way you travel; shared elements morph between pages.">
      <sc-section title="Tabs slide left and right, a card opens into its page, back reverses it">
        <div class="frame" ruShape ruLayer="-1">
          <nav class="bar" aria-label="Demo app">
            @for (tab of tabs; track tab.path) {
              <a
                ruButton
                size="sm"
                [variant]="tab === activeTab() ? 'secondary' : 'ghost'"
                [routerLink]="tab.path"
                [attr.aria-current]="tab === activeTab() ? 'page' : null"
                >{{ tab.label }}</a
              >
            }
          </nav>
          <div class="view" ruRouteTransition><router-outlet /></div>
        </div>
      </sc-section>

      <sc-section title="Speed. Instant and reduced motion skip the transition">
        <ru-segmented [value]="motion.speed()" (valueChange)="$event != null && motion.setSpeed($event)" aria-label="Motion speed">
          @for (s of speeds; track s.name; let i = $index) {
            <button [ruToggle]="i">{{ s.name }}</button>
          }
        </ru-segmented>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .frame { display: flex; flex-direction: column; gap: 16px; width: 100%; padding: 16px; border-radius: var(--r-card); }
    .bar { display: flex; gap: 4px; }
    .view { min-height: 220px; }
  `,
})
export class FxViewTransitionsPage {
  protected readonly motion = inject(RuMotion);
  protected readonly speeds = RU_SPEEDS;
  protected readonly tabs = TABS;
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );
  /** A project page belongs to the Projects tab. */
  protected readonly activeTab = computed(() => TABS.find((t) => t.path !== BASE && this.url().startsWith(t.path)) ?? TABS[0]);
}
