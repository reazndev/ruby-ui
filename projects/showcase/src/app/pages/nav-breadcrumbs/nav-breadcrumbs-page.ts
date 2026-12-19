import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { rubyHouse } from '@reazndev/ruby-ui/icons';
import { RubyBreadcrumbs, type RubyCrumb } from '@reazndev/ruby-ui/navigation';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';

const HOME: RubyCrumb = { label: 'Home', icon: rubyHouse };
const crumbs = (...labels: string[]): RubyCrumb[] => labels.map((label) => ({ label }));
/** Each level of the trail with the places on it; the first is where the trail starts. */
const LEVELS: ReadonlyArray<readonly RubyCrumb[]> = [
  [HOME],
  crumbs('Projects'),
  crumbs('Ruby', 'Sapphire', 'Emerald'),
  crumbs('Components', 'Foundations', 'Tokens'),
  crumbs('Navigation', 'Pickers', 'Media', 'Overlays'),
  crumbs('Breadcrumbs', 'Tabs', 'Sidebar', 'Pagination'),
];

/**
 * A trail you can walk: a click goes up to that crumb, a sibling from a crumb's menu swaps the
 * trail at its level, and `depth` sets how deep it goes.
 */
class Trail {
  readonly depth;
  readonly crumbs;
  /** Walked from where it started, so the stage offers Reset. */
  readonly changed;
  private readonly picks;

  constructor(private readonly levels: ReadonlyArray<readonly RubyCrumb[]>) {
    this.depth = signal(levels.length);
    this.picks = signal<readonly RubyCrumb[]>(levels.map(([first]) => first));
    this.crumbs = computed(() =>
      this.picks()
        .slice(0, this.depth())
        .map((pick, i) => ({ ...pick, siblings: levels[i].filter((c) => c !== pick) })),
    );
    this.changed = computed(
      () => this.depth() < levels.length || this.picks().some((pick, i) => pick !== levels[i][0]),
    );
  }

  go(crumb: RubyCrumb): void {
    const level = this.levels.findIndex((places) => places.some((c) => c.label === crumb.label));
    const place = this.levels[level].find((c) => c.label === crumb.label)!;
    this.picks.update((picks) => picks.map((pick, i) => (i === level ? place : pick)));
    this.depth.set(level + 1);
  }

  reset(): void {
    this.depth.set(this.levels.length);
    this.picks.set(this.levels.map(([first]) => first));
  }
}

@Component({
  selector: 'sc-nav-breadcrumbs-page',
  imports: [SC_KIT, RubyBreadcrumbs, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Breadcrumbs"
      lede="The path here; the middle folds into a menu."
    >
      <sc-section
        title="Trail"
        [changed]="trail.changed()"
        (resetRequested)="trail.reset()"
      >
        <ruby-breadcrumbs
          [items]="trail.crumbs()"
          (navigate)="trail.go($event)"
        />
      </sc-section>
      <sc-section
        title="Short trail"
        [changed]="short.changed()"
        (resetRequested)="short.reset()"
      >
        <ng-container *rubyLazy>
          <ruby-breadcrumbs
            [items]="short.crumbs()"
            (navigate)="short.go($event)"
          />
        </ng-container>
      </sc-section>
      <sc-section
        title="Folded into a menu"
        [changed]="folded.changed()"
        (resetRequested)="folded.reset()"
      >
        <ng-container *rubyLazy>
          <ruby-breadcrumbs
            [items]="folded.crumbs()"
            [max]="3"
            (navigate)="folded.go($event)"
          />
        </ng-container>
      </sc-section>
      <sc-section
        title="Folded to two"
        [changed]="foldedToTwo.changed()"
        (resetRequested)="foldedToTwo.reset()"
      >
        <ng-container *rubyLazy>
          <ruby-breadcrumbs
            [items]="foldedToTwo.crumbs()"
            [max]="2"
            (navigate)="foldedToTwo.go($event)"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ max: max(), depth: playground.depth() }"
        [changed]="playground.changed()"
        (resetRequested)="playground.reset()"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Max
            <ruby-select
              [options]="maxOptions"
              [value]="max()"
              (valueChange)="max.set($event ?? 4)"
              aria-label="Max"
          /></label>
          <label class="ctrl"
            >Depth
            <ruby-select
              [options]="depthOptions"
              [value]="playground.depth()"
              (valueChange)="playground.depth.set($event ?? depthOptions.length)"
              aria-label="Depth"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-breadcrumbs
            [items]="playground.crumbs()"
            [max]="max()"
            (navigate)="playground.go($event)"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    /* Left, as in an app, so the trail stays put while it gets shorter instead of re-centring. */
    ruby-breadcrumbs {
      max-width: 100%;
      margin-inline-end: auto;
    }
    .ctrl {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--fg-2);
    }
  `,
})
export class NavBreadcrumbsPage {
  protected readonly trail = new Trail(LEVELS);
  protected readonly short = new Trail([[HOME], crumbs('Settings', 'Profile', 'Billing')]);
  protected readonly folded = new Trail(LEVELS);
  protected readonly foldedToTwo = new Trail(LEVELS);
  protected readonly playground = new Trail(LEVELS);
  protected readonly max = signal(4);
  protected readonly maxOptions = [2, 3, 4, 6].map((value) => ({ value, label: String(value) }));
  protected readonly depthOptions = LEVELS.slice(1).map((_, i) => ({
    value: i + 2,
    label: String(i + 2),
  }));
}
