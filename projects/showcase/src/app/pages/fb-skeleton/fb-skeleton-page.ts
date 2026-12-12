import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  RuAutoSkeleton,
  RuAvatar,
  RuAvatarGroup,
  RuAvatarPerson,
  RuButton,
  RuCard,
  RuCell,
  RuCodeBlock,
  RuColumn,
  RuDescriptionList,
  RuImage,
  RuLineChart,
  RuList,
  RuListItem,
  RuOptionContent,
  RuOptionList,
  RuPickOption,
  RuSegmented,
  RuSkeleton,
  RuSkeletonFrom,
  RuStat,
  RuStatusDot,
  RuSwitch,
  RuTable,
  RuToggle,
  ruGlobe,
  ruRotateCw,
  ruServer,
  ruShield,
  ruZap,
  skeletonSamples,
} from '@reazndev/ruby-ui';
import { GUEST, REVIEWER, TEAM } from '../demo-people';
import { SC_KIT } from '../../kit/kit';

interface Person extends RuAvatarPerson {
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
  { name: REVIEWER.name, role: 'Design engineer', seen: '2m' },
  { name: GUEST.name, role: 'Platform', seen: '1h' },
  { name: TEAM[3].name, role: 'Product design', seen: '3h' },
  { name: TEAM[4].name, role: 'Support lead', seen: '1d' },
];

const DEPLOYS: Deploy[] = [
  { name: 'web-main', status: 'Ready', region: 'Frankfurt', ms: 412 },
  { name: 'api-edge', status: 'Building', region: 'Virginia', ms: 1290 },
  { name: 'docs', status: 'Ready', region: 'Tokyo', ms: 238 },
  { name: 'worker-sync', status: 'Failed', region: 'Frankfurt', ms: 3104 },
];

const REGIONS: RuPickOption<string>[] = [
  { value: 'fra', label: 'Frankfurt', hint: 'eu-central', icon: ruServer },
  { value: 'iad', label: 'Virginia', hint: 'us-east', icon: ruGlobe },
  { value: 'hnd', label: 'Tokyo', hint: 'ap-northeast', icon: ruShield },
];

const CHART_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CHART_SERIES = [{ name: 'Requests', values: [420, 510, 480, 690, 740, 620, 810] }];

/** Deterministic inline photo for offline verification. */
const COVER_SVG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a50f18"/><stop offset="55%" stop-color="#451220"/><stop offset="100%" stop-color="#14151a"/></linearGradient></defs><rect width="560" height="400" fill="url(#g)"/><circle cx="420" cy="120" r="88" fill="#ffffff" fill-opacity="0.12"/><path d="M0 320 Q160 220 320 290 T560 240 L560 400 L0 400 Z" fill="#0f1011" fill-opacity="0.45"/></svg>`,
  );

const html = (title: string, code: string) => ({ title, filename: `${title.toLowerCase().replace(/ /g, '-')}.html`, lang: 'html' as const, code });

const USAGE = [
  html(
    'Card with buttons',
    `
      <ru-card [ruSkeleton]="loading()">
        <ru-avatar [name]="user().name" status="online" />
        <p>{{ user().bio }}</p>
        <button ruButton variant="primary">Follow</button>
      </ru-card>
    `,
  ),
  html(
    'Stat card',
    `
      <ru-card [ruSkeleton]="loading()">
        <ru-stat label="Visitors" [value]="visitors()" [trend]="trend()" />
      </ru-card>
    `,
  ),
  html(
    'List',
    `
      <ru-list [ruSkeleton]="loading()">
        @for (p of people(); track $index) {
          <div ruListItem>{{ p.name }}</div>
        }
      </ru-list>
    `,
  ),
  html(
    'Table',
    `
      <ru-table [loading]="loading()"
        [data]="rows()" [columns]="columns" />
    `,
  ),
  html(
    'Description list',
    `
      <dl ruDescriptionList [ruSkeleton]="loading()">
        <div><dt>Plan</dt><dd>{{ plan() }}</dd></div>
      </dl>
    `,
  ),
  html(
    'Chart',
    `
      <ru-card [ruSkeleton]="loading()">
        <span ruSkeletonSkip>Requests</span>
        <ru-line-chart [labels]="days" [series]="series()" />
      </ru-card>
    `,
  ),
  html(
    'Image',
    `
      <ru-card [ruSkeleton]="loading()">
        <ru-image [src]="cover()" alt="Cover" ratio="16/9" />
        <b>{{ title() }}</b>
      </ru-card>
    `,
  ),
  html(
    'Select options',
    `
      <ru-option-list [ruSkeleton]="loading()">
        @for (o of options(); track o.value) {
          <div class="ru-option" role="option">
            <ru-option-content [option]="o" />
          </div>
        }
      </ru-option-list>
    `,
  ),
  html(
    'Text',
    `
      <article [ruSkeleton]="loading()">
        <h2>{{ post().title }}</h2>
        <p>{{ post().body }}</p>
      </article>
    `,
  ),
  html(
    'Skip and bone',
    `
      <div [ruSkeleton]="loading()">
        <span ruSkeletonSkip>Always shown</span>
        <div ruBone="12px" class="preview">…</div>
      </div>
    `,
  ),
  html(
    'Delay and minimum time',
    `
      <ru-card [ruSkeleton]="loading()"
        [ruSkeletonDelay]="150"
        [ruSkeletonMinDuration]="400">…</ru-card>
    `,
  ),
  html(
    'Reveal direction',
    `
      <ru-card [ruSkeleton]="loading()"
        ruSkeletonFrom="left">…</ru-card>
    `,
  ),
  {
    title: 'Sample rows',
    filename: 'rows.ts',
    lang: 'ts' as const,
    code: `
      const SAMPLE = { name: 'Placeholder', seen: '00m' };
      rows = computed(() =>
        this.data() ?? skeletonSamples(4, SAMPLE)
      );
    `,
  },
];

