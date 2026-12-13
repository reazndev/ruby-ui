import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import {
  RubyCell,
  RubyColumn,
  RubySort,
  RubyTable,
  RubyTableLook,
  RubyTableNarrow,
} from '@reazndev/ruby-ui/data';
import { RubyStatusDot } from '@reazndev/ruby-ui/feedback';
import { rubyRotateCw } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';
import { USAGE, Usage } from '../data-shared/demo-data';
import { demoLoad } from '../data-shared/demo-load';

const STATUS = { active: 'success', idle: 'neutral', paused: 'warning' } as const;

@Component({
  selector: 'sc-data-table-page',
  imports: [SC_KIT, RubyTable, RubyCell, RubyStatusDot, RubyButton, RubySegmented, RubyToggle, RubySwitch, DecimalPipe, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Table" lede="Sort, select, scroll.">
      <sc-versions class="wide">
        <sc-version name="Lines on ground" label='look="lines", default'>
          <ng-container *ngTemplateOutlet="demo; context: { look: 'lines', density: 'regular', narrow: 'scroll', sel: pickedA, sort: sortA }" />
        </sc-version>
        <sc-version name="Panel" label='look="panel"'>
          <ng-container *ngTemplateOutlet="demo; context: { look: 'panel', density: 'regular', narrow: 'stack', sel: pickedB, sort: sortB }" />
        </sc-version>
        <sc-version name="Dense pills" label='look="pills"'>
          <ng-container *ngTemplateOutlet="demo; context: { look: 'pills', density: 'compact', narrow: 'scroll', sel: pickedC, sort: sortC }" />
        </sc-version>
      </sc-versions>

      <sc-section title="Try it">
        <div class="controls">
          <ruby-segmented [value]="look()" (valueChange)="look.set($event ?? 'lines')" aria-label="Look">
            <button rubyToggle="lines">Lines</button>
            <button rubyToggle="panel">Panel</button>
            <button rubyToggle="pills">Pills</button>
          </ruby-segmented>
          <ruby-segmented [value]="density()" (valueChange)="density.set($event ?? 'regular')" aria-label="Density">
            <button rubyToggle="regular">Regular</button>
            <button rubyToggle="compact">Compact</button>
          </ruby-segmented>
          <ruby-segmented [value]="narrow()" (valueChange)="narrow.set($event ?? 'scroll')" aria-label="Below 520px">
            <button rubyToggle="scroll">Scroll</button>
            <button rubyToggle="stack">Stack</button>
          </ruby-segmented>
          <ruby-segmented [value]="load.rows()" (valueChange)="load.rows.set($event ?? 'data')" aria-label="Rows">
            <button rubyToggle="data">Rows</button>
            <button rubyToggle="empty">Empty</button>
          </ruby-segmented>
          <ruby-switch [checked]="selectable()" (checkedChange)="selectable.set($event)">Selectable</ruby-switch>
          <button rubyButton [icon]="reloadIcon" [disabled]="load.loading()" (click)="load.reload()">Reload</button>
        </div>
        <ruby-table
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
          <ng-template rubyCell="status" let-row><ng-container *ngTemplateOutlet="status; context: { $implicit: row }" /></ng-template>
          <ng-template rubyCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
        </ruby-table>
      </sc-section>

      <sc-section title="Sticky header">
        <ruby-table class="demo tall" look="panel" [data]="many" [columns]="columns" selectable>
          <ng-template rubyCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
        </ruby-table>
      </sc-section>
    </sc-page>

    <ng-template #demo let-look="look" let-density="density" let-narrow="narrow" let-sel="sel" let-sort="sort">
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
          <ng-template rubyCell="status" let-row><ng-container *ngTemplateOutlet="status; context: { $implicit: row }" /></ng-template>
        }
        <ng-template rubyCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
      </ruby-table>
    </ng-template>
    <ng-template #status let-row>
      <span class="status"><ruby-status-dot [status]="tone(row)" />{{ row.status }}</span>
    </ng-template>
  `,
  styles: `
    sc-versions.wide { grid-template-columns: 1fr; }
    .demo { width: 100%; }
    .tall { --table-max-h: 300px; }
    .status { display: inline-flex; align-items: center; gap: 8px; color: var(--fg-2); }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; width: 100%; }
  `,
})
export class DataTablePage {
  protected readonly rows = USAGE;
  protected readonly many = Array.from({ length: 5 }, (_, i) => USAGE.map((u) => ({ ...u, id: u.id + i * 10 }))).flat();
  protected readonly columns: RubyColumn<Usage>[] = [
    { key: 'provider', label: 'Provider', sortable: true },
    { key: 'model', label: 'Model' },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'sessions', label: 'Sessions', numeric: true, sortable: true },
    { key: 'tokens', label: 'Tokens', numeric: true, sortable: true },
    { key: 'cost', label: 'Cost', numeric: true, sortable: true, value: (r) => r.cost },
  ];
  protected readonly reloadIcon = rubyRotateCw;

  protected readonly pickedA = signal<readonly Usage[]>([USAGE[1]]);
  protected readonly pickedB = signal<readonly Usage[]>([]);
  protected readonly pickedC = signal<readonly Usage[]>([USAGE[2], USAGE[3]]);
  protected readonly pickedD = signal<readonly Usage[]>([]);
  protected readonly sortA = signal<RubySort | null>({ key: 'tokens', dir: 'desc' });
  protected readonly sortB = signal<RubySort | null>(null);
  protected readonly sortC = signal<RubySort | null>(null);
  protected readonly sortD = signal<RubySort | null>(null);

  protected readonly look = signal<RubyTableLook>('lines');
  protected readonly density = signal<'regular' | 'compact'>('regular');
  protected readonly narrow = signal<RubyTableNarrow>('scroll');
  protected readonly selectable = signal(true);
  protected readonly load = demoLoad(USAGE);

  protected tone(row: Usage) {
    return STATUS[row.status];
  }
}

