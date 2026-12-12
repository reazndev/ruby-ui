import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RU_SETTINGS,
  RuAvatar,
  RuCard,
  RuBarChart,
  RuOption,
  RuSaveBar,
  RuSegmented,
  RuSelectableList,
  RuSlider,
  RuStat,
  RuSwitch,
  RuToggle,
} from '@reazndev/ruby-ui';
import { EX_RANGES, ExRange, KEYS } from '../../pages/ex-dashboard/dashboard-data';
import { CONVERSATIONS } from '../../pages/ex-inbox/inbox-data';
import { previewLoop } from '../preview';
import { fitWidth } from './fit';
import { MUTED } from './muted';

/** The usage screen in small: the range changes and the totals and the daily bars follow. */
@Component({
  selector: 'sc-dashboard-preview',
  imports: [RuSegmented, RuToggle, RuCard, RuStat, RuBarChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-segmented [value]="range()" (valueChange)="range.set($event ?? range())" aria-label="Range">
      @for (r of ranges; track r.id) {
        <button [ruToggle]="r.id">{{ r.label }}</button>
      }
    </ru-segmented>
    <div class="row">
      <div class="stats">
        <ru-card><ru-stat label="Tokens" [value]="totals().tokens" [format]="compact" [trend]="totals().trend" /></ru-card>
        <ru-card><ru-stat label="Spend" [value]="totals().cost" [format]="eur" [trend]="totals().trend / 2" goodWhen="down" /></ru-card>
      </div>
      <ru-card class="chart">
        <ru-bar-chart [labels]="dayLabels()" [series]="[{ name: 'Requests', values: days() }]" aria-label="Requests per day" />
      </ru-card>
    </div>
  `,
  styles: `
    :host { display: grid; justify-items: start; gap: 12px; }
    .row { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 12px; width: 100%; }
    .stats { display: grid; gap: 12px; }
    .chart { min-width: 0; }
  `,
})
export class DashboardPreview {
  protected readonly ranges = EX_RANGES;
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 };
  protected readonly range = signal<ExRange>('7d');
  private readonly current = computed(() => EX_RANGES.find((r) => r.id === this.range())!);
  protected readonly days = computed(() => this.current().days);
  protected readonly dayLabels = computed(() => this.days().map((_, i) => i + 1));
  protected readonly totals = computed(() => ({
    tokens: KEYS.reduce((n, k) => n + k.tokens, 0) * this.current().scale,
    cost: KEYS.reduce((n, k) => n + k.cost, 0) * this.current().scale,
    trend: this.current().trend,
  }));

  constructor() {
    fitWidth(620, 0.7);
    previewLoop((['7d', '30d', '90d'] as const).map((r) => () => this.range.set(r)));
  }
}

/** The inbox list: the picked conversation moves down the list. */
@Component({
  selector: 'sc-inbox-preview',
  imports: [RuSelectableList, RuOption, RuAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-selectable-list look="thumb" [multiple]="false" [(value)]="picked" aria-label="Conversations">
      @for (c of conversations; track c.id) {
        <div ruOption [value]="c.id">
          <ru-avatar ruOptionLead [name]="c.name" [size]="28" [status]="c.status" />
          <span ruOptionLabel [class.unread]="c.unread">{{ c.name }}</span>
          <span ruOptionHint>{{ c.preview }}</span>
        </div>
      }
    </ru-selectable-list>
  `,
  styles: ':host { width: 300px; zoom: 0.78; } .unread { font-weight: 650; }',
})
export class InboxPreview {
  protected readonly conversations = CONVERSATIONS.slice(0, 3);
  protected readonly picked = signal([this.conversations[0].id]);

  constructor() {
    previewLoop([0, 1, 2, 1].map((i) => () => this.picked.set([this.conversations[i].id])));
  }
}

/** Settings change one by one and the save bar comes up to keep them. Its keys and voice are muted. */
@Component({
  selector: 'sc-settings-example-preview',
  imports: [RU_SETTINGS, RuSegmented, RuToggle, RuSlider, RuSwitch, RuSaveBar],
  providers: MUTED,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-settings-section heading="Workspace">
      <ru-settings-row label="Week starts on">
        <ru-segmented [value]="week()" (valueChange)="week.set($event ?? week())" aria-label="Week starts on">
          <button ruToggle="mon">Monday</button>
          <button ruToggle="sun">Sunday</button>
        </ru-segmented>
      </ru-settings-row>
      <ru-settings-row label="Monthly limit" [description]="limit() + ' €'">
        <ru-slider class="limit" [min]="20" [max]="500" [step]="10" label="Monthly limit" [(value)]="limit" />
      </ru-settings-row>
      <ru-settings-row label="Daily digest">
        <ru-switch aria-label="Daily digest" [(checked)]="digest" />
      </ru-settings-row>
    </ru-settings-section>
    <ru-save-bar [dirty]="dirty()" (save)="saved.set(settings())" (discard)="discard()" />
  `,
  styles: `
    :host { display: grid; align-content: start; gap: 12px; }
    .limit { width: 140px; }
  `,
})
export class SettingsExamplePreview {
  protected readonly week = signal<'mon' | 'sun'>('mon');
  protected readonly limit = signal(120);
  protected readonly digest = signal(true);
  protected readonly settings = computed(() => ({ week: this.week(), limit: this.limit(), digest: this.digest() }));
  protected readonly saved = signal(this.settings());
  protected readonly dirty = computed(() => {
    const { week, limit, digest } = this.saved();
    return this.week() !== week || this.limit() !== limit || this.digest() !== digest;
  });

  constructor() {
    fitWidth(470, 0.6);
  }

  protected discard(): void {
    const { week, limit, digest } = this.saved();
    this.week.set(week);
    this.limit.set(limit);
    this.digest.set(digest);
  }
}
