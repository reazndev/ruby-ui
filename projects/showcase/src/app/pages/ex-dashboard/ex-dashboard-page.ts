import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  RU_COMMAND_MENU,
  RU_MENU,
  RU_PAGE_HEADER,
  RuAlert,
  RuAvatar,
  RuButton,
  RuCard,
  RuCell,
  RuColumn,
  RuDonutChart,
  RuBarChart,
  RuEmptyState,
  RuField,
  RuIcon,
  RuIconButton,
  RuInput,
  RuKbd,
  RuMotion,
  RuSearch,
  RuSearchClear,
  RuSegmented,
  RuAutoSkeleton,
  RuSidebarTrigger,
  RuSort,
  RuStat,
  RuStatusDot,
  RuTable,
  RuTheme,
  RuToaster,
  RuToggle,
  RuTopBar,
  ruArchive,
  ruBell,
  ruDownload,
  ruLink,
  ruMenu,
  ruPause,
  ruPlus,
  ruRefreshCw,
  ruSearch,
} from '@reazndev/ruby-ui';
import { OWNER } from '../demo-people';
import { Router } from '@angular/router';
import { ScExShell } from '../ex-shared/ex-shell';
import { EX_RANGES, ExRange, KEYS, Key, exCommands } from './dashboard-data';

const STATUS = { active: 'success', idle: 'neutral', paused: 'warning' } as const;

