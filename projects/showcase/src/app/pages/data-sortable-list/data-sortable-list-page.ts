import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubySortableItem, RubySortableList, type RubySortableLook } from '@reazndev/ruby-ui/data';
import { SC_KIT } from '@showcase/kit/kit';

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
  imports: [SC_KIT, RubySortableList, RubySortableItem, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Sortable list"
      lede="Drag the grip, or focus it and use the arrows, Home and End."
    >
      <sc-versions>
        <sc-version
          name="Raised cards"
          label='look="cards", default'
        >
          <ruby-sortable-list
            class="demo"
            [(items)]="a"
            [label]="title"
          >
            <ng-template
              rubySortableItem
              let-t
              ><span class="row"
                >{{ t.title }}<span class="due">{{ t.due }}</span></span
              ></ng-template
            >
          </ruby-sortable-list>
        </sc-version>
        <sc-version
          name="Tray rows"
          label='look="rows"'
        >
          <ruby-sortable-list
            class="demo"
            look="rows"
            [(items)]="b"
            [label]="title"
          >
            <ng-template
              rubySortableItem
              let-t
              ><span class="row"
                >{{ t.title }}<span class="due">{{ t.due }}</span></span
              ></ng-template
            >
          </ruby-sortable-list>
        </sc-version>
      </sc-versions>

      <sc-section title="Empty">
        <ng-container *rubyLazy>
          <ruby-sortable-list
            class="demo"
            [(items)]="none"
            [label]="title"
          >
            <ng-template
              rubySortableItem
              let-t
              >{{ t.title }}</ng-template
            >
          </ruby-sortable-list>
        </ng-container>
      </sc-section>

      <sc-section title="One item">
        <ng-container *rubyLazy>
          <ruby-sortable-list
            class="demo"
            [(items)]="one"
            [label]="title"
          >
            <ng-template
              rubySortableItem
              let-t
              ><span class="row"
                >{{ t.title }}<span class="due">{{ t.due }}</span></span
              ></ng-template
            >
          </ruby-sortable-list>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ look: look() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-segmented
            [value]="look()"
            (valueChange)="look.set($event ?? 'cards')"
            aria-label="Look"
          >
            <button rubyToggle="cards">Cards</button>
            <button rubyToggle="rows">Rows</button>
          </ruby-segmented>
        </div>
        <ng-container *rubyLazy>
          <ruby-sortable-list
            class="demo"
            [look]="look()"
            [(items)]="c"
            [label]="title"
          >
            <ng-template
              rubySortableItem
              let-t
              ><span class="row"
                >{{ t.title }}<span class="due">{{ t.due }}</span></span
              ></ng-template
            >
          </ruby-sortable-list>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      width: 100%;
      max-width: 360px;
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      width: 100%;
    }
    .row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
    }
    .due {
      flex: none;
      color: var(--fg-3);
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class DataSortableListPage {
  protected readonly a = signal(TASKS.slice(0, 4));
  protected readonly b = signal(TASKS.slice(0, 4));
  protected readonly c = signal([...TASKS]);
  protected readonly look = signal<RubySortableLook>('cards');
  protected readonly none = signal<Task[]>([]);
  protected readonly one = signal(TASKS.slice(0, 1));
  protected readonly title = (t: Task): string => t.title;
}
