import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyCell,
  type RubyColumn,
  type RubySort,
  RubyTable,
  type RubyTableLook,
  type RubyTableNarrow,
  type RubyTableSelectionMode,
} from '@reazndev/ruby-ui/data';
import { RubyStatusDot } from '@reazndev/ruby-ui/feedback';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { USAGE, type Usage } from '@showcase/pages/data-shared/demo-data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const STATUS = { active: 'success', idle: 'neutral', paused: 'warning' } as const;

@Component({
  selector: 'sc-data-table-page',
  imports: [
    SC_KIT,
    RubyTable,
    RubyCell,
    RubyStatusDot,
    RubySelect,
    RubySwitch,
    DecimalPipe,
    NgTemplateOutlet,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Table"
      lede="Sort, select, scroll."
    >
      <sc-versions>
        <sc-version
          name="Lines on ground"
          label='look="lines", default'
        >
          <ng-container
            *ngTemplateOutlet="
              lookTable;
              context: {
                look: 'lines',
                density: 'regular',
                narrow: 'scroll',
                sel: pickedA,
                sort: sortA,
              }
            "
          />
        </sc-version>
      </sc-versions>

      <sc-section title="Panel">
        <ng-container *rubyLazy>
          <ng-container
            *ngTemplateOutlet="
              lookTable;
              context: {
                look: 'panel',
                density: 'regular',
                narrow: 'stack',
                sel: pickedB,
                sort: sortB,
              }
            "
          />
        </ng-container>
      </sc-section>

      <sc-section title="Dense pills">
        <ng-container *rubyLazy>
          <ng-container
            *ngTemplateOutlet="
              lookTable;
              context: {
                look: 'pills',
                density: 'compact',
                narrow: 'scroll',
                sel: pickedC,
                sort: sortC,
              }
            "
          />
        </ng-container>
      </sc-section>

      <sc-section title="Empty">
        <ng-container *rubyLazy>
          <ruby-table
            class="demo"
            [data]="[]"
            [columns]="columns"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-table
            class="demo"
            [data]="rows"
            [columns]="columns"
            loading
          />
        </ng-container>
      </sc-section>

      <sc-section title="Sticky header">
        <ng-container *rubyLazy>
          <ruby-table
            class="demo tall"
            look="panel"
            [data]="many"
            [columns]="columns"
            selectable
          >
            <ng-template
              rubyCell="cost"
              let-row
              >{{ row.cost | number: '1.2-2' }}</ng-template
            >
          </ruby-table>
        </ng-container>
      </sc-section>
      <sc-section
        title="Playground"
        [values]="{
          look: look(),
          density: density(),
          narrow: narrow(),
          selectable: selectable(),
          selectionMode: selectionMode(),
          rowClick: rowClick(),
          sortMode: sortMode(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="looks"
              [value]="look()"
              (valueChange)="look.set($event ?? 'lines')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >Density
            <ruby-select
              [options]="densities"
              [value]="density()"
              (valueChange)="density.set($event ?? 'regular')"
              aria-label="Density"
          /></label>
          <label class="ctrl"
            >Narrow
            <ruby-select
              [options]="narrows"
              [value]="narrow()"
              (valueChange)="narrow.set($event ?? 'scroll')"
              aria-label="Narrow"
          /></label>
          <label class="ctrl"
            >Sort mode
            <ruby-select
              [options]="sortModes"
              [value]="sortMode()"
              (valueChange)="sortMode.set($event ?? 'client')"
              aria-label="Sort mode"
          /></label>
          <ruby-switch [(checked)]="selectable">Selectable</ruby-switch>
          @if (selectable()) {
            <label class="ctrl"
              >Selection mode
              <ruby-select
                [options]="selectionModes"
                [value]="selectionPick()"
                (valueChange)="selectionPick.set($event ?? 'multiple')"
                aria-label="Selection mode"
            /></label>
            <ruby-switch [(checked)]="rowClickPick">Select on row click</ruby-switch>
          }
        </div>
        <ng-container *rubyLazy>
          <ruby-table
            class="demo"
            [look]="look()"
            [density]="density()"
            [narrow]="narrow()"
            [selectable]="selectable()"
            [selectionMode]="selectionMode()"
            [selectOnRowClick]="rowClick()"
            [sortMode]="sortMode()"
            [data]="rows"
            [columns]="columns"
          />
        </ng-container>
      </sc-section>
    </sc-page>

    <ng-template
      #lookTable
      let-look="look"
      let-density="density"
      let-narrow="narrow"
      let-sel="sel"
      let-sort="sort"
    >
      <ruby-table
        class="demo"
        [look]="look"
        [density]="density"
        [narrow]="narrow"
        [data]="rows"
        [columns]="columns"
        selectable
        [selection]="sel()"
        (selectionChange)="sel.set($event)"
        [sort]="sort()"
        (sortChange)="sort.set($event)"
      >
        @if (look !== 'pills') {
          <ng-template
            rubyCell="status"
            let-row
            ><ng-container *ngTemplateOutlet="status; context: { $implicit: row }"
          /></ng-template>
        }
        <ng-template
          rubyCell="cost"
          let-row
          >{{ row.cost | number: '1.2-2' }}</ng-template
        >
      </ruby-table>
    </ng-template>
    <ng-template
      #status
      let-row
    >
      <span class="status"><ruby-status-dot [status]="tone(row)" />{{ row.status }}</span>
    </ng-template>
  `,
  styles: `
    .demo {
      width: 100%;
    }
    .tall {
      --table-max-h: 300px;
    }
    .status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--fg-2);
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      width: 100%;
    }
  `,
})
export class DataTablePage {
  protected readonly rows = USAGE;
  protected readonly many = Array.from({ length: 5 }, (_, i) =>
    USAGE.map((u) => ({ ...u, id: u.id + i * 10 })),
  ).flat();
  protected readonly columns: Array<RubyColumn<Usage>> = [
    { key: 'provider', label: 'Provider', sortable: true },
    { key: 'model', label: 'Model' },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'sessions', label: 'Sessions', numeric: true, sortable: true },
    { key: 'tokens', label: 'Tokens', numeric: true, sortable: true },
    { key: 'cost', label: 'Cost', numeric: true, sortable: true, value: (r) => r.cost },
  ];

  protected readonly pickedA = signal<readonly Usage[]>([USAGE[1]]);
  protected readonly pickedB = signal<readonly Usage[]>([]);
  protected readonly pickedC = signal<readonly Usage[]>([USAGE[2], USAGE[3]]);
  protected readonly sortA = signal<RubySort | null>({ key: 'tokens', dir: 'desc' });
  protected readonly sortB = signal<RubySort | null>(null);
  protected readonly sortC = signal<RubySort | null>(null);

  protected readonly look = signal<RubyTableLook>('lines');
  protected readonly density = signal<'regular' | 'compact'>('regular');
  protected readonly narrow = signal<RubyTableNarrow>('scroll');
  protected readonly selectable = signal(false);
  protected readonly selectionPick = signal<RubyTableSelectionMode>('multiple');
  protected readonly rowClickPick = signal(true);
  // Without selection both settings do nothing, so the code keeps them at their defaults.
  protected readonly selectionMode = computed(() =>
    this.selectable() ? this.selectionPick() : 'multiple',
  );
  protected readonly rowClick = computed(() => !this.selectable() || this.rowClickPick());
  protected readonly selectionModes = pickOptions<RubyTableSelectionMode>(['multiple', 'single']);
  protected readonly sortMode = signal<'client' | 'server'>('client');
  protected readonly looks = (['lines', 'panel', 'pills'] as const).map((value) => ({
    value,
    label: value,
  }));
  protected readonly densities = (['regular', 'compact'] as const).map((value) => ({
    value,
    label: value,
  }));
  protected readonly narrows = (['scroll', 'stack'] as const).map((value) => ({
    value,
    label: value,
  }));

  protected readonly sortModes = (['client', 'server'] as const).map((value) => ({
    value,
    label: value,
  }));

  protected tone(row: Usage): (typeof STATUS)[Usage['status']] {
    return STATUS[row.status];
  }
}
