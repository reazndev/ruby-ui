import { computed, Injectable, signal } from '@angular/core';
import { catalogPages, type Collection } from '@showcase/pages/catalog';

// Start with a mix of controls, then follow the catalog.
const FEATURED = ['button', 'tabs', 'switch', 'avatar', 'slider', 'card'];

function rank(path: string): number {
  const index = FEATURED.indexOf(path);
  return index < 0 ? FEATURED.length : index;
}

/** The sidebar and grid share one search. Back restores the collection and its results. */
@Injectable({ providedIn: 'root' })
export class BrowseState {
  readonly query = signal('');
  private readonly collection = signal<Collection>('Core');
  readonly active = computed(() => (this.query().trim() !== '' ? null : this.collection()));
  readonly matches = computed(() => catalogPages(this.query()));
  readonly pages = computed(() => {
    const collection = this.active();
    const pages = this.matches()
      .filter((item) =>
        collection !== null ? item.collection === collection : item.page.path !== '',
      )
      .map((item) => item.page);
    if (collection === 'Core') {
      pages.sort((a, b) => rank(a.path) - rank(b.path));
    }
    return pages;
  });

  choose(value: Collection | null): void {
    if (value === null) {
      return;
    }
    this.query.set('');
    this.collection.set(value);
  }
}
