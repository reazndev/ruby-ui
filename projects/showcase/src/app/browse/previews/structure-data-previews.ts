import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import {
  RubyCell,
  RubyCodeBlock,
  type RubyColumn,
  type RubyDiffLayout,
  RubyDiffView,
  type RubySort,
  RubySparkline,
  RubyTable,
  RubyTimeline,
  RubyTimelineItem,
} from '@reazndev/ruby-ui/data';
import { RubyBadge, RubyChip, RubyMeter, type RubyTone } from '@reazndev/ruby-ui/display';
import { RubyStatusDot } from '@reazndev/ruby-ui/feedback';
import {
  rubyBell,
  rubyGitBranch,
  RubyIcon,
  rubyMessageSquare,
  rubyUser,
  rubyZap,
} from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubyRoster } from '@reazndev/ruby-ui/signature';
import { previewLoop, typing } from '@showcase/browse/preview';
import { ScStat } from '@showcase/pages/blocks/stat';
import { GUEST, REVIEWER, TEAM } from '@showcase/pages/demo-people';

/** The pointer moves along the team: the ruby dot springs to each face and the name rolls. */
@Component({
  selector: 'sc-roster-preview',
  imports: [RubyRoster],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-roster
    [people]="team"
    label="Team"
  />`,
})
export class RosterPreview {
  protected readonly team = TEAM.slice(0, 4);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    // The roster answers the pointer only; a pointer event on its row, not bubbling, stands in for one.
    const point = (i: number | null) => () => {
      const row = this.host.querySelector<HTMLElement>('.row');
      const item = i === null ? null : this.host.querySelectorAll<HTMLElement>('.item').item(i);
      if (!row) {
        return;
      }
      if (!item) {
        row.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
        return;
      }
      const r = item.getBoundingClientRect();
      row.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerType: 'mouse',
          clientX: r.left + r.width / 2,
          clientY: r.top + r.height / 2,
        }),
      );
      return 1500;
    };
    previewLoop([point(null), point(0), point(1), point(3), point(2)]);
  }
}

/** Counts roll up past the cap; the status badges stay put beside them. */
@Component({
  selector: 'sc-badge-preview',
  imports: [RubyBadge, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="bell"
      ><ruby-icon [icon]="bell" /><ruby-badge
        class="on-icon"
        tone="accent"
        [count]="count()"
    /></span>
    <div class="row">
      @for (t of tones; track t.tone) {
        <ruby-badge
          [tone]="t.tone"
          [count]="count()"
        />
      }
    </div>
    <div class="row">
      @for (t of tones; track t.tone) {
        <ruby-badge [tone]="t.tone">{{ t.label }}</ruby-badge>
      }
    </div>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 14px;
    }
    .row {
      display: flex;
      gap: 6px;
    }
    .bell {
      position: relative;
      display: inline-grid;
      place-items: center;
      width: 36px;
      height: 36px;
      font-size: 22px;
      color: var(--fg-2);
    }
    .on-icon {
      position: absolute;
      top: -2px;
      left: 18px;
    }
  `,
})
export class BadgePreview {
  protected readonly bell = rubyBell;
  protected readonly tones: Array<{ tone: RubyTone; label: string }> = [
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
  imports: [RubyChip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (t of tags(); track t.label) {
      <ruby-chip
        [tone]="t.tone"
        removable
        [removeLabel]="'Remove ' + t.label"
        (removed)="drop(t.label)"
        >{{ t.label }}</ruby-chip
      >
    }
  `,
  styles:
    ':host { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 6px; width: min(100%, 230px); min-height: 72px; }',
})
export class ChipPreview {
  private readonly all: Array<{ label: string; tone: RubyTone }> = [
    { label: 'Design', tone: 'neutral' },
    { label: 'Motion', tone: 'accent' },
    { label: 'Shipped', tone: 'success' },
    { label: 'Review', tone: 'warning' },
    { label: 'Docs', tone: 'info' },
  ];
  protected readonly tags = signal(this.all);
  private readonly chips = viewChildren(RubyChip);

  constructor() {
    const remove = (label: string) => () =>
      this.chips()[this.tags().findIndex((t) => t.label === label)]?.remove();
    previewLoop([
      () => this.tags.set(this.all),
      remove('Motion'),
      remove('Review'),
      remove('Design'),
    ]);
  }

  protected drop(label: string): void {
    this.tags.update((tags) => tags.filter((t) => t.label !== label));
  }
}

/** Revenue rolls to each new total and the trend flips between up and down. */
@Component({
  selector: 'sc-stat-preview',
  imports: [RubyCard, ScStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-card>
      <app-stat
        label="Revenue"
        [value]="now().value"
        [format]="eur"
        [trend]="now().trend"
      />
    </ruby-card>
  `,
  styles: ':host { width: min(100%, 230px); }',
})
export class StatPreview {
  protected readonly eur: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  };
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
  imports: [RubyMeter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="quota">
      <div class="head"
        ><span>Storage</span><span class="s">{{ used() }} of 20 GB</span></div
      >
      <ruby-meter
        [value]="used()"
        [max]="20"
        [warn]="15"
        [danger]="18"
        aria-label="Storage"
      />
    </div>
    <ruby-meter
      variant="gauge"
      [value]="used()"
      [max]="20"
      [warn]="15"
      [danger]="18"
      aria-label="Storage gauge"
    />
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 16px;
      width: min(100%, 230px);
      font-size: 13px;
    }
    .quota {
      display: grid;
      gap: 10px;
      width: 100%;
    }
    .head {
      display: flex;
      justify-content: space-between;
    }
    .s {
      color: var(--fg-2);
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class MeterPreview {
  protected readonly used = signal(8);

  constructor() {
    previewLoop([8, 12, 16, 19, 10].map((v) => () => this.used.set(v)));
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
  imports: [RubyTable, RubyCell, RubyStatusDot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-table
      [data]="rows"
      [columns]="columns"
      density="compact"
      selectable
      [(selection)]="picked"
      [(sort)]="sort"
    >
      <ng-template
        rubyCell="status"
        let-row
        ><span class="status"
          ><ruby-status-dot [status]="tone(row)" />{{ row.status }}</span
        ></ng-template
      >
    </ruby-table>
  `,
  styles: `
    :host {
      width: min(100%, 520px);
      container-type: inline-size;
    }
    .status {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    @container (max-width: 270px) {
      ruby-table.ruby-table[data-density] {
        --cell-x: 4px;
      }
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
  protected readonly columns: Array<RubyColumn<Job>> = [
    { key: 'name', label: 'Service', sortable: true },
    { key: 'status', label: 'Status' },
    { key: 'cost', label: 'Cost', numeric: true, sortable: true },
  ];
  protected readonly sort = signal<RubySort | null>(null);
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
    if (row.status === 'Live') {
      return 'success';
    }
    return row.status === 'Building' ? 'warning' : 'danger';
  }
}

const CLAMP_HEAD = 'function clamp(n: number, lo: number, hi: number) {\n  ';
const CLAMP_BODY = 'return Math.min(Math.max(n, lo), hi);';

/** A line types itself into the joined-tab code block, highlighted as it goes. */
@Component({
  selector: 'sc-code-preview',
  imports: [RubyCodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-code-block
    filename="clamp.ts"
    [code]="code()"
  />`,
  styles: `
    :host {
      width: min(100%, 520px);
      container-type: inline-size;
    }
    @container (max-width: 440px) {
      ruby-code-block {
        zoom: 0.6;
      }
    }
  `,
})
export class CodePreview {
  private readonly body = signal(CLAMP_BODY);
  protected readonly code = computed(() => `${CLAMP_HEAD}${this.body()}\n}`);

  constructor() {
    previewLoop([
      () => this.body.set(CLAMP_BODY),
      () => this.body.set(''),
      ...typing(CLAMP_BODY, (v) => this.body.set(v), 55),
    ]);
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
  imports: [RubyDiffView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-diff
    filename="clamp.ts"
    [view]="view()"
    [diff]="patch"
  />`,
  styles: `
    :host {
      width: 100%;
      container-type: inline-size;
    }
    ruby-diff {
      width: 600px;
      zoom: 0.8;
    }
    @container (max-width: 480px) {
      ruby-diff {
        zoom: 0.52;
      }
    }
  `,
})
export class DiffPreview {
  protected readonly patch = PATCH;
  protected readonly view = signal<RubyDiffLayout>('unified');

  constructor() {
    previewLoop((['unified', 'split'] as const).map((v) => () => this.view.set(v)));
  }
}

const MINUTE = 60_000;

/** Events arrive at the top, newest first, each with its icon badge. */
@Component({
  selector: 'sc-timeline-preview',
  imports: [RubyTimeline, RubyTimelineItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-timeline>
      @for (e of shown(); track e.text) {
        <ruby-timeline-item
          [time]="e.at"
          [icon]="e.icon"
          >{{ e.text }}</ruby-timeline-item
        >
      }
    </ruby-timeline>
  `,
  styles: ':host { width: min(100%, 240px); align-self: start; font-size: 13px; }',
})
export class TimelinePreview {
  private readonly now = Date.now();
  private readonly events = [
    { text: 'Deployed to production', icon: rubyZap, at: this.now - 2 * MINUTE },
    { text: `${REVIEWER.first} approved`, icon: rubyUser, at: this.now - 40 * MINUTE },
    { text: 'Branch sort pushed', icon: rubyGitBranch, at: this.now - 3 * 60 * MINUTE },
    { text: `${GUEST.first} commented`, icon: rubyMessageSquare, at: this.now - 26 * 60 * MINUTE },
  ];
  /** How many of the newest events have arrived; the list shows the three latest. */
  private readonly arrived = signal(1);
  protected readonly shown = computed(() =>
    this.events.slice(this.events.length - this.arrived() - 1).slice(0, 3),
  );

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
  imports: [RubySparkline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (s of stats(); track s.label) {
      <span class="label">{{ s.label }}</span>
      <span class="value">{{ s.value }}</span>
      <ruby-sparkline
        [values]="s.values"
        [class.down]="s.down"
        [attr.aria-label]="s.label + ' trend'"
      />
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      gap: 14px 12px;
      width: min(100%, 240px);
    }
    .label {
      color: var(--fg-2);
      font-size: 13px;
    }
    .value {
      font-size: 14px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    ruby-sparkline {
      width: 72px;
      height: 24px;
    }
    ruby-sparkline.down {
      color: var(--fg-3);
    }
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
