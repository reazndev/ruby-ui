import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCell, RubyCodeBlock, type RubyColumn, RubyTable } from '@reazndev/ruby-ui/data';
import {
  RubyAvatar,
  RubyAvatarGroup,
  type RubyAvatarPerson,
  RubyDescriptionList,
  RubyList,
  RubyListItem,
} from '@reazndev/ruby-ui/display';
import {
  RubyAutoSkeleton,
  RubySkeleton,
  type RubySkeletonFrom,
  RubyStatusDot,
  skeletonSamples,
} from '@reazndev/ruby-ui/feedback';
import { rubyGlobe, rubyServer, rubyShield } from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubyImage } from '@reazndev/ruby-ui/media';
import {
  RubyOptionContent,
  RubyOptionList,
  type RubyPickOption,
  RubySelect,
} from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { ScStat } from '@showcase/pages/blocks/stat';
import { GUEST, REVIEWER, TEAM } from '@showcase/pages/demo-people';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

interface Person extends RubyAvatarPerson {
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

const REGIONS: Array<RubyPickOption<string>> = [
  { value: 'fra', label: 'Frankfurt', hint: 'eu-central', icon: rubyServer },
  { value: 'iad', label: 'Virginia', hint: 'us-east', icon: rubyGlobe },
  { value: 'hnd', label: 'Tokyo', hint: 'ap-northeast', icon: rubyShield },
];

const CHART_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CHART_SERIES = [{ name: 'Requests', values: [420, 510, 480, 690, 740, 620, 810] }];

/** Deterministic inline photo for offline verification. */
const COVER_SVG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a50f18"/><stop offset="55%" stop-color="#451220"/><stop offset="100%" stop-color="#14151a"/></linearGradient></defs><rect width="560" height="400" fill="url(#g)"/><circle cx="420" cy="120" r="88" fill="#ffffff" fill-opacity="0.12"/><path d="M0 320 Q160 220 320 290 T560 240 L560 400 L0 400 Z" fill="#0f1011" fill-opacity="0.45"/></svg>`,
  );

const html = (title: string, code: string) => ({
  title,
  filename: `${title.toLowerCase().replace(/ /g, '-')}.html`,
  lang: 'html' as const,
  code,
});

