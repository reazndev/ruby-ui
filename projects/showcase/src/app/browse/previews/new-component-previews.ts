import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RU_MENU,
  RuAutocomplete,
  RuAvatar,
  RuBlockquote,
  RuCitation,
  RuCountdown,
  RuIconButton,
  RuIndicatorBadge,
  RuMenubar,
  RuMenubarItem,
  RuMessageScroller,
  RuTagGroup,
  ruBell,
} from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';

/** The bar at rest, its highlight stepping across the entries. */
@Component({
  selector: 'sc-menubar-preview',
  imports: [RuMenubar, RuMenubarItem, RU_MENU],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-menubar aria-label="Preview">
      <button [ruMenubarItem]="menu">File</button>
      <button [ruMenubarItem]="menu">Edit</button>
      <button [ruMenubarItem]="menu">View</button>
      <button [ruMenubarItem]="menu">Help</button>
    </ru-menubar>
    <ng-template #menu><ru-menu><button ruMenuItem>New</button></ru-menu></ng-template>
  `,
})
export class MenubarPreview {}

/** Counts climb past the cap, then the marks fold away with their pockets and come back. */
@Component({
  selector: 'sc-indicator-preview',
  imports: [RuIndicatorBadge, RuAvatar, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-indicator overlap="circle" [count]="count()" [disabled]="!on()"><ru-avatar name="Grace Hopper" [size]="48" /></ru-indicator>
    <ru-indicator overlap="circle" tone="success" [disabled]="!on()"><ru-avatar name="Ada Lovelace" [size]="48" /></ru-indicator>
    <ru-indicator [count]="count() + 7" [disabled]="!on()">
      <button ruIconButton variant="raised" [icon]="bell" aria-label="Notifications"></button>
    </ru-indicator>
  `,
  styles: `:host { display: flex; align-items: center; gap: 18px; }`,
})
export class IndicatorPreview {
  protected readonly bell = ruBell;
  protected readonly count = signal(3);
  protected readonly on = signal(true);

  constructor() {
    previewLoop([
      () => (this.count.set(3), this.on.set(true)),
      () => this.count.set(4),
      () => this.count.set(12),
      () => this.on.set(false),
    ]);
  }
}

/** Picks spread along the row; neighbours fuse and split. */
@Component({
  selector: 'sc-tag-group-preview',
  imports: [RuTagGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-tag-group [tags]="tags" selection="multiple" [(selected)]="picked" aria-label="Preview" />`,
  styles: `:host { display: block; max-width: 300px; }`,
})
export class TagGroupPreview {
  protected readonly tags = ['Open', 'Review', 'Blocked', 'Done', 'Mine'];
  protected readonly picked = signal<readonly string[]>(['Review']);

  constructor() {
    previewLoop([
      () => this.picked.set(['Review']),
      () => this.picked.set(['Review', 'Blocked']),
      () => this.picked.set(['Open', 'Review', 'Blocked']),
      () => this.picked.set(['Open', 'Done']),
    ]);
  }
}

@Component({
  selector: 'sc-countdown-preview',
  imports: [RuCountdown],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-countdown [to]="to" look="tiles" format="hms" />`,
})
export class CountdownPreview {
  protected readonly to = Date.now() + 2 * 3_600_000 + 14 * 60_000 + 9_000;
}

@Component({
  selector: 'sc-autocomplete-preview',
  imports: [RuAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-autocomplete [suggestions]="cities" [value]="value()" placeholder="City" aria-label="City" />`,
})
export class AutocompletePreview {
  protected readonly cities = ['Berlin', 'Bern', 'Barcelona', 'Lisbon', 'Zurich'];
  protected readonly value = signal('');

  constructor() {
    previewLoop(['', 'B', 'Be', 'Ber', 'Bern'].map((v) => () => this.value.set(v)), 500);
  }
}

@Component({
  selector: 'sc-prose-preview',
  imports: [RuBlockquote],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-blockquote cite="Ada Lovelace" source="1843">The engine weaves algebraical patterns.</ru-blockquote>`,
  styles: `:host { display: block; width: 280px; }`,
})
export class ProsePreview {}

@Component({
  selector: 'sc-citation-preview',
  imports: [RuCitation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p>Ruby is red corundum<ru-citation [index]="1" [source]="a" /> grown since 1902<ru-citation [index]="2" [source]="b" />.</p>
    <div class="row"><ru-citation look="chip" [source]="a" /><ru-citation look="chip" [source]="b" /></div>
  `,
  styles: `
    :host { display: grid; gap: 10px; max-width: 280px; color: var(--fg); font-size: 14px; }
    p { margin: 0; line-height: 1.6; }
    .row { display: flex; gap: 6px; }
  `,
})
export class CitationPreview {
  protected readonly a = { title: 'Corundum', href: 'https://www.mindat.org/min-1136.html' };
  protected readonly b = { title: 'Verneuil method', href: 'https://en.wikipedia.org/wiki/Verneuil_method', site: 'Wikipedia' };
}

/** A log that keeps streaming at the bottom. */
@Component({
  selector: 'sc-scroller-preview',
  imports: [RuMessageScroller],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-message-scroller class="log" aria-label="Preview log">
      @for (l of lines(); track l) {
        <div class="line">{{ l }}</div>
      }
    </ru-message-scroller>
  `,
  styles: `
    .log { width: 260px; height: 150px; border-radius: 14px; background: var(--l-n2-bg); box-shadow: var(--l-n2); }
    .line { padding: 0 10px; color: var(--fg-2); font: 450 12px/1.6 ui-monospace, Menlo, monospace; }
  `,
})
export class ScrollerPreview {
  private n = 6;
  protected readonly lines = signal(Array.from({ length: 6 }, (_, i) => `step ${i + 1} … done`));

  constructor() {
    previewLoop(
      Array.from({ length: 4 }, () => () => this.lines.update((l) => [...l.slice(-30), `step ${++this.n} … done`])),
      700,
    );
  }
}
