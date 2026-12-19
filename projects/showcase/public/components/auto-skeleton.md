---
name: Auto skeleton
group: Feedback and status
classes: [RubyAutoSkeleton]
selectors: [[rubySkeleton]]
showcase: /skeleton
summary: A directive that turns real loading content into its own skeleton, drawing bones over each line, image and control; use it as the default loading state for any region that loads data
layer: -1 (the bones; the host paints nothing)
related: [skeleton, spinner, list, table, card-and-notch-card, line-chart]
---

# Auto skeleton

## Example structure

```text
div
  ruby-card rubySkeleton
    div
      ruby-avatar
      div
        b
        small
    p
    div
      button rubyButton
      button rubyButton
  div
    ruby-card rubySkeleton
      app-stat
  ruby-card
    span rubySkeletonSkip
    ruby-list rubySkeleton
      div rubyListItem
        ruby-avatar rubyLead
        span rubyMeta
  ruby-card
    div rubySkeleton
      ruby-avatar-group
      span
  ruby-description-list rubySkeleton
    div
      dt
      dd
    div
      dt
      dd
    div
      dt
      dd
  ruby-card rubySkeleton
    ruby-image
    div
      b
      small
div
  ruby-card rubySkeleton
    span rubySkeletonSkip
    ruby-line-chart
  ruby-card
    span rubySkeletonSkip
    ruby-option-list rubySkeleton
      div
        ruby-option-content
  ruby-card rubySkeleton
    span
    span
    span
    span
    span
ruby-table
  span
    ruby-status-dot
```

Put `[rubySkeleton]` on the element that loads. While it is true, the content keeps its layout, invisible,
and each line of text, image, icon and control becomes a bone of the same size and corners. When it
turns false, the bones dissolve and the content sharpens in.

## Use it when / not when

- Any region that loads data: cards, lists, tables, charts, pickers and settings. This is the default
  loading state.
- A single button or field waiting for a request: [spinner](spinner.md), or `loading` on a button.
- Markup that does not exist yet: [skeleton](skeleton.md) places blocks by hand.
- A chart with no data yet: it has its own `state="loading"` (see [line-chart](line-chart.md)). Put
  `rubySkeleton` around a card that holds a chart and other content.

## Quick start

```ts
import { signal, computed } from '@angular/core';
import { RubyAutoSkeleton, skeletonSamples } from '@reazndev/ruby-ui/feedback';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyAutoSkeleton, RubyCardImports]

data = signal<{ name: string; role: string }[] | null>(null);
loading = computed(() => this.data() === null);
people = computed(() => this.data() ?? skeletonSamples(4, { name: 'Placeholder name', role: 'Role' }));
```

```html
<ruby-card [rubySkeleton]="loading()">
  @for (p of people(); track $index) {
    <div><b>{{ p.name }}</b> {{ p.role }}</div>
  }
</ruby-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubySkeleton]` as rubySkeleton | `rubySkeleton: boolean = false`<br>`rubySkeletonDelay: number = 150`<br>`rubySkeletonMinDuration: number = 400`<br>`rubySkeletonFrom: 'top' \| 'bottom' \| 'left' \| 'right' \| 'center' = 'top'` |
<!-- api:end -->

## Options

| Input | Default | What it does |
|---|---|---|
| `rubySkeleton` | `false` | Loading flag. While true, the region shows bones |
| `rubySkeletonDelay` | `150` | Milliseconds before bones show, so fast loads never flash |
| `rubySkeletonMinDuration` | `400` | Milliseconds bones stay once shown, so they never blink |
| `rubySkeletonFrom` | `'top'` | Side the content reveals from (`'top' \| 'bottom' \| 'left' \| 'right' \| 'center'`) |

Attributes used inside the region:

- `rubySkeletonSkip`: the element stays as it is while loading (titles, filters, always-on controls).
- `rubyBone="50%"`: draw the whole element as one bone with that corner radius.

`skeletonSamples(count, sample)` lays out rows before data arrives. Each sample's text sets the
length of its bar. Pass a function to vary each sample.

