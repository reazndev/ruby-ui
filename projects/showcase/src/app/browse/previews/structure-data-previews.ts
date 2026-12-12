import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChildren } from '@angular/core';
import {
  RuBadge,
  RuCard,
  RuCell,
  RuChip,
  RuCodeBlock,
  RuColumn,
  RuDiffLayout,
  RuDiffView,
  RuIcon,
  RuMeta,
  RuMetaItem,
  RuMeter,
  RuRoster,
  RuSort,
  RuSparkline,
  RuStat,
  RuStatusDot,
  RuTable,
  RuTimeline,
  RuTimelineItem,
  RuTone,
  ruBell,
  ruClock,
  ruGitBranch,
  ruMessageSquare,
  ruZap,
  ruUser,
} from '@reazndev/ruby-ui';
import { GUEST, REVIEWER, TEAM } from '../../pages/demo-people';
import { previewLoop, typing } from '../preview';

/** The pointer moves along the team: the ruby dot springs to each face and the name rolls. */
@Component({
  selector: 'sc-roster-preview',
  imports: [RuRoster],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-roster [people]="team" label="Team" />`,
})
export class RosterPreview {
  protected readonly team = TEAM.slice(0, 4);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    // The roster answers the pointer only; a pointer event on its row, not bubbling, stands in for one.
    const point = (i: number | null) => () => {
      const row = this.host.querySelector<HTMLElement>('.row');
      const item = this.host.querySelectorAll<HTMLElement>('.item')[i ?? -1];
      if (!row) return;
      if (!item) {
        row.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
        return;
      }
      const r = item.getBoundingClientRect();
      row.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
      return 1500;
    };
    previewLoop([point(null), point(0), point(1), point(3), point(2)]);
  }
}

/** Counts roll up past the cap; the status badges stay put beside them. */
@Component({
  selector: 'sc-badge-preview',
  imports: [RuBadge, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="bell"><ru-icon [icon]="bell" /><ru-badge class="on-icon" tone="accent" [count]="count()" /></span>
    <div class="row">
      @for (t of tones; track t.tone) {
        <ru-badge [tone]="t.tone" [count]="count()" />
      }
    </div>
    <div class="row">
      @for (t of tones; track t.tone) {
        <ru-badge [tone]="t.tone">{{ t.label }}</ru-badge>
      }
    </div>
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 14px; }
    .row { display: flex; gap: 6px; }
    .bell { position: relative; display: inline-grid; place-items: center; width: 36px; height: 36px; font-size: 22px; color: var(--fg-2); }
    .on-icon { position: absolute; top: -2px; left: 18px; }
  `,
})
export class BadgePreview {
  protected readonly bell = ruBell;
  protected readonly tones: { tone: RuTone; label: string }[] = [
    { tone: 'neutral', label: 'Draft' },
    { tone: 'success', label: 'Live' },
    { tone: 'danger', label: 'Failed' },
  ];
  protected readonly count = signal(3);

  constructor() {
    previewLoop([3, 4, 12, 98, 100].map((n) => () => this.count.set(n)));
  }
}

/** Removable chips play out one by one before they leave, then the set comes back. */
@Component({
  selector: 'sc-chip-preview',
  imports: [RuChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (t of tags(); track t.label) {
      <ru-chip [tone]="t.tone" removable [removeLabel]="'Remove ' + t.label" (removed)="drop(t.label)">{{ t.label }}</ru-chip>
    }
  `,
  styles: ':host { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 6px; width: min(100%, 230px); min-height: 72px; }',
})
export class ChipPreview {
  private readonly all: { label: string; tone: RuTone }[] = [
    { label: 'Design', tone: 'neutral' },
    { label: 'Motion', tone: 'accent' },
    { label: 'Shipped', tone: 'success' },
    { label: 'Review', tone: 'warning' },
    { label: 'Docs', tone: 'info' },
  ];
  protected readonly tags = signal(this.all);
  private readonly chips = viewChildren(RuChip);

  constructor() {
    const remove = (label: string) => () => this.chips()[this.tags().findIndex((t) => t.label === label)]?.remove();
    previewLoop([() => this.tags.set(this.all), remove('Motion'), remove('Review'), remove('Design')]);
  }

  protected drop(label: string): void {
    this.tags.update((tags) => tags.filter((t) => t.label !== label));
  }
}

/** Revenue rolls to each new total and the trend flips between up and down. */
@Component({
  selector: 'sc-stat-preview',
  imports: [RuCard, RuStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-card>
      <ru-stat label="Revenue" [value]="now().value" [format]="eur" [trend]="now().trend" />
    </ru-card>
  `,
  styles: ':host { width: min(100%, 230px); }',
})
export class StatPreview {
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 };
  private readonly states = [
    { value: 48210, trend: 0.124 },
    { value: 51980, trend: 0.078 },
    { value: 46300, trend: -0.031 },
  ];
  protected readonly now = signal(this.states[0]);

  constructor() {
    previewLoop(this.states.map((s) => () => this.now.set(s)));
  }
}

