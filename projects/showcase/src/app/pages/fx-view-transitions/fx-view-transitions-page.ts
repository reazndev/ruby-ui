import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  PRIMARY_OUTLET,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { RubyRouteTransition } from '@reazndev/ruby-ui/effects';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';
import { filter, map } from 'rxjs';

import { VT_PANELS } from './routes';

/** The first demo's tabs; a path inside the page, empty for the first. */
const TABS = [
  { label: 'Projects', path: '' },
  { label: 'Activity', path: 'activity' },
  { label: 'Settings', path: 'settings' },
];

@Component({
  selector: 'sc-fx-view-transitions-page',
  imports: [FX_IMPORTS, RouterLink, RouterOutlet, RubyRouteTransition],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      expand
      title="View transitions"
      lede="Route changes slide the way you travel; shared elements morph between pages."
    >
      <sc-section title="Tabs slide left and right, a card opens into its page, back reverses it">
        <div
          class="app"
          rubyShape
          rubyLayer="-1"
        >
          <header class="top">
            <b class="brand">Ruby Labs</b>
            <nav
              class="bar"
              aria-label="Demo app"
            >
              @for (tab of tabs; track tab.path) {
                <a
                  rubyButton
                  size="sm"
                  [variant]="tab === activeTab() ? 'secondary' : 'ghost'"
                  scroll="manual"
                  [routerLink]="[{ outlets: { primary: tab.path ? [tab.path] : [] } }]"
                  [attr.aria-current]="tab === activeTab() ? 'page' : null"
                  >{{ tab.label }}</a
                >
              }
            </nav>
          </header>
          <main
            #view1
            class="view"
            rubyRouteTransition
          >
            <router-outlet (activate)="view1.scrollTop = 0" />
          </main>
        </div>
      </sc-section>
      <sc-section title="Pages that read top to bottom slide up and down">
        <div
          class="app side"
          rubyShape
          rubyLayer="-1"
        >
          <aside class="rail">
            <b class="brand">Ruby Labs</b>
            <nav
              class="stack"
              aria-label="Vertical demo"
            >
              @for (page of panels; track page.path) {
                <a
                  rubyButton
                  size="sm"
                  [variant]="page.path === verticalPage() ? 'secondary' : 'ghost'"
                  scroll="manual"
                  [routerLink]="[{ outlets: { vertical: page.path || null } }]"
                  [attr.aria-current]="page.path === verticalPage() ? 'page' : null"
                  >{{ page.label }}</a
                >
              }
            </nav>
          </aside>
          <main
            #view2
            class="view"
            rubyRouteTransition="y"
          >
            <router-outlet
              name="vertical"
              (activate)="view2.scrollTop = 0"
            />
          </main>
        </div>
      </sc-section>
      <sc-section
        title="Morph: shared elements move to their new place, what stays put stays still"
      >
        <div
          class="app"
          rubyShape
          rubyLayer="-1"
        >
          <header class="top">
            <b class="brand">Ruby Labs</b>
            <nav
              class="bar"
              aria-label="Layout demo"
            >
              <a
                rubyButton
                size="sm"
                [variant]="grid() ? 'ghost' : 'secondary'"
                scroll="manual"
                [routerLink]="[{ outlets: { layout: null } }]"
                [attr.aria-current]="grid() ? null : 'page'"
                >List</a
              >
              <a
                rubyButton
                size="sm"
                [variant]="grid() ? 'secondary' : 'ghost'"
                scroll="manual"
                [routerLink]="[{ outlets: { layout: ['grid'] } }]"
                [attr.aria-current]="grid() ? 'page' : null"
                >Grid</a
              >
            </nav>
          </header>
          <main
            #view3
            class="view"
            rubyRouteTransition="morph"
          >
            <router-outlet
              name="layout"
              (activate)="view3.scrollTop = 0"
            />
          </main>
        </div>
      </sc-section>
      <sc-section title="Without a region, the page cross-fades in place">
        <div
          class="app side"
          rubyShape
          rubyLayer="-1"
        >
          <aside class="rail">
            <b class="brand">Ruby Labs</b>
            <nav
              class="stack"
              aria-label="Cross-fade demo"
            >
              @for (page of panels; track page.path) {
                <a
                  rubyButton
                  size="sm"
                  [variant]="page.path === fadePage() ? 'secondary' : 'ghost'"
                  scroll="manual"
                  [routerLink]="[{ outlets: { fade: page.path || null } }]"
                  [attr.aria-current]="page.path === fadePage() ? 'page' : null"
                  >{{ page.label }}</a
                >
              }
            </nav>
          </aside>
          <main
            #view4
            class="view"
          >
            <router-outlet
              name="fade"
              (activate)="view4.scrollTop = 0"
            />
          </main>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    /* A whole app window per demo. Its content scrolls inside, so every page swap keeps the window still. */
    .app {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 640px;
      border-radius: var(--r-card);
      overflow: hidden;
    }
    .side {
      flex-direction: row;
    }
    .top {
      display: flex;
      flex: none;
      align-items: center;
      gap: 24px;
      padding: 12px 16px;
    }
    .rail {
      display: flex;
      flex: none;
      flex-direction: column;
      gap: 16px;
      width: 188px;
      padding: 16px 12px;
    }
    .brand {
      font-size: 14px;
      font-weight: 600;
    }
    .rail .brand {
      padding: 6px 12px;
    }
    .bar {
      display: flex;
      gap: 4px;
    }
    .stack {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 2px;
    }
    .stack a {
      justify-content: flex-start;
    }
    .view {
      container-type: inline-size;
      flex: 1;
      min-width: 0;
      min-height: 0;
      padding: 20px 32px 32px;
      overflow-y: auto;
    }
    .side .view {
      padding-top: 28px;
    }
    @container (max-width: 760px) {
      .side {
        flex-direction: column;
      }
      .rail {
        width: auto;
      }
      .rail,
      .top {
        flex-flow: row wrap;
        align-items: center;
        gap: var(--space-3);
        padding: var(--space-4);
      }
      .rail .brand {
        padding: 0;
      }
      .stack,
      .bar {
        flex-flow: row wrap;
      }
      .view,
      .side .view {
        padding: var(--space-5) var(--space-4);
      }
    }
  `,
})
export class FxViewTransitionsPage {
  protected readonly tabs = TABS;
  protected readonly panels = VT_PANELS;

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );
  protected readonly verticalPage = this.outletPath('vertical');
  protected readonly fadePage = this.outletPath('fade');
  private readonly layoutPage = this.outletPath('layout');
  /** Whether the morph demo's `layout` outlet shows the grid. */
  protected readonly grid = computed(() => this.layoutPage() === 'grid');
  private readonly primaryPage = this.outletPath(PRIMARY_OUTLET);
  /** A project page belongs to the Projects tab. */
  protected readonly activeTab = computed(
    () => TABS.find((t) => t.path !== '' && this.primaryPage() === t.path) ?? TABS[0],
  );

  /** The path an outlet of this page shows, such as `members` for `(vertical:members)`. */
  private outletPath(outlet: string) {
    return computed(() => {
      this.url();
      return this.route.snapshot.children.find((c) => c.outlet === outlet)?.url.join('/') ?? '';
    });
  }
}
