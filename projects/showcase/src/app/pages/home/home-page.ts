import { ChangeDetectionStrategy, Component, Injectable, computed, inject, signal } from '@angular/core';
import { RuButton, RuSegmented, RuToggle, provideRuOverlays } from '@reazndev/ruby-ui';
import { BrowseCard } from '../../browse/browse-card';
import { BrowseHero } from '../../browse/browse-hero';
import { PREVIEWS } from '../../browse/previews';
import { COLLECTIONS, Collection, catalogPages } from '../catalog';

// Keep the same results when Back returns from a demo.
@Injectable({ providedIn: 'root' })
class BrowseState {
  readonly collection = signal<Collection>('Core');
  readonly query = signal('');
}

@Component({
  selector: 'sc-home-page',
  imports: [BrowseHero, BrowseCard, RuButton, RuSegmented, RuToggle],
  // Preview menus follow their card as the page scrolls instead of locking it.
  providers: [provideRuOverlays({ scrollBehavior: 'reposition' })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-browse-hero [(query)]="query" />

    <section class="browse" aria-label="Components">
      <div class="groups">
        <ru-segmented [value]="query().trim() ? null : collection()" (valueChange)="choose($event)" aria-label="Collection">
          @for (name of collections; track name) {
            <button [ruToggle]="name">{{ name }}</button>
          }
        </ru-segmented>
      </div>

      <p class="count" aria-live="polite">{{ shown().length }} {{ shown().length === 1 ? 'page' : 'pages' }}</p>

      <div class="grid" [class.showpieces]="collection() === 'Showpieces' && !query().trim()">
        @for (card of shown(); track card.page.path) {
          <sc-browse-card [page]="card.page" [entry]="card.entry" />
        } @empty {
          <div class="empty">
            <p>Nothing matches “{{ query() }}”</p>
            <button ruButton size="sm" (click)="query.set('')">Clear filters</button>
          </div>
        }
      </div>
    </section>
  `,
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly collections = COLLECTIONS;
  private readonly state = inject(BrowseState);
  protected readonly collection = this.state.collection;
  protected readonly query = this.state.query;

  protected readonly shown = computed(() => {
    const query = this.query().trim();
    const collection = this.collection();
    return catalogPages(query)
      .filter((item) => query ? item.collection !== 'Start' : item.collection === collection)
      .map(({ page }) => ({ page, entry: PREVIEWS[page.path] }));
  });

  protected choose(value: Collection | null): void {
    if (!value) return;
    this.query.set('');
    this.collection.set(value);
  }
}