## Patterns

```ts
import { RubyListImports } from '@reazndev/ruby-ui/display';
// imports: [RubyListImports]
```

```html
<!-- Title stays visible, the rows become bones -->
<ruby-card [rubySkeleton]="loading()">
  <span class="title" rubySkeletonSkip>Requests</span>
  <ruby-list>
    @for (r of people(); track $index) { <span>{{ r.name }}</span> }
  </ruby-list>
</ruby-card>

<!-- One bone for an element with its own radius -->
<div rubyBone="50%" class="avatar-slot">…</div>

```

## Design advice

- Render the real structure with sample data while loading. The layout comes from the samples, so
  they should have text of about the same length as the real data.
- Keep filters, tabs and headings outside the bones with `rubySkeletonSkip`. The user can still reach them.
- Put the directive on the region that shows the data, not on the whole page.
- Keep the default delay and minimum duration. They make fast and slow loads look equally calm.
- Use it on every region that can load, so a loading page looks consistent.

## Accessibility and motion

- A button marked `rubySkeletonSkip` stays visible and accepts clicks and keyboard focus during loading.
- The region gets `aria-busy="true"` while loading. The sample content is inert and out of the tab
  order, and the bones are hidden from assistive tech.
- Announce the result when it matters (a toast, or a live region), since bones say nothing aloud.
- Reloads with data on screen fade the bones in over the content. Ending the load makes the bones
  dissolve from the `rubySkeletonFrom` side (top by default, or out from `center`) while the content
  sharpens in. A single light sweep crosses all bones; it holds still at Instant.

## Gotchas

- On the first load, sample text is hidden during the delay, so a load that ends within 150 ms
  never shows bones at all.
- Later loads keep the existing content on screen until the delay elapses, then dim.
- The bones are portaled to `document.body`. Stacking follows the host, and the host's `:last-child`
  rules are unaffected.
- Bones take their size from the rendered sample. Samples with no text or no size give no bones.

## Complete example

