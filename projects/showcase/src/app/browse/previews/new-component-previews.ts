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
  RuLayer,
  RuMessageScroller,
  RuShape,
  ruBell,
  ruSearch,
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

@Component({
  selector: 'sc-tour-preview',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stage">
      <div class="targets">
        <span class="chip" [class.lit]="step() === 0">Search</span>
        <span class="chip" [class.lit]="step() === 1">New</span>
        <span class="chip" [class.lit]="step() === 2">Alerts</span>
      </div>
      <div class="card" ruShape ruLayer="2">
        <span class="cnt">{{ step() + 1 }} / 3</span>
        <strong>{{ titles[step()] }}</strong>
        <div class="dots">
          @for (t of titles; track t; let i = $index) {
            <span class="dot" [class.on]="i === step()"></span>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    .stage { display: grid; gap: 10px; justify-items: center; }
    .targets { display: flex; gap: 8px; }
    .chip {
      padding: 4px 10px;
      border-radius: var(--r);
      background: var(--n1-top);
      color: var(--fg-3);
      font: 500 12px var(--font);
      transition: box-shadow var(--t-move) var(--ease-out), color var(--t-hover) var(--ease-out);
      &.lit { color: var(--fg); box-shadow: 0 0 0 1.5px var(--accent-fg); }
    }
    .card {
      display: grid;
      gap: 4px;
      padding: 10px 14px;
      min-width: 170px;
      border-radius: var(--r-float);
      font-size: 12.5px;
      strong { color: var(--fg); }
    }
    .cnt { color: var(--fg-3); font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .dots { display: flex; gap: 4px; margin-top: 2px; }
    .dot { width: 10px; height: 3px; border-radius: var(--r); background: var(--row-line); transition: width var(--t-move) var(--ease-spring), background-color var(--t-hover) var(--ease-out); }
    .dot.on { width: 18px; background: var(--accent-fg); }
  `,
})
export class TourPreview {
  protected readonly titles = ['Quick search', 'Create project', 'Stay notified'];
  protected readonly step = signal(0);

  constructor() {
    previewLoop([0, 1, 2].map((i) => () => this.step.set(i)), 1600);
  }
}

@Component({
  selector: 'sc-autocomplete-preview',
  imports: [RuAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-autocomplete [options]="cities" [value]="city()" [icon]="search" [openOnFocus]="false" placeholder="City" aria-label="City" />`,
  styles: ':host { min-width: 0; width: min(100%, 220px); } ru-autocomplete { width: 100%; }',
})
export class AutocompletePreview {
  protected readonly cities = ['Lisbon', 'London', 'Paris', 'Tokyo'];
  protected readonly search = ruSearch;
  protected readonly city = signal('Lisbon');

  constructor() {
    previewLoop(['Lisbon', 'Tokyo', 'Custom city'].map((v) => () => this.city.set(v)), 1800);
  }
}

@Component({
  selector: 'sc-indicator-preview',
  imports: [RuIndicatorBadge, RuAvatar, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="row">
      <ru-indicator [count]="count()" tone="accent">
        <ru-avatar name="Ada Lovelace" shape="square" [size]="42" />
      </ru-indicator>
      <ru-indicator tone="success" pulse position="bottom-right">
        <ru-avatar name="Grace Hopper" shape="circle" [size]="42" />
      </ru-indicator>
      <ru-indicator [count]="count()" tone="danger">
        <button ruIconButton variant="raised" [icon]="bell" aria-label="Alerts" tabindex="-1"></button>
      </ru-indicator>
    </div>
  `,
  styles: '.row { display: flex; align-items: center; gap: 18px; }',
})
export class IndicatorPreview {
  protected readonly bell = ruBell;
  protected readonly count = signal(3);

  constructor() {
    previewLoop([3, 12, 100].map((n) => () => this.count.set(n)), 1600);
  }
}
