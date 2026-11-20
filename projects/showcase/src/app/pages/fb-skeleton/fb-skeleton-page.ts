import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  RuAutoSkeleton,
  RuAvatar,
  RuAvatarGroup,
  RuButton,
  RuCard,
  RuColumn,
  RuList,
  RuListItem,
  RuSkeleton,
  RuStat,
  RuStatusDot,
  RuSwitch,
  RuTable,
  RuCell,
  ruRotateCw,
  skeletonSamples,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

interface Person {
  name: string;
  role: string;
  seen: string;
}

interface Deploy {
  name: string;
  status: 'Ready' | 'Building' | 'Failed';
  region: string;
  ms: number;
}

const PEOPLE: Person[] = [
  { name: 'Mara Ruiz', role: 'Design engineer', seen: '2m' },
  { name: 'Ian Okafor', role: 'Platform', seen: '1h' },
  { name: 'Lena Brandt', role: 'Product design', seen: '3h' },
  { name: 'Tomás Vidal', role: 'Support lead', seen: '1d' },
];

const DEPLOYS: Deploy[] = [
  { name: 'web-main', status: 'Ready', region: 'Frankfurt', ms: 412 },
  { name: 'api-edge', status: 'Building', region: 'Virginia', ms: 1290 },
  { name: 'docs', status: 'Ready', region: 'Tokyo', ms: 238 },
  { name: 'worker-sync', status: 'Failed', region: 'Frankfurt', ms: 3104 },
];

/** How long the fake fetch takes. */
const FETCH_MS = 1600;

@Component({
  selector: 'sc-fb-skeleton-page',
  imports: [
    SC_KIT,
    RuAutoSkeleton,
    RuAvatar,
    RuAvatarGroup,
    RuButton,
    RuCard,
    RuCell,
    RuList,
    RuListItem,
    RuSkeleton,
    RuStat,
    RuStatusDot,
    RuSwitch,
    RuTable,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Skeleton" lede="Loading content draws itself as bones of its own size and corners, so nothing moves when the data lands.">
      <sc-section title="Auto skeleton">
        <div class="controls">
          <button ruButton variant="primary" [icon]="reloadIcon" [disabled]="hold()" (click)="reload()">Reload</button>
          <ru-switch [checked]="hold()" (checkedChange)="setHold($event)">Hold loading</ru-switch>
        </div>
        <div class="grid">
          <ru-card class="profile" [ruSkeleton]="loading()">
            <div class="head">
              <ru-avatar name="Mara Ruiz" [size]="44" />
              <div class="who">
                <b>Mara Ruiz</b>
                <small>Design engineer, Ruby Labs</small>
              </div>
            </div>
            <p>Ships the shape engine and keeps the motion rules honest. Lives in Lisbon.</p>
            <div class="actions">
              <button ruButton size="sm" variant="primary">Follow</button>
              <button ruButton size="sm">Message</button>
            </div>
          </ru-card>

          <div class="stats">
            @for (s of stats; track s.label) {
              <ru-card [ruSkeleton]="loading()"><ru-stat [label]="s.label" [value]="s.value" [trend]="s.trend" /></ru-card>
            }
          </div>

          <ru-card class="team">
            <span class="title" ruSkeletonSkip>Team</span>
            <ru-list [ruSkeleton]="loading()">
              @for (p of people(); track $index) {
                <div ruListItem role="listitem">
                  <ru-avatar ruLead [name]="p.name" [size]="28" />
                  {{ p.name }}
                  <span ruMeta>{{ p.seen }}</span>
                </div>
              }
            </ru-list>
          </ru-card>

          <ru-card class="crew">
            <div class="avatars" [ruSkeleton]="loading()">
              <ru-avatar-group [total]="12" [size]="32">
                @for (p of people(); track $index) {
                  <ru-avatar [name]="p.name" [size]="32" />
                }
              </ru-avatar-group>
              <span>Mara, Ian and 10 others are viewing</span>
            </div>
          </ru-card>
        </div>

        <ru-table class="deploys" [data]="deploys()" [columns]="columns" [ruSkeleton]="loading()">
          <ng-template ruCell="status" let-row>
            <span class="status"><ru-status-dot [status]="tone(row)" />{{ row.status }}</span>
          </ng-template>
        </ru-table>
      </sc-section>

      <sc-section title="Blocks placed by hand">
        <ru-card class="blocks">
          <div class="head">
            <ru-skeleton shape="circle" />
            <div class="who">
              <ru-skeleton style="width: 55%" />
              <ru-skeleton style="width: 80%; height: 10px" />
            </div>
          </div>
          <ru-skeleton shape="card" style="height: 88px; border-radius: min(var(--r-card), 14px)" />
          <ru-skeleton shape="pill" />
        </ru-card>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; align-items: center; gap: 16px; width: 100%; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px; width: 100%; align-items: start; }
    .head { display: flex; align-items: center; gap: 12px; width: 100%; }
    .who { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; flex: 1; min-width: 0; }
    .who b { font-size: 15px; }
    .who small { font-size: 13px; color: var(--fg-2); }
    .profile p { margin: 14px 0; font-size: 14px; line-height: 1.5; color: var(--fg-2); }
    .actions { display: flex; gap: 8px; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
    .stats ru-stat { --stat-size: 28px; }
    .team .title { display: block; margin: 0 0 8px 8px; font-size: 13px; font-weight: 600; color: var(--fg-3); }
    .avatars { display: flex; align-items: center; gap: 12px; font-size: 13px; color: var(--fg-2); }
    .deploys { width: 100%; }
    .status { display: inline-flex; align-items: center; gap: 8px; }
    .blocks { width: 100%; max-width: 320px; }
    .blocks .who { gap: 8px; }
    .blocks .who ru-skeleton { align-self: stretch; }
    .blocks ru-skeleton[data-form='card'] { margin: 14px 0; }
  `,
})
export class FbSkeletonPage {
  protected readonly loading = signal(true);
  protected readonly hold = signal(false);
  protected readonly reloadIcon = ruRotateCw;

  /** Rows that do not exist yet: four sample rows while the first load runs. */
  private readonly loaded = signal(false);
  protected readonly people = computed(() => (this.loaded() ? PEOPLE : skeletonSamples(4, { name: 'Placeholder name', role: '', seen: '00m' })));
  protected readonly deploys = computed(() =>
    this.loaded() ? DEPLOYS : skeletonSamples(4, { name: 'service-name', status: 'Ready' as const, region: 'Somewhere', ms: 1000 }),
  );

  protected readonly stats = [
    { label: 'Visitors', value: 12480, trend: 0.12 },
    { label: 'Signups', value: 1204, trend: 0.04 },
  ];
  protected readonly columns: RuColumn<Deploy>[] = [
    { key: 'name', label: 'Service' },
    { key: 'status', label: 'Status' },
    { key: 'region', label: 'Region' },
    { key: 'ms', label: 'Build', numeric: true, value: (d) => `${d.ms} ms` },
  ];

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.fetch();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected reload(): void {
    this.loading.set(true);
    this.fetch();
  }

  protected setHold(hold: boolean): void {
    this.hold.set(hold);
    clearTimeout(this.timer);
    this.loading.set(hold);
    if (!hold) this.loaded.set(true);
  }

  protected tone(row: Deploy) {
    return row.status === 'Ready' ? 'success' : row.status === 'Building' ? 'warning' : 'danger';
  }

  private fetch(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.loaded.set(true);
      this.loading.set(false);
    }, FETCH_MS);
  }
}
