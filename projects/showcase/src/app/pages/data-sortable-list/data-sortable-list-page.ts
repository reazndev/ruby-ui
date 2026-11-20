import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuSortableItem, RuSortableList } from '@ruby/ui';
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
];

@Component({
  selector: 'sc-data-sortable-list-page',
  imports: [SC_KIT, RuSortableList, RuSortableItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Sortable list" lede="Drag the grip, or focus it and use the arrows.">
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
    </sc-page>
  `,
  styles: `
    .demo { width: 100%; max-width: 360px; }
    .row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
    .due { color: var(--fg-3); font-size: 12px; font-variant-numeric: tabular-nums; }
  `,
})
export class DataSortableListPage {
  protected readonly a = signal([...TASKS]);
  protected readonly b = signal([...TASKS]);
  protected readonly title = (t: Task) => t.title;
}
