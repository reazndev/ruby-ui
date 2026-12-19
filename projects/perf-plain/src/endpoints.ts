import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type RubyColumn, type RubySort, RubyTable } from '@reazndev/ruby-ui/data';

interface Endpoint {
  path: string;
  region: string;
  sent: number;
  failed: number;
  latency: number;
}

@Component({
  selector: 'perf-endpoints',
  imports: [RubyTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Endpoints</h1>
    <ruby-table
      [data]="rows"
      [columns]="columns"
      selectable
      [(selection)]="selection"
      [(sort)]="sort"
    />
    <p>{{ selection().length }} of {{ rows.length }} endpoints selected</p>
  `,
})
export class Endpoints {
  protected readonly rows: Endpoint[] = [
    { path: '/orders', region: 'Zürich', sent: 1280, failed: 2, latency: 42 },
    { path: '/accounts', region: 'Stockholm', sent: 735, failed: 0, latency: 60 },
    { path: '/billing', region: 'Frankfurt', sent: 581, failed: 3, latency: 35 },
    { path: '/inventory', region: 'Paris', sent: 2071, failed: 6, latency: 76 },
    { path: '/support', region: 'London', sent: 203, failed: 0, latency: 55 },
    { path: '/refunds', region: 'Zürich', sent: 181, failed: 1, latency: 36 },
    { path: '/shipping', region: 'Milan', sent: 892, failed: 7, latency: 95 },
    { path: '/receipts', region: 'Berlin', sent: 773, failed: 0, latency: 33 },
  ];
  protected readonly columns: Array<RubyColumn<Endpoint>> = [
    { key: 'path', label: 'Endpoint', sortable: true },
    { key: 'region', label: 'Region', sortable: true },
    { key: 'sent', label: 'Sent', numeric: true, sortable: true },
    { key: 'failed', label: 'Failed', numeric: true, sortable: true },
    { key: 'latency', label: 'Latency (ms)', numeric: true, sortable: true },
  ];
  protected readonly selection = signal<readonly Endpoint[]>([]);
  protected readonly sort = signal<RubySort | null>(null);
}