@Component({
  selector: 'sc-ex-dashboard-page',
  imports: [
    ScExShell,
    RU_COMMAND_MENU,
    RU_MENU,
    RU_PAGE_HEADER,
    RuAlert,
    RuAvatar,
    RuButton,
    RuCard,
    RuCell,
    RuDonutChart,
    RuBarChart,
    RuEmptyState,
    RuField,
    RuIcon,
    RuIconButton,
    RuInput,
    RuKbd,
    RuSearch,
    RuSearchClear,
    RuSegmented,
    RuSidebarTrigger,
    RuAutoSkeleton,
    RuStat,
    RuStatusDot,
    RuTable,
    RuToggle,
    RuTopBar,
    DecimalPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-ex-shell active="Overview">
      <ru-top-bar [hideOnScroll]="false">
        <button ruIconButton ruSidebarTrigger [icon]="icons.menu" aria-label="Open navigation"></button>
        <button ruButton variant="ghost" class="find" [icon]="icons.search" [ruCommandTrigger]="cmd">
          Search<ru-kbd keys="mod+k" />
        </button>
        <span class="grow"></span>
        <button ruIconButton round [icon]="icons.bell" aria-label="Notifications" (click)="say('No new notifications')"></button>
        <ru-avatar [name]="owner.name" [size]="30" status="online" />
      </ru-top-bar>

      <div class="screen">
        <ru-page-header heading="Usage" [menu]="more">
          <button ruButton variant="primary" ruPageAction [icon]="icons.plus" (click)="newKey()">New key</button>
        </ru-page-header>

        <div class="toolbar">
          <ru-segmented [value]="range()" (valueChange)="pick($event)" aria-label="Range">
            @for (r of ranges; track r.id) {
              <button [ruToggle]="r.id">{{ r.label }}</button>
            }
          </ru-segmented>
          <button ruIconButton [icon]="icons.reload" aria-label="Reload" [disabled]="loading()" (click)="load()"></button>
        </div>

        <div class="stats">
          <ru-card><ru-stat label="Tokens" [value]="totals().tokens" [format]="compact" [trend]="totals().trend" [ruSkeleton]="loading()" /></ru-card>
          <ru-card><ru-stat label="Spend" [value]="totals().cost" [format]="eur" [trend]="totals().trend / 2" goodWhen="down" [ruSkeleton]="loading()" /></ru-card>
          <ru-card><ru-stat label="Sessions" [value]="totals().sessions" [trend]="-totals().trend / 3" [ruSkeleton]="loading()" /></ru-card>
        </div>

        <div class="charts">
          <ru-card class="chart" [ruSkeleton]="loading()">
            <div class="chart-head">
              <span class="label" ruSkeletonSkip>Requests per day</span>
              @if (!failed()) {
                <span class="value">{{ chartValue() | number }}</span>
              }
            </div>
            @if (failed()) {
              <ru-alert status="danger" heading="Couldn't load requests">
                <button ruButton size="sm" ruAlertAction [icon]="icons.retry" (click)="retry()">Retry</button>
              </ru-alert>
            } @else {
              <ru-bar-chart [labels]="dayLabels()" [series]="[{ name: 'Requests', values: days() }]" [(active)]="day" aria-label="Requests per day" />
            }
          </ru-card>
          <!-- The donut keeps its own ring-shaped loading look; a bone would be a square. -->
          <ru-card class="chart">
            <span class="label">Tokens by model</span>
            @if (failed()) {
              <ru-alert status="danger" heading="Couldn't load tokens">
                <button ruButton size="sm" ruAlertAction [icon]="icons.retry" (click)="retry()">Retry</button>
              </ru-alert>
            } @else {
              <ru-donut-chart [slices]="byModel()" [state]="loading() ? 'loading' : 'ready'" [format]="compact" label="Tokens" aria-label="Tokens by model" />
            }
          </ru-card>
        </div>

        <section class="keys">
          <div class="keys-head">
            <h2>Keys</h2>
            @if (selection().length) {
              <button ruButton size="sm" [icon]="icons.pause" (click)="pause()">Pause {{ selection().length }}</button>
            }
            <ru-field ruSearch="/" class="filter">
              <input ruInput type="search" placeholder="Filter" aria-label="Filter keys" [value]="query()" (input)="query.set($any($event.target).value)" />
              <button ruSearchClear (click)="query.set('')"></button>
            </ru-field>
          </div>
          @if (rows().length) {
            <ru-table [data]="rows()" [columns]="columns" [loading]="loading()" selectable narrow="stack" [trackBy]="byId" [(selection)]="selection" [(sort)]="sort">
              <ng-template ruCell="status" let-row><span class="status"><ru-status-dot [status]="tone(row)" />{{ row.status }}</span></ng-template>
              <ng-template ruCell="cost" let-row>{{ row.cost | number: '1.2-2' }} €</ng-template>
            </ru-table>
          } @else {
            <ru-empty-state [icon]="icons.search" text="No keys match">
              <button ruButton variant="ghost" size="sm" (click)="query.set('')">Clear filter</button>
            </ru-empty-state>
          }
        </section>
      </div>
    </sc-ex-shell>

    <ru-command-menu #cmd [commands]="commands" shortcut="mod+k" storageKey="sc-ex-cmd" />

    <ng-template #more>
      <ru-menu>
        <button ruMenuItem (click)="exportCsv()"><ru-icon [icon]="icons.download" />Export CSV</button>
        <button ruMenuItem (click)="say('Copied link')"><ru-icon [icon]="icons.link" />Copy link</button>
        <hr />
        <button ruMenuItem (click)="say('Archived')"><ru-icon [icon]="icons.archive" />Archive</button>
      </ru-menu>
    </ng-template>
  `,
  styles: `
    :host { display: block; }
    .find { color: var(--fg-3); }
    .grow { flex: 1; }
    .screen { display: flex; flex-direction: column; gap: 20px; padding-top: 8px; }
    .toolbar { display: flex; align-items: center; gap: 8px; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 12px; }
    .chart { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
    .chart-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
    .label { color: var(--fg-2); font-size: 13px; }
    .value { font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .keys { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    .keys-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .keys-head h2 { margin: 0 auto 0 0; font-size: 15px; font-weight: 600; }
    .filter { width: 200px; }
    .status { display: inline-flex; align-items: center; gap: 8px; color: var(--fg-2); }
    @media (max-width: 759.98px) {
      .find { padding-inline: 10px; }
      .find ru-kbd { display: none; }
      .filter { width: 100%; }
    }
  `,
})
export class ExDashboardPage {
  protected readonly owner = OWNER;
  private readonly toaster = inject(RuToaster);
  private readonly router = inject(Router);
  protected readonly icons = {
    search: ruSearch,
    menu: ruMenu,
    bell: ruBell,
    plus: ruPlus,
    pause: ruPause,
    retry: ruRefreshCw,
    reload: ruRefreshCw,
    download: ruDownload,
    link: ruLink,
    archive: ruArchive,
  };
  protected readonly ranges = EX_RANGES;
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 };
  protected readonly commands = exCommands(inject(RuTheme), inject(RuMotion), {
    newKey: () => this.newKey(),
    exportCsv: () => this.exportCsv(),
    range: (r) => this.pick(r),
    go: (path) => this.router.navigateByUrl(path),
  });

  protected readonly range = signal<ExRange>('7d');
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly keys = signal<readonly Key[]>(KEYS);
  protected readonly query = signal('');
  protected readonly selection = signal<readonly Key[]>([]);
  protected readonly sort = signal<RuSort | null>({ key: 'tokens', dir: 'desc' });
  protected readonly day = signal<number | null>(null);

  private readonly scale = computed(() => EX_RANGES.find((r) => r.id === this.range())!.scale);
  protected readonly days = computed(() => EX_RANGES.find((r) => r.id === this.range())!.days);
  protected readonly dayLabels = computed(() => this.days().map((_, i) => i + 1));
  protected readonly chartValue = computed(() => {
    const d = this.days();
    return d[this.day() ?? d.length - 1] * 120;
  });
  private readonly scaled = computed(() =>
    this.keys().map((k) => ({ ...k, tokens: Math.round(k.tokens * this.scale()), cost: k.cost * this.scale(), sessions: Math.round(k.sessions * this.scale()) })),
  );
  protected readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.scaled().filter((k) => !q || `${k.name} ${k.model}`.toLowerCase().includes(q));
  });
/** Tokens per model across the keys, largest first. */
  protected readonly byModel = computed(() =>
    [...new Set(this.scaled().map((k) => k.model))]
      .map((name) => ({ name, value: this.scaled().filter((k) => k.model === name).reduce((n, k) => n + k.tokens, 0) }))
      .sort((a, b) => b.value - a.value),
  );
  protected readonly totals = computed(() => {
    const all = this.scaled();
    return {
      tokens: all.reduce((n, k) => n + k.tokens, 0),
      cost: all.reduce((n, k) => n + k.cost, 0),
      sessions: all.reduce((n, k) => n + k.sessions, 0),
      trend: EX_RANGES.find((r) => r.id === this.range())!.trend,
    };
  });

  protected readonly columns: RuColumn<Key>[] = [
    { key: 'name', label: 'Key', sortable: true },
    { key: 'model', label: 'Model' },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'tokens', label: 'Tokens', numeric: true, sortable: true },
    { key: 'cost', label: 'Cost', numeric: true, sortable: true },
  ];
  protected readonly byId = (_: number, k: Key) => k.id;

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.load();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected pick(range: ExRange | null): void {
    if (!range || range === this.range()) return;
    this.range.set(range);
    this.day.set(null);
    // 90 days fails once, so the error state is one click away.
    this.failed.set(range === '90d' && !this.retried);
  }

  private retried = false;
  protected retry(): void {
    this.retried = true;
    this.failed.set(false);
  }

  protected tone(row: Key) {
    return STATUS[row.status];
  }

  protected pause(): void {
    const ids = new Set(this.selection().map((k) => k.id));
    const before = this.keys();
    this.keys.update((all) => all.map((k) => (ids.has(k.id) ? { ...k, status: 'paused' as const } : k)));
    this.selection.set([]);
    this.toaster.show({
      title: ids.size === 1 ? 'Key paused' : `${ids.size} keys paused`,
      status: 'warning',
      action: { label: 'Undo', run: () => this.keys.set(before) },
    });
  }

  protected newKey(): void {
    const id = Math.max(...this.keys().map((k) => k.id)) + 1;
    this.keys.update((all) => [{ id, name: `key-${id}`, model: 'opus 5.5', status: 'active', sessions: 0, tokens: 0, cost: 0 }, ...all]);
    this.toaster.show({ title: `Created key-${id}`, status: 'success' });
  }

  protected exportCsv(): void {
    this.toaster.promise(new Promise((r) => setTimeout(r, 1200)), {
      loading: 'Exporting',
      success: { title: `Exported ${this.rows().length} keys` },
      error: 'Export failed',
    });
  }

  protected say(text: string): void {
    this.toaster.show(text);
  }

  /** A fake fetch of the usage for the picked range. */
  protected load(ms = 700): void {
    this.loading.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.loading.set(false), ms);
  }
}
