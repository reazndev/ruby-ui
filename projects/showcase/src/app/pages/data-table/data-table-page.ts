import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuButton,
  RuCell,
  RuColumn,
  RuRowDetail,
  RuTableToolbar,
  RuSegmented,
  RuSort,
  RuStatusDot,
  RuSwitch,
  RuTable,
  RuTableLook,
  RuTableNarrow,
  RuToggle,
  ruRotateCw,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { USAGE, Usage } from '../data-shared/demo-data';
import { demoLoad } from '../data-shared/demo-load';

const STATUS = { active: 'success', idle: 'neutral', paused: 'warning' } as const;

@Component({
  selector: 'sc-data-table-page',
  imports: [SC_KIT, RuTable, RuCell, RuRowDetail, RuTableToolbar, RuStatusDot, RuButton, RuSegmented, RuToggle, RuSwitch, DecimalPipe, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Table" lede="Sort, select, scroll.">
      <sc-versions class="wide">
        <sc-version name="Lines on ground" label='look="lines", default'>
          <ng-container *ngTemplateOutlet="demo; context: { look: 'lines', density: 'regular', narrow: 'scroll', sel: pickedA, sort: sortA }" />
        </sc-version>
        <sc-version name="Raised panel" label='look="panel"'>
          <ng-container *ngTemplateOutlet="demo; context: { look: 'panel', density: 'regular', narrow: 'stack', sel: pickedB, sort: sortB }" />
        </sc-version>
        <sc-version name="Dense pills" label='look="pills"'>
          <ng-container *ngTemplateOutlet="demo; context: { look: 'pills', density: 'compact', narrow: 'scroll', sel: pickedC, sort: sortC }" />
        </sc-version>
      </sc-versions>

      <sc-section title="Try it">
        <div class="controls">
          <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'lines')" aria-label="Look">
            <button ruToggle="lines">Lines</button>
            <button ruToggle="panel">Panel</button>
            <button ruToggle="pills">Pills</button>
          </ru-segmented>
          <ru-segmented [value]="density()" (valueChange)="density.set($event ?? 'regular')" aria-label="Density">
            <button ruToggle="regular">Regular</button>
            <button ruToggle="compact">Compact</button>
          </ru-segmented>
          <ru-segmented [value]="narrow()" (valueChange)="narrow.set($event ?? 'scroll')" aria-label="Below 520px">
            <button ruToggle="scroll">Scroll</button>
            <button ruToggle="stack">Stack</button>
          </ru-segmented>
          <ru-segmented [value]="load.rows()" (valueChange)="load.rows.set($event ?? 'data')" aria-label="Rows">
            <button ruToggle="data">Rows</button>
            <button ruToggle="empty">Empty</button>
          </ru-segmented>
          <ru-switch [checked]="selectable()" (checkedChange)="selectable.set($event)">Selectable</ru-switch>
          <button ruButton [icon]="reloadIcon" [disabled]="load.loading()" (click)="load.reload()">Reload</button>
        </div>
        <ru-table
          class="demo"
          [look]="look()"
          [density]="density()"
          [narrow]="narrow()"
          [selectable]="selectable()"
          [data]="load.items()"
          [columns]="columns"
          [loading]="load.loading()"
          [(selection)]="pickedD"
          [(sort)]="sortD"
        >
          <ng-template ruCell="status" let-row><ng-container *ngTemplateOutlet="status; context: { $implicit: row }" /></ng-template>
          <ng-template ruCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
        </ru-table>
      </sc-section>

      <sc-section title="Toolbar, columns, resize, pins and details">
        <ru-table
          class="demo"
          [data]="many"
          [columns]="wideColumns"
          selectable
          [(selection)]="pickedE"
          filterable
          columnMenu
          resizable
          [(hiddenColumns)]="hiddenCols"
          [(widths)]="widths"
          [(expanded)]="expandedRows"
          [(filter)]="query"
          style="--table-max-h: 360px"
        >
          <button ruTableToolbar ruButton size="sm" [disabled]="!pickedE().length">Export</button>
          <ng-template ruCell="status" let-row><ng-container *ngTemplateOutlet="status; context: { $implicit: row }" /></ng-template>
          <ng-template ruCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
          <ng-template ruRowDetail let-row>
            <div class="detail">
              <span><b>{{ row.provider }}</b> ran {{ row.sessions }} sessions on {{ row.model }}.</span>
              <span>Average {{ row.tokens / row.sessions | number: '1.0-0' }} tokens and {{ row.cost / row.sessions | number: '1.2-2' }} per session.</span>
            </div>
          </ng-template>
        </ru-table>
        <p class="note">Provider is pinned to the start and Cost to the end; scroll sideways to see them stay. Drag a header edge (or focus it and use ← →) to resize; double-click resets.</p>
      </sc-section>

      <sc-section title="Sticky header">
        <ru-table class="demo tall" look="panel" [data]="many" [columns]="columns" selectable>
          <ng-template ruCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
        </ru-table>
      </sc-section>
    </sc-page>

    <ng-template #demo let-look="look" let-density="density" let-narrow="narrow" let-sel="sel" let-sort="sort">
      <ru-table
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
          <ng-template ruCell="status" let-row><ng-container *ngTemplateOutlet="status; context: { $implicit: row }" /></ng-template>
        }
        <ng-template ruCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
      </ru-table>
    </ng-template>
    <ng-template #status let-row>
      <span class="status"><ru-status-dot [status]="tone(row)" />{{ row.status }}</span>
    </ng-template>
  `,
  styles: `
    sc-versions.wide { grid-template-columns: 1fr; }
    .demo { width: 100%; }
    .tall { --table-max-h: 300px; }
    .status { display: inline-flex; align-items: center; gap: 8px; color: var(--fg-2); }
    .detail { display: grid; gap: 4px; font-size: 13px; line-height: 1.5; }
    .detail b { color: var(--fg); font-weight: 600; }
    .note { margin: 8px 0 0; color: var(--fg-3); font-size: 12.5px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; width: 100%; }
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
  protected readonly wideColumns: RuColumn<Usage>[] = [
    { key: 'provider', label: 'Provider', sortable: true, pin: 'start', hideable: false, width: 140 },
    { key: 'model', label: 'Model', width: 160 },
    { key: 'status', label: 'Status', sortable: true, width: 140 },
    { key: 'sessions', label: 'Sessions', numeric: true, sortable: true, width: 130 },
    { key: 'tokens', label: 'Tokens', numeric: true, sortable: true, width: 160 },
    { key: 'region', label: 'Region', value: (r) => ['eu-west', 'us-east', 'ap-south'][r.id % 3], width: 150 },
    { key: 'cost', label: 'Cost', numeric: true, sortable: true, value: (r) => r.cost, pin: 'end', width: 110 },
  ];
  protected readonly hiddenCols = signal<readonly string[]>([]);
  protected readonly widths = signal<Readonly<Record<string, number>>>({});
  protected readonly expandedRows = signal<readonly Usage[]>([]);
  protected readonly query = signal('');
  protected readonly pickedE = signal<readonly Usage[]>([]);
  protected readonly reloadIcon = ruRotateCw;

  protected readonly pickedA = signal<readonly Usage[]>([USAGE[1]]);
  protected readonly pickedB = signal<readonly Usage[]>([]);
  protected readonly pickedC = signal<readonly Usage[]>([USAGE[2], USAGE[3]]);
  protected readonly pickedD = signal<readonly Usage[]>([]);
  protected readonly sortA = signal<RuSort | null>({ key: 'tokens', dir: 'desc' });
  protected readonly sortB = signal<RuSort | null>(null);
  protected readonly sortC = signal<RuSort | null>(null);
  protected readonly sortD = signal<RuSort | null>(null);

  protected readonly look = signal<RuTableLook>('lines');
  protected readonly density = signal<'regular' | 'compact'>('regular');
  protected readonly narrow = signal<RuTableNarrow>('scroll');
  protected readonly selectable = signal(true);
  protected readonly load = demoLoad(USAGE);

  protected tone(row: Usage) {
    return STATUS[row.status];
  }
}