/** Storage fills up; the bar and the half gauge turn amber at 75% and red at 90%. */
@Component({
  selector: 'sc-meter-preview',
  imports: [RuMeter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="quota">
      <div class="head"><span>Storage</span><span class="s">{{ used() }} of 20 GB</span></div>
      <ru-meter [value]="used()" [max]="20" [warn]="15" [danger]="18" aria-label="Storage" />
    </div>
    <ru-meter variant="gauge" [value]="used()" [max]="20" [warn]="15" [danger]="18" aria-label="Storage gauge" />
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 16px; width: min(100%, 230px); font-size: 13px; }
    .quota { display: grid; gap: 10px; width: 100%; }
    .head { display: flex; justify-content: space-between; }
    .s { color: var(--fg-2); font-variant-numeric: tabular-nums; }
  `,
})
export class MeterPreview {
  protected readonly used = signal(8);

  constructor() {
    previewLoop([8, 12, 16, 19, 10].map((v) => () => this.used.set(v)));
  }
}

/** Inline metadata led by icons, for one issue and then the next. */
@Component({
  selector: 'sc-meta-preview',
  imports: [RuMeta, RuMetaItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="t">{{ issue().title }}</span>
    <ru-meta>
      <span ruMetaItem [icon]="clock">{{ issue().when }}</span>
      <span ruMetaItem [icon]="branch">{{ issue().branch }}</span>
      <span ruMetaItem [icon]="user">{{ issue().who }}</span>
      <span ruMetaItem [icon]="message">{{ issue().comments }}</span>
    </ru-meta>
  `,
  styles: ':host { display: grid; gap: 6px; width: min(100%, 230px); font-size: 13px; } .t { font-weight: 600; }',
})
export class MetaPreview {
  protected readonly clock = ruClock;
  protected readonly branch = ruGitBranch;
  protected readonly user = ruUser;
  protected readonly message = ruMessageSquare;
  private readonly issues = [
    { title: 'Ship the notch card', when: '2h ago', branch: 'main', who: REVIEWER.first, comments: 4 },
    { title: 'Table sorting', when: 'Yesterday', branch: 'sort', who: GUEST.first, comments: 11 },
  ];
  protected readonly issue = signal(this.issues[0]);

  constructor() {
    previewLoop(this.issues.map((i) => () => this.issue.set(i)));
  }
}

interface Job {
  name: string;
  status: 'Live' | 'Building' | 'Failed';
  cost: number;
}

