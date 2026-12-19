import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import {
  RubyAccordion,
  RubyAccordionItem,
  RubyAvatarGroup,
  RubyProgress,
} from '@reazndev/ruby-ui/display';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { rubyPlus } from '@reazndev/ruby-ui/icons';
import { RubyCard, RubyCardAction } from '@reazndev/ruby-ui/layout';
import { RubyTab, RubyTabList, RubyTabPanel, RubyTabs } from '@reazndev/ruby-ui/navigation';
import { previewLoop } from '@showcase/browse/preview';
import { TEAM } from '@showcase/pages/demo-people';

/** The active tab melts into its panel through two concave corners and moves along. */
@Component({
  selector: 'sc-joined-tabs-preview',
  imports: [RubyTabs, RubyTabList, RubyTab, RubyTabPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-tabs [(value)]="tab">
      <ruby-tab-list aria-label="Files">
        @for (t of tabs; track t.name) {
          <button
            rubyTab
            [value]="t.name"
            >{{ t.name }}</button
          >
        }
      </ruby-tab-list>
      @for (t of tabs; track t.name) {
        <div
          rubyTabPanel
          [value]="t.name"
        >
          @for (line of t.lines; track $index) {
            <span
              class="line"
              [style.width.%]="line"
            ></span>
          }
        </div>
      }
    </ruby-tabs>
  `,
  styles: `
    :host {
      width: min(100%, 280px);
    }
    [rubyTabPanel] {
      display: grid;
      gap: 8px;
      padding: 14px;
    }
    .line {
      height: 6px;
      border-radius: 3px;
      background: var(--fg-3);
      opacity: 0.35;
    }
  `,
})
export class JoinedTabsPreview {
  protected readonly tabs = [
    { name: 'Diff', lines: [80, 55, 70] },
    { name: 'README', lines: [60, 90, 40] },
    { name: 'CSV', lines: [95, 95, 95] },
  ];
  protected readonly tab = signal('Diff');

  constructor() {
    previewLoop(['Diff', 'README', 'CSV', 'README'].map((t) => () => this.tab.set(t)));
  }
}

/** Items open one after another. */
@Component({
  selector: 'sc-accordion-preview',
  imports: [RubyAccordion, RubyAccordionItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-accordion [value]="open()">
      @for (item of items; track item.id) {
        <ruby-accordion-item
          [value]="item.id"
          [title]="item.title"
          >{{ item.body }}</ruby-accordion-item
        >
      }
    </ruby-accordion>
  `,
  styles: ':host { width: min(100%, 280px); font-size: 13px; }',
})
export class AccordionPreview {
  protected readonly items = [
    { id: 'ship', title: 'Shipping', body: 'Free over $50, two to four days.' },
    { id: 'returns', title: 'Returns', body: 'Thirty days, no questions.' },
    { id: 'warranty', title: 'Warranty', body: 'Two years on every part.' },
  ];
  protected readonly open = signal<string | null>('ship');

  constructor() {
    previewLoop(['ship', 'returns', 'warranty', null].map((id) => () => this.open.set(id)));
  }
}

/** People join the stack one by one. */
@Component({
  selector: 'sc-avatar-preview',
  imports: [RubyAvatarGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-avatar-group
      [people]="people.slice(0, count())"
      [total]="count() + 4"
      [size]="44"
    />
  `,
})
export class AvatarPreview {
  protected readonly people = TEAM.slice(0, 5);
  protected readonly count = signal(3);

  constructor() {
    previewLoop([3, 4, 5, 2].map((n) => () => this.count.set(n)));
  }
}

/** An upload fills, finishes, and starts again. */
@Component({
  selector: 'sc-progress-preview',
  imports: [RubyProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-progress
      [value]="value()"
      aria-label="Upload"
    />
    <ruby-progress
      variant="ring"
      [value]="value()"
      [size]="56"
      showValue
      aria-label="Upload"
    />
  `,
  styles:
    ':host { display: grid; justify-items: center; gap: 18px; width: min(100%, 240px); } ruby-progress:first-child { width: 100%; }',
})
export class ProgressPreview {
  protected readonly value = signal(12);

  constructor() {
    previewLoop([12, 38, 71, 100].map((v) => () => this.value.set(v)));
  }
}

/** Digits roll to each new total. */
@Component({
  selector: 'sc-sliding-number-preview',
  imports: [RubySlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-sliding-number [value]="value()" />`,
  styles:
    ':host { font-size: 44px; font-weight: 650; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }',
})
export class SlidingNumberPreview {
  protected readonly value = signal(1284);

  constructor() {
    previewLoop([1284, 1302, 1299, 2048, 987].map((v) => () => this.value.set(v)));
  }
}

/** The corner button the card notches around adds credits. */
@Component({
  selector: 'sc-notch-card-preview',
  imports: [RubyCard, RubyCardAction, RubyIconButton, RubySlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-card>
      <div rubyCardHeader>Credits</div>
      <ruby-sliding-number
        class="num"
        [value]="credits()"
      />
      <button
        rubyCardAction
        rubyIconButton
        round
        variant="secondary"
        size="lg"
        [icon]="plus"
        aria-label="Add credits"
        (click)="credits.update(addCredits)"
      ></button>
    </ruby-card>
  `,
  styles:
    ':host { width: min(100%, 220px); } .num { font-size: 32px; font-weight: 650; font-variant-numeric: tabular-nums; }',
})
export class NotchCardPreview {
  protected readonly plus = rubyPlus;
  protected readonly credits = signal(1250);

  constructor() {
    previewLoop([1250, 1500, 1750, 2000].map((v) => () => this.credits.set(v)));
  }
  protected readonly addCredits = (value: number): number => value + 250;
}
