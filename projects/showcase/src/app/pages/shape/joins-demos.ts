import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  bridgeShape,
  edgeNotchShape,
  groupShape,
  RubyInteractive,
  RubyLayer,
  RubyShape,
} from '@reazndev/ruby-ui';
import {
  rubyArrowUpDown,
  rubyBell,
  rubyHouse,
  RubyIcon,
  rubyLink,
  rubyPlus,
  rubySearch,
  rubyUnlink,
  rubyUser,
} from '@reazndev/ruby-ui/icons';

/** Joined group: boxes that touch fuse (with a concave step), a box apart rounds off by its gap. */
@Component({
  selector: 'sc-group-demo',
  imports: [RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="stack"
      [rubyShape]="group"
      [rubyShapeTargets]="[a, b, c]"
      rubyLayer="-1"
    >
      <div
        #a
        class="part"
        >Wide</div
      >
      <div
        #b
        class="part narrow"
        >Step</div
      >
      <div
        #c
        class="part split"
        >Apart</div
      >
    </div>
    <div
      class="row"
      [rubyShape]="group"
      [rubyShapeTargets]="[d, e, f]"
      rubyLayer="1"
      rubyPaint="control"
    >
      <span
        #d
        class="seg"
        >Day</span
      >
      <span
        #e
        class="seg"
        >Week</span
      >
      <span
        #f
        class="seg"
        >Month</span
      >
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 24px;
    }
    .stack {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 220px;
      --split-gap: 10px;
    }
    .part {
      box-sizing: border-box;
      width: 100%;
      height: 48px;
      padding: 14px 16px;
      border-radius: var(--r-card);
      font-size: 13px;
      color: var(--fg-2);
    }
    .part.narrow {
      width: 76%;
    }
    .part.split {
      margin-top: 6px;
    }
    .row {
      display: flex;
    }
    .seg {
      display: grid;
      place-items: center;
      height: 34px;
      padding: 0 16px;
      border-radius: var(--r);
      font-size: 13px;
      font-weight: 500;
    }
  `,
})
export class GroupDemo {
  protected readonly group = groupShape;
}

/** Bridge: two cards joined by a concave waist that pinches off. */
@Component({
  selector: 'sc-bridge-demo',
  imports: [RubyShape, RubyLayer, RubyInteractive, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="pair"
      [rubyShape]="bridge"
      [rubyShapeTargets]="[top, bottom]"
      rubyLayer="-1"
      #shape="rubyShape"
    >
      <div
        #top
        class="card"
        ><span>From</span><b>1,250</b></div
      >
      <div
        #bottom
        class="card"
        ><span>To</span><b>0.42</b></div
      >
    </div>
    <button
      class="round"
      rubyShape
      rubyInteractive
      rubyLayer="1"
      rubyPaint="control"
      [attr.aria-label]="joined() ? 'Pinch off' : 'Join'"
      (click)="toggle(shape)"
    >
      <ruby-icon
        [icon]="joined() ? unlink : link"
        morph="spring"
      />
    </button>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .pair {
      display: flex;
      flex-direction: column;
      gap: 28px;
      width: 220px;
      --neck: 72px;
    }
    .card {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      height: 56px;
      box-sizing: border-box;
      padding: 18px 18px 0;
      border-radius: var(--r-card);
    }
    .card span {
      font-size: 13px;
      color: var(--fg-2);
    }
    .card b {
      font-size: 18px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .round {
      display: grid;
      place-items: center;
      width: 38px;
      height: 38px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      color: var(--fg);
      font-size: 16px;
      cursor: pointer;
    }
  `,
})
export class BridgeDemo {
  protected readonly bridge = bridgeShape;
  protected readonly link = rubyLink;
  protected readonly unlink = rubyUnlink;
  protected readonly joined = signal(true);

  protected toggle(shape: RubyShape): void {
    this.joined.update((j) => !j);
    shape.animateTo({ '--neck': this.joined() ? 72 : 0 }).catch(reportError);
  }
}

/** Edge notch: a swap button between two cards, and a button cradled in a bottom bar's top edge. */
@Component({
  selector: 'sc-edge-notch-demo',
  imports: [RubyShape, RubyLayer, RubyInteractive, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="swap">
      <div
        class="card"
        [rubyShape]="notch"
        [rubyShapeTarget]="swap"
        rubyLayer="-1"
        ><span>Pay</span><b>1,250</b></div
      >
      <div
        class="card"
        [rubyShape]="notch"
        [rubyShapeTarget]="swap"
        rubyLayer="-1"
        ><span>Get</span><b>0.42</b></div
      >
      <button
        #swap
        class="swap-btn"
        rubyShape
        rubyInteractive
        rubyLayer="1"
        rubyPaint="control"
        aria-label="Swap"
      >
        <ruby-icon [icon]="arrows" />
      </button>
    </div>
    <div class="dock">
      <nav
        class="bar"
        [rubyShape]="notch"
        [rubyShapeTarget]="add"
        rubyLayer="-1"
      >
        <ruby-icon [icon]="home" /><ruby-icon [icon]="search" /><span></span
        ><ruby-icon [icon]="bell" /><ruby-icon [icon]="user" />
      </nav>
      <button
        #add
        class="add"
        rubyShape
        rubyInteractive
        rubyLayer="1"
        rubyPaint="primary"
        aria-label="New"
      >
        <ruby-icon [icon]="plus" />
      </button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 24px;
    }
    .swap {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 240px;
      --notch-gap: 5px;
      --notch-shoulder: 10px;
    }
    .card {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      height: 64px;
      box-sizing: border-box;
      padding: 20px 18px 0;
      border-radius: var(--r-card);
    }
    .card span {
      font-size: 13px;
      color: var(--fg-2);
    }
    .card b {
      font-size: 20px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .swap-btn {
      position: absolute;
      left: 50%;
      top: 50%;
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      margin: -17px 0 0 -17px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      color: var(--fg);
      font-size: 15px;
      cursor: pointer;
    }
    .dock {
      position: relative;
      width: 264px;
      padding-top: 22px;
      --notch-gap: 5px;
      --notch-shoulder: 10px;
    }
    .bar {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      place-items: center;
      height: 56px;
      border-radius: var(--r-card);
      color: var(--fg-2);
      font-size: 18px;
    }
    .add {
      position: absolute;
      left: 50%;
      top: 0;
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      margin-left: -22px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      color: var(--pri-fg);
      font-size: 18px;
      cursor: pointer;
    }
  `,
})
export class EdgeNotchDemo {
  protected readonly notch = edgeNotchShape;
  protected readonly arrows = rubyArrowUpDown;
  protected readonly plus = rubyPlus;
  protected readonly home = rubyHouse;
  protected readonly search = rubySearch;
  protected readonly bell = rubyBell;
  protected readonly user = rubyUser;
}