const FETCH_MS = 1600;
const FAST_MS = 80;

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
    RuCodeBlock,
    RuDescriptionList,
    RuImage,
    RuLineChart,
    RuList,
    RuListItem,
    RuOptionContent,
    RuOptionList,
    RuSegmented,
    RuSkeleton,
    RuStat,
    RuStatusDot,
    RuSwitch,
    RuTable,
    RuToggle,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Skeleton" lede="Loading content draws itself as bones of its own size and corners, so nothing moves when the data lands.">
      <sc-section title="Auto skeleton">
        <div class="controls">
          <button ruButton variant="primary" [icon]="reloadIcon" [disabled]="hold()" (click)="reload(fetchMs)">Reload</button>
          <button ruButton [icon]="fastIcon" [disabled]="hold()" (click)="reload(fastMs)">Fast load (80 ms)</button>
          <ru-switch [checked]="hold()" (checkedChange)="setHold($event)">Hold loading</ru-switch>
          <label class="ctrl">
            <span>Delay</span>
            <ru-segmented [value]="delay()" (valueChange)="delay.set($event ?? 150)" aria-label="Skeleton delay">
              <button [ruToggle]="0">0</button>
              <button [ruToggle]="150">150 ms</button>
              <button [ruToggle]="350">350 ms</button>
            </ru-segmented>
          </label>
          <label class="ctrl">
            <span>Min</span>
            <ru-segmented [value]="minDuration()" (valueChange)="minDuration.set($event ?? 400)" aria-label="Minimum visible duration">
              <button [ruToggle]="0">0</button>
              <button [ruToggle]="400">400 ms</button>
              <button [ruToggle]="800">800 ms</button>
            </ru-segmented>
          </label>
          <label class="ctrl">
            <span>From</span>
            <ru-segmented [value]="from()" (valueChange)="from.set($event ?? 'top')" aria-label="Reveal direction">
              <button ruToggle="top">Top</button>
              <button ruToggle="bottom">Bottom</button>
              <button ruToggle="left">Left</button>
              <button ruToggle="right">Right</button>
              <button ruToggle="center">Center</button>
            </ru-segmented>
          </label>
        </div>

        <div class="grid">
          <ru-card class="profile" [ruSkeleton]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
            <div class="head">
              <ru-avatar [name]="reviewer.name" [size]="44" status="online" />
              <div class="who">
                <b>{{ reviewer.name }}</b>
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
              <ru-card [ruSkeleton]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
                <ru-stat [label]="s.label" [value]="s.value" [trend]="s.trend" />
              </ru-card>
            }
          </div>

          <ru-card class="team">
            <span class="title" ruSkeletonSkip>Team</span>
            <ru-list [ruSkeleton]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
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
            <div class="avatars" [ruSkeleton]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
              <ru-avatar-group [people]="people()" [total]="12" [size]="32" />
              <span>{{ reviewer.first }}, {{ guest.first }} and 10 others are viewing</span>
            </div>
          </ru-card>

          <ru-description-list class="details" [ruSkeleton]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
            <div><dt>Plan</dt><dd>Pro</dd></div>
            <div><dt>Seats</dt><dd>12 / 20</dd></div>
            <div><dt>Region</dt><dd>eu-central-1</dd></div>
          </ru-description-list>

          <ru-card class="media-card" [ruSkeleton]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
            <ru-image [src]="cover" alt="Abstract ruby landscape" ratio="16/9" [lazy]="false" />
            <div class="media-meta">
              <b>Release 2.4</b>
              <small>Auto skeleton and ring-cut bones</small>
            </div>
          </ru-card>
        </div>

        <div class="grid wide">
          <ru-card class="chart-card" [ruSkeleton]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
            <span class="title" ruSkeletonSkip>Requests</span>
            <ru-line-chart class="chart" [labels]="chartLabels" [series]="chartSeries" aria-label="Requests per day" />
          </ru-card>

          <ru-card class="options-card">
            <span class="title" ruSkeletonSkip>Select options</span>
            <ru-option-list [ruSkeleton]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
              @for (o of regions(); track o.value) {
                <div class="ru-option" role="option" [attr.aria-selected]="o.value === 'fra'">
                  <ru-option-content [option]="o" [selected]="o.value === 'fra'" />
                </div>
              }
            </ru-option-list>
          </ru-card>

          <ru-card class="type-card" [ruSkeleton]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
            <span class="t-36">36px Display</span>
            <span class="t-24">24px Heading</span>
            <span class="t-16">16px Lead line</span>
            <span class="t-13">13px Body copy that wraps to show bar width</span>
            <span class="t-11">11px Caption</span>
          </ru-card>
        </div>

        <ru-table class="deploys" [data]="deploys()" [columns]="columns" [loading]="loading()" [ruSkeletonDelay]="delay()" [ruSkeletonMinDuration]="minDuration()" [ruSkeletonFrom]="from()">
          <ng-template ruCell="status" let-row>
            <span class="status"><ru-status-dot [status]="tone(row)" />{{ row.status }}</span>
          </ng-template>
        </ru-table>
      </sc-section>

      <sc-section title="Usage">
        <div class="usage">
          @for (u of usage; track u.title) {
            <div class="usage-item">
              <h3>{{ u.title }}</h3>
              <ru-code-block [lang]="u.lang" [filename]="u.filename" [code]="u.code" [lineNumbers]="false" />
            </div>
          }
        </div>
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
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; }
    .ctrl { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg-2); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px; width: 100%; align-items: start; }
    .head { display: flex; align-items: center; gap: 12px; width: 100%; }
    .who { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; flex: 1; min-width: 0; }
    .who b { font-size: 15px; }
    .who small { font-size: 13px; color: var(--fg-2); }
    .profile p { margin: 14px 0; font-size: 14px; line-height: 1.5; color: var(--fg-2); }
    .actions { display: flex; gap: 8px; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
    .stats ru-stat { --stat-size: 28px; }
    .title { display: block; margin: 0 0 8px 8px; font-size: 13px; font-weight: 600; color: var(--fg-3); }
    .avatars { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; font-size: 13px; color: var(--fg-2); }
    .details { width: 100%; box-sizing: border-box; }
    .media-meta { display: flex; flex-direction: column; gap: 2px; margin-top: 12px; }
    .media-meta b { font-size: 14px; }
    .media-meta small { font-size: 13px; color: var(--fg-2); }
    .chart { --chart-h: 160px; }
    .type-card { display: flex; flex-direction: column; gap: 8px; }
    .t-36 { font-size: 36px; font-weight: 650; line-height: 1.15; letter-spacing: -0.02em; }
    .t-24 { font-size: 24px; font-weight: 600; line-height: 1.2; }
    .t-16 { font-size: 16px; line-height: 1.4; }
    .t-13 { font-size: 13px; line-height: 1.45; color: var(--fg-2); }
    .t-11 { font-size: 11px; line-height: 1.4; color: var(--fg-3); }
    .deploys { width: 100%; }
    .status { display: inline-flex; align-items: center; gap: 8px; }
    .usage { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 16px; width: 100%; }
    .usage-item { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
    .usage-item h3 { margin: 0; font-size: 13px; font-weight: 600; color: var(--fg-2); }
    .blocks { width: 100%; max-width: 320px; }
    .blocks .who { gap: 8px; }
    .blocks .who ru-skeleton { align-self: stretch; }
    .blocks ru-skeleton[data-form='card'] { margin: 14px 0; }
  `,
})
export class FbSkeletonPage {
  protected readonly guest = GUEST;
  protected readonly reviewer = REVIEWER;
  protected readonly loading = signal(true);
  protected readonly hold = signal(false);
  protected readonly delay = signal(150);
  protected readonly minDuration = signal(400);
  protected readonly from = signal<RuSkeletonFrom>('top');
  protected readonly fetchMs = FETCH_MS;
  protected readonly fastMs = FAST_MS;
  protected readonly reloadIcon = ruRotateCw;
  protected readonly fastIcon = ruZap;
  protected readonly cover = COVER_SVG;
  protected readonly chartLabels = CHART_LABELS;
  protected readonly chartSeries = CHART_SERIES;
  protected readonly usage = USAGE;

  /** Rows that do not exist yet: sample rows while the first load runs. */
  private readonly loaded = signal(false);
  protected readonly people = computed(() => (this.loaded() ? PEOPLE : skeletonSamples(4, { name: 'Placeholder name', role: '', seen: '00m' })));
  protected readonly deploys = computed(() =>
    this.loaded() ? DEPLOYS : skeletonSamples(4, { name: 'service-name', status: 'Ready' as const, region: 'Somewhere', ms: 1000 }),
  );
  protected readonly regions = computed(() =>
    this.loaded() ? REGIONS : skeletonSamples(3, (i) => ({ value: `r${i}`, label: 'Region name', hint: 'zone-name', icon: ruServer })),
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
    this.fetch(FETCH_MS);
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected reload(ms: number): void {
    this.loading.set(true);
    this.fetch(ms);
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

  private fetch(ms: number): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.loaded.set(true);
      this.loading.set(false);
    }, ms);
  }
}
