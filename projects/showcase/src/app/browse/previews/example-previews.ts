import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyBarChart } from '@reazndev/ruby-ui/charts';
import { RubySegmented, RubySlider, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyOption, RubySelectableList } from '@reazndev/ruby-ui/data';
import { RubyAvatar } from '@reazndev/ruby-ui/display';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySettingsImports, RubySaveBar } from '@reazndev/ruby-ui/patterns';
import { ScStat } from '../../pages/blocks/stat';
import { EX_RANGES, ExRange, KEYS } from '../../pages/ex-dashboard/dashboard-data';
import { CONVERSATIONS } from '../../pages/ex-inbox/inbox-data';
import { previewLoop } from '../preview';
import { fitWidth } from './fit';
import { MUTED } from './muted';

/** The usage screen in small: the range changes and the totals and the daily bars follow. */
@Component({
  selector: 'sc-dashboard-preview',
  imports: [RubySegmented, RubyToggle, RubyCard, ScStat, RubyBarChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-segmented [value]="range()" (valueChange)="range.set($event ?? range())" aria-label="Range">
      @for (r of ranges; track r.id) {
        <button [rubyToggle]="r.id">{{ r.label }}</button>
      }
    </ruby-segmented>
    <div class="row">
      <div class="stats">
        <ruby-card><app-stat
          label="Tokens"
          [value]="totals().tokens"
          [format]="compact"
          [trend]="totals().trend" /></ruby-card>
        <ruby-card><app-stat
          label="Spend"
          [value]="totals().cost"
          [format]="eur"
          [trend]="totals().trend / 2"
          goodWhen="down" /></ruby-card>
      </div>
      <ruby-card class="chart">
        <ruby-bar-chart [labels]="dayLabels()" [series]="[{ name: 'Requests', values: days() }]" aria-label="Requests per day" />
      </ruby-card>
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
  imports: [RubySelectableList, RubyOption, RubyAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-selectable-list
      look="thumb"
      [multiple]="false"
      [(value)]="picked"
      aria-label="Conversations">
      @for (c of conversations; track c.id) {
        <div rubyOption [value]="c.id">
          <ruby-avatar
            rubyOptionLead
            [name]="c.name"
            [size]="28"
            [status]="c.status" />
          <span rubyOptionLabel [class.unread]="c.unread">{{ c.name }}</span>
          <span rubyOptionHint>{{ c.preview }}</span>
        </div>
      }
    </ruby-selectable-list>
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
  imports: [RubySettingsImports, RubySegmented, RubyToggle, RubySlider, RubySwitch, RubySaveBar],
  providers: MUTED,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-settings-section heading="Workspace">
      <ruby-settings-row label="Week starts on">
        <ruby-segmented [value]="week()" (valueChange)="week.set($event ?? week())" aria-label="Week starts on">
          <button rubyToggle="mon">Monday</button>
          <button rubyToggle="sun">Sunday</button>
        </ruby-segmented>
      </ruby-settings-row>
      <ruby-settings-row label="Monthly limit" [description]="limit() + ' €'">
        <ruby-slider
          class="limit"
          [min]="20"
          [max]="500"
          [step]="10"
          label="Monthly limit"
          [(value)]="limit" />
      </ruby-settings-row>
      <ruby-settings-row label="Daily digest">
        <ruby-switch aria-label="Daily digest" [(checked)]="digest" />
      </ruby-settings-row>
    </ruby-settings-section>
    <ruby-save-bar [dirty]="dirty()" (save)="saved.set(settings())" (discard)="discard()" />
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
