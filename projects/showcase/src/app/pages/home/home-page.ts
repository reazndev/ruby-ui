import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuButton, RuSegmented, RuToggle } from '@ruby/ui';
import { BrowseCard } from '../../browse/browse-card';
import { BrowseHero } from '../../browse/browse-hero';
import { PREVIEWS } from '../../browse/previews';
import { PAGES, PAGE_GROUPS } from '../registry';
import { provideMenuConfig } from 'ng-primitives/menu';

const ALL = 'All';

/** Every page but the start pages, live previews first, each run in sidebar group order. */
const CARDS = PAGES.filter((p) => p.group !== 'Start')
  .map((page) => ({ page, entry: PREVIEWS[page.path] }))
  .sort((a, b) => Number(!a.entry) - Number(!b.entry) || PAGE_GROUPS.indexOf(a.page.group) - PAGE_GROUPS.indexOf(b.page.group));

/** The library's front page: the hero, a row of group filters, and a bento of every page. */
@Component({
  selector: 'sc-home-page',
  imports: [BrowseHero, BrowseCard, RuButton, RuSegmented, RuToggle],
  // Menus inside preview cards open in the card's stage; blocking page scroll would freeze the page.
  providers: [provideMenuConfig({ scrollBehavior: 'reposition' })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-browse-hero [(query)]="query" />

    <section class="browse" aria-label="Components">
      <div class="groups">
        <ru-segmented [value]="group()" (valueChange)="group.set($any($event) ?? all)" aria-label="Group">
          @for (g of groups; track g) {
            <button [ruToggle]="g">{{ g }}</button>
          }
        </ru-segmented>
      </div>

      <p class="count" aria-live="polite">{{ shown().length }} {{ shown().length === 1 ? 'page' : 'pages' }}</p>

      <div class="grid">
        @for (card of shown(); track card.page.path) {
          <sc-browse-card [page]="card.page" [entry]="card.entry" />
        } @empty {
          <div class="empty">
            <p>Nothing matches “{{ query() }}”</p>
            <button ruButton size="sm" (click)="reset()">Clear filters</button>
          </div>
        }
      </div>
    </section>
  `,
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly all = ALL;
  protected readonly groups = [ALL, ...PAGE_GROUPS.filter((g) => CARDS.some((c) => c.page.group === g))];
  protected readonly query = signal('');
  protected readonly group = signal<string>(ALL);

  protected readonly shown = computed(() => {
    const q = this.query().trim().toLowerCase();
    const group = this.group();
    return CARDS.filter(
      ({ page }) =>
        (group === ALL || page.group === group) && (!q || page.title.toLowerCase().includes(q) || page.group.toLowerCase().includes(q)),
    );
  });

  protected reset(): void {
    this.query.set('');
    this.group.set(ALL);
  }
}
