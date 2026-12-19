---
name: Option list (internal parts)
group: Pickers
classes: [RubyOptionList, RubyOptionContent, RubyOptionEmpty, RubySegments, RubyRangeBand, RubyPickFloat, RubyCalendarMonth, RubyCalendarRow]
selectors: [ruby-option-list, ruby-option-content, ruby-option-empty, ruby-segments, ruby-range-band, [rubyPickFloat], ruby-calendar-month, [rubyCalendarRow]]
showcase: /skeleton
summary: The shared list body, option row and segment parts behind the pickers; reach for them only when building a new picker on an ng-primitives primitive
layer: none (the highlight is a sunken pill with `look="thumb"`, the host sets the rest)
related: [listbox, select, autocomplete, combobox, time-field, calendar]
---

# Option list (internal parts)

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

The building blocks the pickers share: the option list with its pointer-following highlight, the
option row, the empty line, the segmented fields and the calendar month. Use the pickers first; these
are for a new picker.

## Use it when / not when

- Use it only when no picker fits and you build one on an ng-primitives listbox, select or combobox.
- A ready list: [listbox](listbox.md), [select](select.md) or [combobox](combobox.md).
- For rows that navigate or run actions, use [List](list.md).
- A date or time: [date-picker](date-picker.md), [time-field](time-field.md).

## Quick start

A custom select body. The primitive owns the keyboard and the active option; the list shows it and
asks the primitive to activate what the pointer is over.

```ts
import { RubyOptionListImports, RubyPickOption } from '@reazndev/ruby-ui/pickers';
import { input } from '@angular/core';
import { NgpSelectOption, injectSelectState } from 'ng-primitives/select';
// imports: [RubyOptionListImports, NgpSelectOption]

readonly state = injectSelectState<string>();
readonly options = input.required<readonly RubyPickOption<string>[]>();
readonly value = input<string>();

activate(id: string) {
  this.state().activeDescendantManager.activateById(id, { origin: 'pointer', scroll: false });
}
```

```html
<ruby-option-list [active]="state().activeDescendantManager.id()" (activate)="activate($event)">
  @for (o of options(); track o.value) {
    <div class="ruby-option" ngpSelectOption [ngpSelectOptionValue]="o.value">
      <ruby-option-content [option]="o" [selected]="o.value === value()" />
    </div>
  } @empty {
    <ruby-option-empty />
  }
</ruby-option-list>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-option-list` (RubyOptionList) | `active: string \| null \| undefined = null`<br>`look: 'pill' \| 'thumb' = 'pill'`<br>`multiple: boolean = false`<br>`quiet: boolean = false`<br>`rest: string \| null = null`<br>`(activate): string` |
| `ruby-option-content` (RubyOptionContent) | `row: RubyOptionTemplate = –`<br>`option: RubyPickOption<unknown> = required`<br>`selected: boolean = false`<br>`query: string = ''` |
| `ruby-option-empty` (RubyOptionEmpty) | `text: string \| null = null` |
| `ruby-segments` (RubySegments) | `specs: readonly RubySegmentSpec[] = required`<br>`[(values)]: Array<number \| null> = required`<br>`look: 'tint' \| 'thumb' = 'tint'`<br>`disabled: boolean = false` |
| `ruby-range-band` (RubyRangeBand) | `rows: readonly RubyRangeRow[] = required` |
| `[rubyPickFloat]` (RubyPickFloat) | `rubyPickFloat: HTMLElement \| null \| undefined = null` |
| `ruby-calendar-month` (RubyCalendarMonth) | `view: 'month' \| 'week' = 'month'`<br>`autofocus: boolean = false` |
| `[rubyCalendarRow]` (RubyCalendarRow) | – |
<!-- api:end -->

## Options

- `ruby-option-list` `look`: `pill` (default) is a soft fill, for menus and popovers; `thumb` is a sunken
  pill.
- `ruby-option-list` `multiple`: adjacent picks share a sunken fill with `thumb` or a tint
  with `pill`.
- `ruby-option-list` `quiet`: hides the highlight until the pointer is inside. Pass `!focused` for a
  list in the page; a popup is always engaged.
- `ruby-option-list` `rest`: the option the highlight rests on while the list is quiet.
- `ruby-option-content` shows no check or box. A selected option's label turns bold; in a `multiple`
  list its row is tinted too, so nothing appears or shifts when the selection changes. `query` bolds
  the matching letters of the label.
- `ruby-segments` `look`: `tint` (focused segment gets the selected tint) or `thumb` (a quiet thumb slides
  to the focused segment). It is two-way bound through `values`.

## Patterns

Pass `text` to `ruby-option-empty` to replace the default “No results” message.

```html
<!-- A list in the page: quiet until the pointer or focus is in it -->
<ruby-option-list [quiet]="!focused()" [active]="active()" (activate)="activate($event)">…</ruby-option-list>

<!-- Several picks: picked rows are tinted -->
<ruby-option-list multiple [active]="active()" (activate)="activate($event)">
  <div ngpComboboxOption …><ruby-option-content [option]="o" [selected]="picked.includes(o.value)" /></div>
</ruby-option-list>
```

## Design advice

- The row centres the label and hint alongside the icon. Keep both to one line.
- Keep one highlight per list. Do not add per-row fills on top of it; for several picks, use
  `multiple`.
- Do not add a check or box to show the pick. The bold label, and the tint in a `multiple` list,
  show it without moving anything.
- Do not style the highlight yourself. It follows the pointer; a custom fill fights that.

## Accessibility and motion

- The primitive owns the keyboard, the active option and `role="option"`. Do not add key handlers to
  the list.
- A press in a gap between rows does not move focus out of the list.
- The highlight slides to the active option and follows the pointer to the nearest row, so the
  gaps between rows are never dead.
- Near the edge the list scrolls the active option clear of the fade, but not while the pointer
  is moving.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-option-list-row-height` | Minimum height of an option row | `--h-row` (32px) |
| `--ruby-option-list-row-radius` | Corner radius of the rows and the highlight | `--row-r` (10px) |
| `--ruby-option-list-panel-padding` | Padding of the select, combobox and multi-select panel | 4px |
| `--ruby-option-list-panel-radius` | Corner radius of that panel; the G2 shape follows it | `--r-float` (14px) |

Set them on one element, a container or `:root`. The select, combobox and multi-select panels open
in an overlay, so set them on `:root` for those. See [Restyling](../restyling.md).

## Gotchas

- Custom row templates use `RubyOptionTemplate` from `@reazndev/ruby-ui/pickers`. See [Select](select.md#grouped-options-and-custom-rows).

- Rows must carry the primitive's option directive (`ngpSelectOption`, `ngpListboxOption` or
  `ngpComboboxOption`). A row without `role="option"` gets no pointer following.
- The `rubySkeleton` demo on the showcase adds `role="option"` by hand. Real pickers get it from
  ng-primitives; a `loading` input on the picker is the supported skeleton.
- `rubyPickFloat` turns a picker's dropdown into the well that slides out from under its trigger.
  It needs `cupShape` and `rubyLayer="-2"` on the `.ruby-pick-surface` inside, and the picker's
  primitive must use `PICK_OFFSET` (select config) or `RUBY_COMBO_PROVIDERS` (combobox config), so
  the well's edge sits on the trigger's centre line. Reserve the overlap and row padding before
  the overlay measures the list, even before the shape SVGs appear.
  The list can flip above or below the field. When you zoom in and pan, the list moves
  with the field, even if part of it goes off screen.
- Not exported from the package index: `rubyPickFloat` (`RubyPickFloat`) and `ruby-range-band`. Use them
  only inside the library.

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