/** The table sorts by cost, then by name, then back to its own order; a row gets selected on the way. */
@Component({
  selector: 'sc-table-preview',
  imports: [RuTable, RuCell, RuStatusDot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-table [data]="rows" [columns]="columns" density="compact" selectable [(selection)]="picked" [(sort)]="sort">
      <ng-template ruCell="status" let-row><span class="status"><ru-status-dot [status]="tone(row)" />{{ row.status }}</span></ng-template>
    </ru-table>
  `,
  styles: `
    :host { width: min(100%, 520px); container-type: inline-size; }
    .status { display: inline-flex; align-items: center; gap: 6px; }
    @container (max-width: 270px) {
      ru-table.ru-table[data-density] { --cell-x: 4px; }
    }
  `,
})
export class TablePreview {
  protected readonly rows: Job[] = [
    { name: 'worker', status: 'Failed', cost: 7.25 },
    { name: 'api', status: 'Live', cost: 42.1 },
    { name: 'cron', status: 'Live', cost: 3.4 },
    { name: 'web', status: 'Building', cost: 18.6 },
  ];
  protected readonly columns: RuColumn<Job>[] = [
    { key: 'name', label: 'Service', sortable: true },
    { key: 'status', label: 'Status' },
    { key: 'cost', label: 'Cost', numeric: true, sortable: true },
  ];
  protected readonly sort = signal<RuSort | null>(null);
  protected readonly picked = signal<readonly Job[]>([]);

  constructor() {
    previewLoop([
      () => {
        this.sort.set(null);
        this.picked.set([]);
      },
      () => this.sort.set({ key: 'cost', dir: 'desc' }),
      () => this.picked.set([this.rows[3]]),
      () => this.sort.set({ key: 'name', dir: 'asc' }),
    ]);
  }

  protected tone(row: Job): 'success' | 'warning' | 'danger' {
    return row.status === 'Live' ? 'success' : row.status === 'Building' ? 'warning' : 'danger';
  }
}

const CLAMP_HEAD = 'function clamp(n: number, lo: number, hi: number) {\n  ';
const CLAMP_BODY = 'return Math.min(Math.max(n, lo), hi);';

/** A line types itself into the joined-tab code block, highlighted as it goes. */
@Component({
  selector: 'sc-code-preview',
  imports: [RuCodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-code-block filename="clamp.ts" [code]="code()" />`,
  styles: `
    :host { width: min(100%, 520px); container-type: inline-size; }
    @container (max-width: 440px) { ru-code-block { zoom: 0.6; } }
  `,
})
export class CodePreview {
  private readonly body = signal(CLAMP_BODY);
  protected readonly code = computed(() => `${CLAMP_HEAD}${this.body()}\n}`);

  constructor() {
    previewLoop([() => this.body.set(CLAMP_BODY), () => this.body.set(''), ...typing(CLAMP_BODY, (v) => this.body.set(v), 55)]);
  }
}

const PATCH = `@@ -1,5 +1,6 @@
-function clamp(n, lo, hi) {
-  return n;
+function clamp(n: number, lo: number, hi: number) {
+  // keep n inside [lo, hi]
+  return Math.min(Math.max(n, lo), hi);
 }`;

/**
 * The same change, unified and then side by side. Split needs 560px, more than a card, so the
 * diff lays out at 600px and is zoomed down to fit.
 */
@Component({
  selector: 'sc-diff-preview',
  imports: [RuDiffView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-diff filename="clamp.ts" [view]="view()" [diff]="patch" />`,
  styles: `
    :host { width: 100%; container-type: inline-size; }
    ru-diff { width: 600px; zoom: 0.8; }
    @container (max-width: 480px) { ru-diff { zoom: 0.52; } }
  `,
})
export class DiffPreview {
  protected readonly patch = PATCH;
  protected readonly view = signal<RuDiffLayout>('unified');

  constructor() {
    previewLoop((['unified', 'split'] as const).map((v) => () => this.view.set(v)));
  }
}

const MINUTE = 60_000;

/** Events arrive at the top, newest first, each with its icon badge. */
@Component({
  selector: 'sc-timeline-preview',
  imports: [RuTimeline, RuTimelineItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-timeline>
      @for (e of shown(); track e.text) {
        <ru-timeline-item [time]="e.at" [icon]="e.icon">{{ e.text }}</ru-timeline-item>
      }
    </ru-timeline>
  `,
  styles: ':host { width: min(100%, 240px); align-self: start; font-size: 13px; }',
})
export class TimelinePreview {
  private readonly now = Date.now();
  private readonly events = [
    { text: 'Deployed to production', icon: ruZap, at: this.now - 2 * MINUTE },
    { text: `${REVIEWER.first} approved`, icon: ruUser, at: this.now - 40 * MINUTE },
    { text: 'Branch sort pushed', icon: ruGitBranch, at: this.now - 3 * 60 * MINUTE },
    { text: `${GUEST.first} commented`, icon: ruMessageSquare, at: this.now - 26 * 60 * MINUTE },
  ];
  /** How many of the newest events have arrived; the list shows the three latest. */
  private readonly arrived = signal(1);
  protected readonly shown = computed(() => this.events.slice(this.events.length - this.arrived() - 1).slice(0, 3));

  constructor() {
    previewLoop([1, 2, 3].map((n) => () => this.arrived.set(n)));
  }
}

const SERIES = [
  [4, 6, 5, 8, 7, 9, 12, 11, 14],
  [9, 8, 10, 7, 8, 6, 7, 5, 6],
  [3, 5, 4, 6, 9, 8, 10, 13, 12],
  [12, 10, 11, 9, 7, 8, 6, 7, 5],
];

/** Each trend redraws its soft area as new numbers come in. */
@Component({
  selector: 'sc-sparkline-preview',
  imports: [RuSparkline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (s of stats(); track s.label) {
      <span class="label">{{ s.label }}</span>
      <span class="value">{{ s.value }}</span>
      <ru-sparkline [values]="s.values" [class.down]="s.down" [attr.aria-label]="s.label + ' trend'" />
    }
  `,
  styles: `
    :host { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 14px 12px; width: min(100%, 240px); }
    .label { color: var(--fg-2); font-size: 13px; }
    .value { font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
    ru-sparkline { width: 72px; height: 24px; }
    ru-sparkline.down { color: var(--fg-3); }
  `,
})
export class SparklinePreview {
  private readonly turn = signal(0);
  protected readonly stats = computed(() => {
    const t = this.turn();
    return ['Visits', 'Bounce', 'Signups'].map((label, i) => {
      const values = SERIES[(i + t) % SERIES.length];
      const down = values[values.length - 1] < values[0];
      return { label, values, down, value: `${values[values.length - 1] * 100}` };
    });
  });

  constructor() {
    previewLoop([0, 1, 2, 3].map((t) => () => this.turn.set(t)));
  }
}