```ts
import {
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  ChangeDetectionStrategy,
  input,
  LOCALE_ID,
  ViewEncapsulation,
} from '@angular/core';
import { RubyTableImports, RubyAutoSkeleton, type RubyColumn } from '@reazndev/ruby-ui/data';
import {
  RubyListImports,
  RubyAvatarGroup,
  RubyAvatar,
  RubyDescriptionList,
  type RubyAvatarPerson,
  RubyProgress,
} from '@reazndev/ruby-ui/display';
import { RubyOptionListImports, type RubyPickOption } from '@reazndev/ruby-ui/pickers';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import { RubyStatusDot, skeletonSamples } from '@reazndev/ruby-ui/feedback';
import { RubyImage } from '@reazndev/ruby-ui/media';
import {
  rubyGlobe,
  rubyServer,
  rubyShield,
  rubyArrowUpRight,
  RubyIcon,
} from '@reazndev/ruby-ui/icons';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';

const PERCENT: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 1 };

@Component({
  selector: 'app-stat',
  imports: [RubySlidingNumber, RubyIcon, RubyProgress],
  template: `
    @if (label()) {
      <span class="app-stat-label">{{ label() }}</span>
    }
    <ruby-sliding-number
      class="app-stat-value"
      [value]="value()"
      [format]="format()"
      [locale]="locale()"
    />
    @if (trend() !== undefined) {
      <span
        class="app-stat-trend"
        [attr.data-good]="good()"
        [attr.data-dir]="direction()">
        <ruby-icon [icon]="arrow" />
        <ruby-sliding-number
          [value]="magnitude()"
          [format]="percent"
          [locale]="locale()" />
      </span>
    }
    @if (goal() !== undefined) {
      <ruby-progress
        class="app-stat-goal"
        [value]="value()"
        [max]="goal()!"
        aria-label="Goal" />
      <span class="app-stat-goal-label">Goal {{ goalText() }}</span>
    }
    <ng-content />
  `,
  host: { class: 'app-stat' },
  styles: `
    .app-stat {
      display: grid;
      gap: 2px;
      justify-items: start;
      min-width: 0;
    }
    .app-stat-label {
      font-size: 13px;
      color: var(--fg-2);
    }
    .app-stat-value {
      font-size: var(--stat-size, 36px);
      font-weight: 650;
      letter-spacing: -0.03em;
      line-height: 1.15;
      color: var(--fg);
    }
    .app-stat-trend {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--fg-3);
    }
    .app-stat-trend[data-good='true'] {
      color: var(--success-fg);
    }
    .app-stat-trend[data-good='false'] {
      color: var(--danger-fg);
    }
    .app-stat-trend ruby-icon {
      transition: rotate var(--t-morph) var(--ease-spring);
    }
    .app-stat-trend[data-dir='down'] ruby-icon {
      rotate: 90deg;
    }
    .app-stat-goal {
      justify-self: stretch;
      margin-top: 12px;
    }
    .app-stat-goal-label {
      margin-top: 6px;
      font-size: 12px;
      color: var(--fg-3);
      font-variant-numeric: tabular-nums;
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScStat {
  readonly label = input<string>();
  readonly value = input.required<number>();
  readonly format = input<Intl.NumberFormatOptions>();
  readonly trend = input<number>();
  readonly goal = input<number>();
  readonly goodWhen = input<'up' | 'down'>('up');
  readonly locale = input<string>(inject(LOCALE_ID));

  protected readonly arrow = rubyArrowUpRight;
  protected readonly percent = PERCENT;
  protected readonly direction = computed(() => ((this.trend() ?? 0) < 0 ? 'down' : 'up'));
  protected readonly magnitude = computed(() => Math.abs(this.trend() ?? 0));
  protected readonly goalText = computed(() =>
    new Intl.NumberFormat(this.locale(), this.format()).format(this.goal() ?? 0),
  );
  protected readonly good = computed(() =>
    (this.trend() ?? 0) !== 0 ? this.direction() === this.goodWhen() : null,
  );
}

function person(first: string, last: string) {
  const id = first.toLowerCase();
  return {
    id,
    first,
    name: `${first} ${last}`,
    initials: first[0] + last[0],
    email: `${id}@ruby.dev`,
  };
}

const GUEST = person('Jim', 'Bowman');

const REVIEWER = person('Deniz', 'Wiker');

const OWNER = person('Tess', 'Ruby');

const TEAM = [
  OWNER,
  REVIEWER,
  GUEST,
  person('Luisa', 'Vargas'),
  person('Simon', 'Liu'),
  person('Nachiket', 'Holla'),
  person('Elli', 'Ramo'),
  person('Rasmus', 'Kristensen'),
  person('Koray', 'Çörekçi'),
  person('Florence', 'Lam'),
  person('Montserrat', 'Garrido'),
  person('Toivo', 'Laitinen'),
  person('Afet', 'Demirbaş'),
  person('Darpan', 'Fernandes'),
  person('Jade', 'Lucas'),
];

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

const COVER_SVG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a50f18"/><stop offset="55%" stop-color="#451220"/><stop offset="100%" stop-color="#14151a"/></linearGradient></defs><rect width="560" height="400" fill="url(#g)"/><circle cx="420" cy="120" r="88" fill="#ffffff" fill-opacity="0.12"/><path d="M0 320 Q160 220 320 290 T560 240 L560 400 L0 400 Z" fill="#0f1011" fill-opacity="0.45"/></svg>`,
  );

const FETCH_MS = 1600;

