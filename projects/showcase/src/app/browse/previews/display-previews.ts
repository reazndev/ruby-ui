import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuAccordion,
  RuAccordionContent,
  RuAccordionItem,
  RuAccordionTrigger,
  RuAvatar,
  RuAvatarGroup,
  RuCard,
  RuCardAction,
  RuIconButton,
  RuProgress,
  RuSlidingNumber,
  RuTab,
  RuTabList,
  RuTabPanel,
  RuTabs,
  ruPlus,
} from '@ruby/ui';
import { previewLoop } from '../preview';

const PEOPLE = ['Mia Chen', 'Ada Lovelace', 'Sam Ortiz', 'Noor Haddad', 'Lea Brandt'];

/** The thumb slides between tabs and the panel swaps. */
@Component({
  selector: 'sc-tabs-preview',
  imports: [RuTabs, RuTabList, RuTab],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-tabs variant="pill" [value]="tab()">
      <ru-tab-list aria-label="Project">
        @for (t of tabs; track t) {
          <button ruTab [value]="t">{{ t }}</button>
        }
      </ru-tab-list>
    </ru-tabs>
  `,
})
export class TabsPreview {
  protected readonly tabs = ['Usage', 'Readme', 'Changes'];
  protected readonly tab = signal('Usage');

  constructor() {
    previewLoop(['Usage', 'Readme', 'Changes', 'Readme'].map((t) => () => this.tab.set(t)));
  }
}

/** The active tab melts into its panel through two concave corners and moves along. */
@Component({
  selector: 'sc-joined-tabs-preview',
  imports: [RuTabs, RuTabList, RuTab, RuTabPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-tabs [value]="tab()">
      <ru-tab-list aria-label="Files">
        @for (t of tabs; track t.name) {
          <button ruTab [value]="t.name">{{ t.name }}</button>
        }
      </ru-tab-list>
      @for (t of tabs; track t.name) {
        <div ruTabPanel [value]="t.name">
          @for (line of t.lines; track $index) {
            <span class="line" [style.width.%]="line"></span>
          }
        </div>
      }
    </ru-tabs>
  `,
  styles: `
    :host { width: min(100%, 280px); }
    [ruTabPanel] { display: grid; gap: 8px; padding: 14px; }
    .line { height: 6px; border-radius: 3px; background: var(--fg-3); opacity: 0.35; }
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
  imports: [RuAccordion, RuAccordionItem, RuAccordionTrigger, RuAccordionContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-accordion [value]="open()" collapsible>
      @for (item of items; track item.id) {
        <ru-accordion-item [value]="item.id">
          <button ruAccordionTrigger>{{ item.title }}</button>
          <ru-accordion-content>{{ item.body }}</ru-accordion-content>
        </ru-accordion-item>
      }
    </ru-accordion>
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
  imports: [RuAvatarGroup, RuAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-avatar-group [total]="count() + 4" [size]="44">
      @for (name of people.slice(0, count()); track name) {
        <ru-avatar [name]="name" [size]="44" />
      }
    </ru-avatar-group>
  `,
})
export class AvatarPreview {
  protected readonly people = PEOPLE;
  protected readonly count = signal(3);

  constructor() {
    previewLoop([3, 4, 5, 2].map((n) => () => this.count.set(n)));
  }
}

/** An upload fills, finishes, and starts again. */
@Component({
  selector: 'sc-progress-preview',
  imports: [RuProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-progress [value]="value()" aria-label="Upload" />
    <ru-progress variant="ring" [value]="value()" [size]="56" showValue aria-label="Upload" />
  `,
  styles: ':host { display: grid; justify-items: center; gap: 18px; width: min(100%, 240px); } ru-progress:first-child { width: 100%; }',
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
  imports: [RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-sliding-number [value]="value()" />`,
  styles: ':host { font-size: 44px; font-weight: 650; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }',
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
  imports: [RuCard, RuCardAction, RuIconButton, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-card>
      <div ruCardHeader>Credits</div>
      <ru-sliding-number class="num" [value]="credits()" />
      <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="plus" aria-label="Add credits"></button>
    </ru-card>
  `,
  styles: ':host { width: min(100%, 220px); } .num { font-size: 32px; font-weight: 650; font-variant-numeric: tabular-nums; }',
})
export class NotchCardPreview {
  protected readonly plus = ruPlus;
  protected readonly credits = signal(1250);

  constructor() {
    previewLoop([1250, 1500, 1750, 2000].map((v) => () => this.credits.set(v)));
  }
}