const USAGE = [
  html(
    'Card with buttons',
    `
      <ruby-card [rubySkeleton]="loading()">
        <ruby-avatar [name]="user().name" status="online" />
        <p>{{ user().bio }}</p>
        <button rubyButton variant="primary">Follow</button>
      </ruby-card>
    `,
  ),
  html(
    'Stat card',
    `
      <ruby-card [rubySkeleton]="loading()">
        <app-stat label="Visitors" [value]="visitors()" [trend]="trend()" />
      </ruby-card>
    `,
  ),
  html(
    'List',
    `
      <ruby-list [rubySkeleton]="loading()">
        @for (p of people(); track $index) {
          <div rubyListItem>{{ p.name }}</div>
        }
      </ruby-list>
    `,
  ),
  html(
    'Table',
    `
      <ruby-table [loading]="loading()"
        [data]="rows()" [columns]="columns" />
    `,
  ),
  html(
    'Description list',
    `
      <dl rubyDescriptionList [rubySkeleton]="loading()">
        <div><dt>Plan</dt><dd>{{ plan() }}</dd></div>
      </dl>
    `,
  ),
  html(
    'Chart',
    `
      <ruby-card [rubySkeleton]="loading()">
        <span rubySkeletonSkip>Requests</span>
        <ruby-line-chart [labels]="days" [series]="series()" />
      </ruby-card>
    `,
  ),
  html(
    'Image',
    `
      <ruby-card [rubySkeleton]="loading()">
        <ruby-image [src]="cover()" alt="Cover" ratio="16/9" />
        <b>{{ title() }}</b>
      </ruby-card>
    `,
  ),
  html(
    'Select options',
    `
      <ruby-option-list [rubySkeleton]="loading()">
        @for (o of options(); track o.value) {
          <div class="ruby-option" role="option">
            <ruby-option-content [option]="o" />
          </div>
        }
      </ruby-option-list>
    `,
  ),
  html(
    'Text',
    `
      <article [rubySkeleton]="loading()">
        <h2>{{ post().title }}</h2>
        <p>{{ post().body }}</p>
      </article>
    `,
  ),
  html(
    'Skip and bone',
    `
      <div [rubySkeleton]="loading()">
        <span rubySkeletonSkip>Always shown</span>
        <div rubyBone="12px" class="preview">…</div>
      </div>
    `,
  ),
  html(
    'Delay and minimum time',
    `
      <ruby-card [rubySkeleton]="loading()"
        [rubySkeletonDelay]="150"
        [rubySkeletonMinDuration]="400">…</ruby-card>
    `,
  ),
  html(
    'Reveal direction',
    `
      <ruby-card [rubySkeleton]="loading()"
        rubySkeletonFrom="left">…</ruby-card>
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

@Component({
  selector: 'sc-fb-skeleton-page',
  imports: [
    SC_KIT,
    RubyAutoSkeleton,
    RubyAvatar,
    RubyAvatarGroup,
    RubyButton,
    RubyCard,
    RubyCell,
    RubyCodeBlock,
    RubyDescriptionList,
    RubyImage,
    RubyLineChart,
    RubyList,
    RubyListItem,
    RubyOptionContent,
    RubyOptionList,
    RubySelect,
    RubySkeleton,
    ScStat,
    RubyStatusDot,
    RubySwitch,
    RubyTable,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fb-skeleton-page.html',
  styles: `
    .bio {
      margin: 14px 0;
      font-size: 14px;
      line-height: 1.5;
      color: var(--fg-2);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
      gap: 16px;
      width: 100%;
      align-items: start;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
    }
    .who {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      flex: 1;
      min-width: 0;
    }
    .who b {
      font-size: 15px;
    }
    .who small {
      font-size: 13px;
      color: var(--fg-2);
    }
    .profile p {
      margin: 14px 0;
      font-size: 14px;
      line-height: 1.5;
      color: var(--fg-2);
    }
    .actions {
      display: flex;
      gap: 8px;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 12px;
    }
    .stats app-stat {
      --stat-size: 28px;
    }
    .title {
      display: block;
      margin: 0 0 8px 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--fg-3);
    }
    .avatars {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      font-size: 13px;
      color: var(--fg-2);
    }
    .details {
      width: 100%;
      box-sizing: border-box;
    }
    .media-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-top: 12px;
    }
    .media-meta b {
      font-size: 14px;
    }
    .media-meta small {
      font-size: 13px;
      color: var(--fg-2);
    }
    .chart {
      --chart-h: 160px;
    }
    .type-card {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .t-36 {
      font-size: 36px;
      font-weight: 650;
      line-height: 1.15;
      letter-spacing: -0.02em;
    }
    .t-24 {
      font-size: 24px;
      font-weight: 600;
      line-height: 1.2;
    }
    .t-16 {
      font-size: 16px;
      line-height: 1.4;
    }
    .t-13 {
      font-size: 13px;
      line-height: 1.45;
      color: var(--fg-2);
    }
    .t-11 {
      font-size: 11px;
      line-height: 1.4;
      color: var(--fg-3);
    }
    .deploys {
      width: 100%;
    }
    .status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .usage {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
      gap: 16px;
      width: 100%;
    }
    .usage-item {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }
    .usage-item h3 {
      margin: 0;
      font-size: 13px;
      font-weight: 600;
      color: var(--fg-2);
    }
    .blocks {
      width: 100%;
      max-width: 320px;
    }
    .blocks .who {
      gap: 8px;
    }
    .blocks .who ruby-skeleton {
      align-self: stretch;
    }
    .blocks ruby-skeleton[data-form='card'] {
      margin: 14px 0;
    }
  `,
})
export class FbSkeletonPage {
  protected readonly guest = GUEST;
  protected readonly reviewer = REVIEWER;
  protected readonly loading = signal(true);
  protected readonly held = signal(false);
  protected readonly delayOptions = [0, 150, 350].map((value) => ({ value, label: `${value} ms` }));
  protected readonly minOptions = [0, 400, 800].map((value) => ({ value, label: `${value} ms` }));
  protected readonly fromOptions = pickOptions<RubySkeletonFrom>([
    'top',
    'bottom',
    'left',
    'right',
    'center',
  ]);
  protected readonly delay = signal(150);
  protected readonly minDuration = signal(400);
  protected readonly from = signal<RubySkeletonFrom>('top');
  protected readonly cover = COVER_SVG;
  protected readonly chartLabels = CHART_LABELS;
  protected readonly chartSeries = CHART_SERIES;
  protected readonly usage = USAGE;

  /** Rows that do not exist yet: sample rows while the first load runs. */
  private readonly loaded = signal(false);
  protected readonly people = computed(() =>
    this.loaded()
      ? PEOPLE
      : skeletonSamples(4, { name: 'Placeholder name', role: '', seen: '00m' }),
  );
  protected readonly deploys = computed(() =>
    this.loaded()
      ? DEPLOYS
      : skeletonSamples(4, {
          name: 'service-name',
          status: 'Ready' as const,
          region: 'Somewhere',
          ms: 1000,
        }),
  );
  protected readonly regions = computed(() =>
    this.loaded()
      ? REGIONS
      : skeletonSamples(3, (i) => ({
          value: `r${i}`,
          label: 'Region name',
          hint: 'zone-name',
          icon: rubyServer,
        })),
  );

  protected readonly stats = [
    { label: 'Visitors', value: 12480, trend: 0.12 },
    { label: 'Signups', value: 1204, trend: 0.04 },
  ];
  protected readonly columns: Array<RubyColumn<Deploy>> = [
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

  protected tone(row: Deploy): 'success' | 'warning' | 'danger' {
    if (row.status === 'Ready') {
      return 'success';
    }
    return row.status === 'Building' ? 'warning' : 'danger';
  }

  private fetch(): void {
    this.timer = setTimeout(() => {
      this.loaded.set(true);
      this.loading.set(false);
    }, FETCH_MS);
  }
}
