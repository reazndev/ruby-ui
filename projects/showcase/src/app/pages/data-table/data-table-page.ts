import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCell, RuColumn, RuSort, RuStatusDot, RuTable } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { USAGE, Usage } from '../data-shared/demo-data';

const STATUS = { active: 'success', idle: 'neutral', paused: 'warning' } as const;

@Component({
  selector: 'sc-data-table-page',
  imports: [SC_KIT, RuTable, RuCell, RuStatusDot, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Table" lede="Sort, select, scroll.">
      <sc-versions class="wide">
        <sc-version name="Lines on ground" label='look="lines", default'>
          <ru-table class="demo" [data]="rows" [columns]="columns" selectable [(selection)]="pickedA" [(sort)]="sortA">
            <ng-template ruCell="status" let-row><span class="status"><ru-status-dot [status]="tone(row)" />{{ row.status }}</span></ng-template>
            <ng-template ruCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
          </ru-table>
        </sc-version>
        <sc-version name="Raised panel" label='look="panel"'>
          <ru-table class="demo" look="panel" [data]="rows" [columns]="columns" selectable [(selection)]="pickedB" narrow="stack">
            <ng-template ruCell="status" let-row><span class="status"><ru-status-dot [status]="tone(row)" />{{ row.status }}</span></ng-template>
            <ng-template ruCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
          </ru-table>
        </sc-version>
        <sc-version name="Dense pills" label='look="pills"'>
          <ru-table class="demo" look="pills" density="compact" [data]="rows" [columns]="columns" selectable [(selection)]="pickedC" [(sort)]="sortC">
            <ng-template ruCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
          </ru-table>
        </sc-version>
      </sc-versions>
      <sc-section title="Sticky header">
        <ru-table class="demo tall" look="panel" [data]="many" [columns]="columns" selectable />
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-versions.wide { grid-template-columns: 1fr; }
    .demo { width: 100%; }
    .tall { --table-max-h: 300px; }
    .status { display: inline-flex; align-items: center; gap: 8px; color: var(--fg-2); }
  `,
})
export class DataTablePage {
  protected readonly rows = USAGE;
  protected readonly many = Array.from({ length: 5 }, (_, i) => USAGE.map((u) => ({ ...u, id: u.id + i * 10 }))).flat();
  protected readonly columns: RuColumn<Usage>[] = [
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
  protected readonly sortA = signal<RuSort | null>({ key: 'tokens', dir: 'desc' });
  protected readonly sortC = signal<RuSort | null>(null);

  protected tone(row: Usage) {
    return STATUS[row.status];
  }
}
