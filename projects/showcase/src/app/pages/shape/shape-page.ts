import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  badgeNotchShape,
  notchShape,
  RubyInteractive,
  RubyLayer,
  RubyShape,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '@showcase/kit/kit';

import { BridgeDemo, EdgeNotchDemo, GroupDemo } from './joins-demos';

/** A card notched around its corner button. */
@Component({
  selector: 'sc-notch-demo',
  imports: [RubyShape, RubyLayer, RubyInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="card"
      [rubyShape]="notch"
      [rubyShapeTarget]="btn"
      rubyLayer="-1"
    >
      <span class="label">Credits</span>
      <b>{{ width() > 220 ? '12,480' : '96' }}</b>
    </div>
    <button
      #btn
      class="corner"
      rubyShape
      rubyInteractive
      rubyLayer="1"
      rubyPaint="control"
      aria-label="Add"
      >+</button
    >
  `,
  styles: `
    :host {
      position: relative;
      display: block;
    }
    .card {
      display: grid;
      gap: 2px;
      padding: 16px 18px 18px;
      border-radius: var(--r-card);
    }
    .label {
      font-size: 13px;
      color: var(--fg-2);
    }
    b {
      font-size: 32px;
      font-weight: 650;
      letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
    }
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

@Component({
  selector: 'sc-shape-page',
  imports: [SC_KIT, RubyShape, RubyLayer, NotchDemo, GroupDemo, BridgeDemo, EdgeNotchDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Shape"
      lede="One path engine draws every surface: G2 corners and inverted corners."
    >
      <sc-section title="Rect">
        <span
          class="pill"
          rubyShape
          rubyLayer="1"
          rubyPaint="control"
          >Pill</span
        >
        <span
          class="pill sm"
          rubyShape
          rubyLayer="1"
          rubyPaint="control"
          >Small</span
        >
        <div
          class="rect"
          rubyShape
          rubyLayer="-1"
        ></div>
        <div
          class="rect wide"
          rubyShape
          rubyLayer="-1"
        ></div>
      </sc-section>

      <sc-section title="Notch">
        <ng-container *rubyLazy>
          <sc-notch-demo [width]="300" />
          <sc-notch-demo [width]="200" />
        </ng-container>
      </sc-section>

      <sc-section title="Badge notch">
        <ng-container *rubyLazy>
          @for (size of [40, 32]; track size) {
            <div
              class="toast"
              [style.--s.px]="size"
              [rubyShape]="badge"
              [rubyShapeTarget]="ic"
              rubyLayer="1"
            >
              <span
                #ic
                class="badge"
                rubyShape
                rubyLayer="1"
                rubyPaint="primary"
                >!</span
              >
              <b>Low credits</b>
              <span class="body">96 left this month</span>
            </div>
          }
        </ng-container>
      </sc-section>

      <sc-section title="Joined group">
        <ng-container *rubyLazy>
          <sc-group-demo />
        </ng-container>
      </sc-section>

      <sc-section title="Bridge">
        <ng-container *rubyLazy>
          <sc-bridge-demo />
        </ng-container>
      </sc-section>

      <sc-section title="Edge notch">
        <ng-container *rubyLazy>
          <sc-edge-notch-demo />
        </ng-container>
      </sc-section>

      <sc-section title="Smoothing">
        <ng-container *rubyLazy>
          @for (s of [0, 0.6, 1]; track s) {
            <figure>
              <div
                class="sq"
                rubyShape
                rubyLayer="1"
                rubyPaint="control"
                [style.--smooth]="s"
              ></div>
              <figcaption>{{ s }}</figcaption>
            </figure>
          }
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .pill {
      display: inline-flex;
      align-items: center;
      height: 34px;
      padding: 0 18px;
      border-radius: var(--r);
      font-size: 14px;
      font-weight: 500;
    }
    .pill.sm {
      height: 26px;
      padding: 0 12px;
      font-size: 12px;
    }
    .rect {
      width: 140px;
      height: 90px;
      border-radius: var(--r-card);
    }
    .rect.wide {
      width: 200px;
      height: 56px;
      border-radius: 16px;
    }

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
    .toast b {
      font-size: 14px;
      font-weight: 600;
    }
    .toast .body {
      color: var(--fg-2);
    }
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

    figure {
      margin: 0;
      display: grid;
      gap: 8px;
      justify-items: center;
    }
    figcaption {
      font-size: 12px;
      color: var(--fg-3);
      font-variant-numeric: tabular-nums;
    }
    .sq {
      width: 120px;
      height: 120px;
      border-radius: 40px;
    }
  `,
})
export class ShapePage {
  protected readonly badge = badgeNotchShape;
}
