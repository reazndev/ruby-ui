import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuButton, RuSegmented, RuSortableItem, RuSortableList, RuSortableLook, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

interface Task {
  title: string;
  due: string;
}

const TASKS: Task[] = [
  { title: 'Port the table', due: 'Today' },
  { title: 'Shape engine v2', due: 'Fri' },
  { title: 'Code block tabs', due: 'Mon' },
  { title: 'Review motion rules', due: 'Tue' },
  { title: 'Write the sortable list docs, with every keyboard shortcut spelled out', due: 'Wed' },
];

@Component({
  selector: 'sc-data-sortable-list-page',
  imports: [SC_KIT, RuButton, RuSortableList, RuSortableItem, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Sortable list" lede="Drag the grip, or focus it and use the arrows, Home and End.">
      <sc-versions>
        <sc-version name="Raised cards" label='look="cards", default'>
          <ru-sortable-list class="demo" [(items)]="a" [label]="title">
            <ng-template ruSortableItem let-t><span class="row">{{ t.title }}<span class="due">{{ t.due }}</span></span></ng-template>
          </ru-sortable-list>
        </sc-version>
        <sc-version name="Tray rows" label='look="rows"'>
          <ru-sortable-list class="demo" look="rows" [(items)]="b" [label]="title">
            <ng-template ruSortableItem let-t><span class="row">{{ t.title }}<span class="due">{{ t.due }}</span></span></ng-template>
          </ru-sortable-list>
        </sc-version>
      </sc-versions>

      <sc-section title="Try it">
        <div class="controls">
          <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'cards')" aria-label="Look">
            <button ruToggle="cards">Cards</button>
            <button ruToggle="rows">Rows</button>
          </ru-segmented>
          <ru-segmented [value]="count()" (valueChange)="setCount($event ?? 4)" aria-label="Items">
            <button [ruToggle]="0">None</button>
            <button [ruToggle]="1">One</button>
            <button [ruToggle]="5">Five</button>
          </ru-segmented>
          <button ruButton size="sm" (click)="reverse()">Reverse</button>
        </div>
        <ru-sortable-list class="demo" [look]="look()" [(items)]="c" [label]="title">
          <ng-template ruSortableItem let-t><span class="row">{{ t.title }}<span class="due">{{ t.due }}</span></span></ng-template>
        </ru-sortable-list>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; max-width: 360px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; width: 100%; }
    .row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
    .due { flex: none; color: var(--fg-3); font-size: 12px; font-variant-numeric: tabular-nums; }
  `,
})
export class DataSortableListPage {
  protected readonly a = signal(TASKS.slice(0, 4));
  protected readonly b = signal(TASKS.slice(0, 4));
  protected readonly c = signal([...TASKS]);
  protected readonly look = signal<RuSortableLook>('cards');
  protected readonly count = signal(5);
  protected readonly title = (t: Task) => t.title;

  protected reverse(): void {
    this.c.update((items) => [...items].reverse());
  }

  protected setCount(count: number): void {
    this.count.set(count);
    this.c.set(TASKS.slice(0, count));
  }
}