@Component({
  selector: 'app-example',
  imports: [
    RubyTableImports,
    RubyListImports,
    RubyOptionListImports,
    RubyButtonImports,
    RubyCardImports,
    RubyLineChart,
    RubyAvatarGroup,
    RubyAvatar,
    RubyDescriptionList,
    RubyAutoSkeleton,
    RubyStatusDot,
    RubyImage,
    ScStat,
  ],
  templateUrl: './example.html',
})
export class Example {
  protected readonly guest = GUEST;
  protected readonly reviewer = REVIEWER;
  protected readonly loading = signal(true);
  protected readonly cover = COVER_SVG;
  protected readonly chartLabels = CHART_LABELS;
  protected readonly chartSeries = CHART_SERIES;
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
```

```html
<div class="grid">
  <ruby-card
    class="profile"
    [rubySkeleton]="loading()"
  >
    <div class="head">
      <ruby-avatar
        [name]="reviewer.name"
        [size]="44"
        status="online"
      />
      <div class="who">
        <b>{{ reviewer.name }}</b>
        <small>Design engineer, Ruby Labs</small>
      </div>
    </div>
    <p>Ships the shape engine and keeps the motion rules honest. Lives in Lisbon.</p>
    <div class="actions">
      <button
        rubyButton
        size="sm"
        variant="primary"
        >Follow</button
      >
      <button
        rubyButton
        size="sm"
        >Message</button
      >
    </div>
  </ruby-card>

  <div class="stats">
    @for (s of stats; track s.label) {
      <ruby-card [rubySkeleton]="loading()">
        <app-stat
          [label]="s.label"
          [value]="s.value"
          [trend]="s.trend"
        />
      </ruby-card>
    }
  </div>

  <ruby-card class="team">
    <span
      class="title"
      rubySkeletonSkip
      >Team</span
    >
    <ruby-list [rubySkeleton]="loading()">
      @for (p of people(); track $index) {
        <div
          rubyListItem
          role="listitem"
        >
          <ruby-avatar
            rubyLead
            [name]="p.name"
            [size]="28"
          />
          {{ p.name }}
          <span rubyMeta>{{ p.seen }}</span>
        </div>
      }
    </ruby-list>
  </ruby-card>

  <ruby-card class="crew">
    <div
      class="avatars"
      [rubySkeleton]="loading()"
    >
      <ruby-avatar-group
        [people]="people()"
        [total]="12"
        [size]="32"
      />
      <span>{{ reviewer.first }}, {{ guest.first }} and 10 others are viewing</span>
    </div>
  </ruby-card>

  <ruby-description-list
    class="details"
    [rubySkeleton]="loading()"
  >
    <div><dt>Plan</dt><dd>Pro</dd></div>
    <div><dt>Seats</dt><dd>12 / 20</dd></div>
    <div><dt>Region</dt><dd>eu-central-1</dd></div>
  </ruby-description-list>

  <ruby-card
    class="media-card"
    [rubySkeleton]="loading()"
  >
    <ruby-image
      [src]="cover"
      alt="Abstract ruby landscape"
      ratio="16/9"
      [lazy]="false"
    />
    <div class="media-meta">
      <b>Release 2.4</b>
      <small>Auto skeleton and ring-cut bones</small>
    </div>
  </ruby-card>
</div>

<div class="grid wide">
  <ruby-card
    class="chart-card"
    [rubySkeleton]="loading()"
  >
    <span
      class="title"
      rubySkeletonSkip
      >Requests</span
    >
    <ruby-line-chart
      class="chart"
      [labels]="chartLabels"
      [series]="chartSeries"
      aria-label="Requests per day"
    />
  </ruby-card>

  <ruby-card class="options-card">
    <span
      class="title"
      rubySkeletonSkip
      >Select options</span
    >
    <ruby-option-list [rubySkeleton]="loading()">
      @for (o of regions(); track o.value) {
        <div
          class="ruby-option"
          role="option"
          [attr.aria-selected]="o.value === 'fra'"
        >
          <ruby-option-content
            [option]="o"
            [selected]="o.value === 'fra'"
          />
        </div>
      }
    </ruby-option-list>
  </ruby-card>

  <ruby-card
    class="type-card"
    [rubySkeleton]="loading()"
  >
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
  [loading]="loading()"
>
  <ng-template
    rubyCell="status"
    let-row
  >
    <span class="status"><ruby-status-dot [status]="tone(row)" />{{ row.status }}</span>
  </ng-template>
</ruby-table>
```
