import { ChangeDetectionStrategy, Component, ElementRef, computed, input, signal, viewChildren } from '@angular/core';
import { RuInteractive, RuLayer, RuShape, badgeNotchShape, notchShape, tabsShape } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { BridgeDemo, EdgeNotchDemo, GroupDemo } from './joins-demos';

/** A card notched around its corner button. */
@Component({
  selector: 'sc-notch-demo',
  imports: [RuShape, RuLayer, RuInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card" [ruShape]="notch" [ruShapeTarget]="btn" ruLayer="1">
      <span class="label">Credits</span>
      <b>{{ width() > 220 ? '12,480' : '96' }}</b>
    </div>
    <button #btn class="corner" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Add">+</button>
  `,
  styles: `
    :host { position: relative; display: block; }
    .card { display: grid; gap: 2px; padding: 16px 18px 18px; border-radius: var(--r-card); }
    .label { font-size: 13px; color: var(--fg-2); }
    b { font-size: 32px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
    .corner {
      position: absolute;
      top: 0;
      right: 0;
      width: 38px;
      height: 38px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      color: var(--fg);
      font: 500 18px/1 var(--font);
      cursor: pointer;
    }
  `,
  host: { '[style.width.px]': 'width()' },
})
export class NotchDemo {
  readonly width = input(260);
  protected readonly notch = notchShape;
}

/** A panel joined to its active tab. */
@Component({
  selector: 'sc-tabs-demo',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap" [ruShape]="tabs" [ruShapeTarget]="active()" ruLayer="1">
      <div class="bar" role="tablist">
        @for (t of labels; track t; let i = $index) {
          <button #tab role="tab" [attr.aria-selected]="selected() === i" (click)="selected.set(i)">{{ t }}</button>
        }
      </div>
      <div class="panel" role="tabpanel">{{ labels[selected()] }}</div>
    </div>
  `,
  styles: `
    :host { display: block; }
    .wrap { --tab-join: 10px; border-radius: 18px; }
    .bar { display: flex; gap: 2px; padding-left: 18px; }
    button {
      height: 34px;
      padding: 0 14px;
      border: 0;
      border-radius: 10px 10px 0 0;
      background: none;
      color: var(--fg-3);
      font: 500 13px var(--font);
      cursor: pointer;
    }
    button[aria-selected='true'] { color: var(--fg); }
    .panel { min-height: var(--h, 110px); padding: 14px 18px; font-size: 13px; color: var(--fg-2); }
  `,
})
export class TabsDemo {
  protected readonly tabs = tabsShape;
  protected readonly labels = ['Usage', 'Diff', 'Readme'];
  protected readonly selected = signal(0);
  private readonly buttons = viewChildren<ElementRef<HTMLElement>>('tab');
  protected readonly active = computed(() => this.buttons()[this.selected()] ?? null);
}

@Component({
  selector: 'sc-shape-page',
  imports: [SC_KIT, RuShape, RuLayer, NotchDemo, TabsDemo, GroupDemo, BridgeDemo, EdgeNotchDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Shape" lede="One path engine draws every surface: G2 corners and inverted corners.">
      <sc-section title="Rect">
        <span class="pill" ruShape ruLayer="1" ruPaint="control">Pill</span>
        <span class="pill sm" ruShape ruLayer="1" ruPaint="control">Small</span>
        <div class="rect" ruShape ruLayer="1"></div>
        <div class="rect wide" ruShape ruLayer="-2"></div>
      </sc-section>

      <sc-section title="Notch">
        <sc-notch-demo [width]="300" />
        <sc-notch-demo [width]="200" />
      </sc-section>

      <sc-section title="Tabs">
        <sc-tabs-demo class="tabs-lg" />
        <sc-tabs-demo class="tabs-sm" />
      </sc-section>

      <sc-section title="Badge notch">
        @for (size of [40, 32]; track size) {
          <div class="toast" [style.--s.px]="size" [ruShape]="badge" [ruShapeTarget]="ic" ruLayer="2">
            <span #ic class="badge" ruShape ruLayer="1" ruPaint="primary">!</span>
            <b>Low credits</b>
            <span class="body">96 left this month</span>
          </div>
        }
      </sc-section>

      <sc-section title="Joined group">
        <sc-group-demo />
      </sc-section>

      <sc-section title="Bridge">
        <sc-bridge-demo />
      </sc-section>

      <sc-section title="Edge notch">
        <sc-edge-notch-demo />
      </sc-section>

      <sc-section title="Smoothing">
        @for (s of [0, 0.6, 1]; track s) {
          <figure>
            <div class="sq" ruShape ruLayer="1" ruPaint="control" [style.--smooth]="s"></div>
            <figcaption>{{ s }}</figcaption>
          </figure>
        }
      </sc-section>
    </sc-page>
  `,
  styles: `
    .pill { display: inline-flex; align-items: center; height: 34px; padding: 0 18px; border-radius: var(--r); font-size: 14px; font-weight: 500; }
    .pill.sm { height: 26px; padding: 0 12px; font-size: 12px; }
    .rect { width: 140px; height: 90px; border-radius: var(--r-card); }
    .rect.wide { width: 200px; height: 56px; border-radius: 16px; }

    .tabs-lg { width: min(100%, 380px); }
    .tabs-sm { width: min(100%, 260px); --h: 70px; }

    .toast {
      --notch-gap: 5px;
      position: relative;
      display: grid;
      gap: 2px;
      width: min(100%, 300px);
      padding: 13px 16px 14px calc(var(--s) + 8px);
      border-radius: 18px;
      font-size: 13px;
    }
    .toast b { font-size: 14px; font-weight: 600; }
    .toast .body { color: var(--fg-2); }
    .badge {
      position: absolute;
      top: 0;
      left: 0;
      display: grid;
      place-items: center;
      width: calc(var(--s) - 5px);
      height: calc(var(--s) - 5px);
      border-radius: 50%;
      font-weight: 700;
    }

    figure { margin: 0; display: grid; gap: 8px; justify-items: center; }
    figcaption { font-size: 12px; color: var(--fg-3); font-variant-numeric: tabular-nums; }
    .sq { width: 120px; height: 120px; border-radius: 40px; }
  `,
})
export class ShapePage {
  protected readonly badge = badgeNotchShape;
}
