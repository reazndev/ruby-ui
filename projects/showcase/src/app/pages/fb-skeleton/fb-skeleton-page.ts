import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCell, RubyCodeBlock, RubyColumn, RubyTable } from '@reazndev/ruby-ui/data';
import {
  RubyAvatar,
  RubyAvatarGroup,
  RubyAvatarPerson,
  RubyDescriptionList,
  RubyList,
  RubyListItem,
} from '@reazndev/ruby-ui/display';
import {
  RubyAutoSkeleton,
  RubySkeleton,
  RubySkeletonFrom,
  RubyStatusDot,
  skeletonSamples,
} from '@reazndev/ruby-ui/feedback';
import {
  rubyGlobe,
  rubyServer,
  rubyShield,
} from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubyImage } from '@reazndev/ruby-ui/media';
import { RubyOptionContent, RubyOptionList, RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { ScStat } from '../blocks/stat';
import { GUEST, REVIEWER, TEAM } from '../demo-people';
import { pickOptions } from '../pixel-shared/pixel-shared';
import { SC_KIT } from '../../kit/kit';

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

const REGIONS: RubyPickOption<string>[] = [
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

const html = (title: string, code: string) => ({ title, filename: `${title.toLowerCase().replace(/ /g, '-')}.html`, lang: 'html' as const, code });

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
  template: `
    <sc-page title="Skeleton" lede="Loading content draws itself as bones of its own size and corners, so nothing moves when the data lands.">
      <sc-section title="Auto skeleton">
        <div class="grid">
          <ruby-card class="profile" [rubySkeleton]="loading()">
            <div class="head">
              <ruby-avatar [name]="reviewer.name" [size]="44" status="online" />
              <div class="who">
                <b>{{ reviewer.name }}</b>
                <small>Design engineer, Ruby Labs</small>
              </div>
            </div>
            <p>Ships the shape engine and keeps the motion rules honest. Lives in Lisbon.</p>
            <div class="actions">
              <button rubyButton size="sm" variant="primary">Follow</button>
              <button rubyButton size="sm">Message</button>
            </div>
          </ruby-card>

          <div class="stats">
            @for (s of stats; track s.label) {
              <ruby-card [rubySkeleton]="loading()">
                <app-stat [label]="s.label" [value]="s.value" [trend]="s.trend" />
              </ruby-card>
            }
          </div>

          <ruby-card class="team">
            <span class="title" rubySkeletonSkip>Team</span>
            <ruby-list [rubySkeleton]="loading()">
              @for (p of people(); track $index) {
                <div rubyListItem role="listitem">
                  <ruby-avatar rubyLead [name]="p.name" [size]="28" />
                  {{ p.name }}
                  <span rubyMeta>{{ p.seen }}</span>
                </div>
              }
            </ruby-list>
          </ruby-card>

          <ruby-card class="crew">
            <div class="avatars" [rubySkeleton]="loading()">
              <ruby-avatar-group [people]="people()" [total]="12" [size]="32" />
              <span>{{ reviewer.first }}, {{ guest.first }} and 10 others are viewing</span>
            </div>
          </ruby-card>

          <ruby-description-list class="details" [rubySkeleton]="loading()">
            <div><dt>Plan</dt><dd>Pro</dd></div>
            <div><dt>Seats</dt><dd>12 / 20</dd></div>
            <div><dt>Region</dt><dd>eu-central-1</dd></div>
          </ruby-description-list>

          <ruby-card class="media-card" [rubySkeleton]="loading()">
            <ruby-image
              [src]="cover"
              alt="Abstract ruby landscape"
              ratio="16/9"
              [lazy]="false" />
            <div class="media-meta">
              <b>Release 2.4</b>
              <small>Auto skeleton and ring-cut bones</small>
            </div>
          </ruby-card>
        </div>

        <div class="grid wide">
          <ruby-card class="chart-card" [rubySkeleton]="loading()">
            <span class="title" rubySkeletonSkip>Requests</span>
            <ruby-line-chart
              class="chart"
              [labels]="chartLabels"
              [series]="chartSeries"
              aria-label="Requests per day" />
          </ruby-card>

          <ruby-card class="options-card">
            <span class="title" rubySkeletonSkip>Select options</span>
            <ruby-option-list [rubySkeleton]="loading()">
              @for (o of regions(); track o.value) {
                <div class="ruby-option" role="option" [attr.aria-selected]="o.value === 'fra'">
                  <ruby-option-content [option]="o" [selected]="o.value === 'fra'" />
                </div>
              }
            </ruby-option-list>
          </ruby-card>

          <ruby-card class="type-card" [rubySkeleton]="loading()">
            <span class="t-36">36px Display</span>
            <span class="t-24">24px Heading</span>
            <span class="t-16">16px Lead line</span>
            <span class="t-13">13px Body copy that wraps to show bar width</span>
            <span class="t-11">11px Caption</span>
          </ruby-card>
        </div>

        <ruby-table
          class="deploys"
          [data]="deploys()"
          [columns]="columns"
          [loading]="loading()">
          <ng-template rubyCell="status" let-row>
            <span class="status"><ruby-status-dot [status]="tone(row)" />{{ row.status }}</span>
          </ng-template>
        </ruby-table>
      </sc-section>

      <sc-section title="Usage">
        <ng-container *rubyLazy>
          <div class="usage">
            @for (u of usage; track u.title) {
              <div class="usage-item">
                <h3>{{ u.title }}</h3>
                <ruby-code-block
                  [lang]="u.lang"
                  [filename]="u.filename"
                  [code]="u.code"
                  [lineNumbers]="false" />
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Blocks placed by hand">
        <ng-container *rubyLazy>
          <ruby-card class="blocks">
            <div class="head">
              <ruby-skeleton shape="circle" />
              <div class="who">
                <ruby-skeleton style="width: 55%" />
                <ruby-skeleton style="width: 80%; height: 10px" />
              </div>
            </div>
            <ruby-skeleton shape="card" style="height: 88px; border-radius: min(var(--r-card), 14px)" />
            <ruby-skeleton shape="pill" />
          </ruby-card>
        </ng-container>
      </sc-section>
      <sc-section title="Playground" [values]="{ held: held(), delay: delay(), minDuration: minDuration(), from: from() }">
        <div *rubyLazy class="controls">
          <ruby-switch [(checked)]="held">Loading</ruby-switch>
          <label class="ctrl">Delay <ruby-select
            [options]="delayOptions"
            [value]="delay()"
            (valueChange)="delay.set($event ?? 150)"
            aria-label="Delay" /></label>
          <label class="ctrl">Min duration <ruby-select
            [options]="minOptions"
            [value]="minDuration()"
            (valueChange)="minDuration.set($event ?? 400)"
            aria-label="Minimum duration" /></label>
          <label class="ctrl">From <ruby-select
            [options]="fromOptions"
            [value]="from()"
            (valueChange)="from.set($event ?? 'top')"
            aria-label="Reveal direction" /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-card
            class="blocks"
            [rubySkeleton]="held()"
            [rubySkeletonDelay]="delay()"
            [rubySkeletonMinDuration]="minDuration()"
            [rubySkeletonFrom]="from()">
            <div class="head">
              <ruby-avatar [name]="reviewer.name" [size]="44" status="online" />
              <div class="who">
                <b>{{ reviewer.name }}</b>
                <small>Design engineer, Ruby Labs</small>
              </div>
            </div>
            <p class="bio">Ships the shape engine and keeps the motion rules honest.</p>
            <button rubyButton size="sm" variant="primary">Follow</button>
          </ruby-card>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .bio { margin: 14px 0; font-size: 14px; line-height: 1.5; color: var(--fg-2); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px; width: 100%; align-items: start; }
    .head { display: flex; align-items: center; gap: 12px; width: 100%; }
    .who { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; flex: 1; min-width: 0; }
    .who b { font-size: 15px; }
    .who small { font-size: 13px; color: var(--fg-2); }
    .profile p { margin: 14px 0; font-size: 14px; line-height: 1.5; color: var(--fg-2); }
    .actions { display: flex; gap: 8px; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
    .stats app-stat { --stat-size: 28px; }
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
    .blocks .who ruby-skeleton { align-self: stretch; }
    .blocks ruby-skeleton[data-form='card'] { margin: 14px 0; }
  `,
})
export class FbSkeletonPage {
  protected readonly guest = GUEST;
  protected readonly reviewer = REVIEWER;
  protected readonly loading = signal(true);
  protected readonly held = signal(false);
  protected readonly delayOptions = [0, 150, 350].map((value) => ({ value, label: `${value} ms` }));
  protected readonly minOptions = [0, 400, 800].map((value) => ({ value, label: `${value} ms` }));
  protected readonly fromOptions = pickOptions<RubySkeletonFrom>(['top', 'bottom', 'left', 'right', 'center']);
  protected readonly delay = signal(150);
  protected readonly minDuration = signal(400);
  protected readonly from = signal<RubySkeletonFrom>('top');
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
    this.loaded() ? REGIONS : skeletonSamples(3, (i) => ({ value: `r${i}`, label: 'Region name', hint: 'zone-name', icon: rubyServer })),
  );

  protected readonly stats = [
    { label: 'Visitors', value: 12480, trend: 0.12 },
    { label: 'Signups', value: 1204, trend: 0.04 },
  ];
  protected readonly columns: RubyColumn<Deploy>[] = [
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

  protected tone(row: Deploy) {
    return row.status === 'Ready' ? 'success' : row.status === 'Building' ? 'warning' : 'danger';
  }

  private fetch(): void {
    this.timer = setTimeout(() => {
      this.loaded.set(true);
      this.loading.set(false);
    }, FETCH_MS);
  }
}
