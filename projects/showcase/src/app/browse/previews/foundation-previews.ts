import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChild, viewChildren } from '@angular/core';
import {
  RuBadge,
  RuContentSwap,
  RuFuse,
  RuIcon,
  RuIconData,
  RuIndicator,
  RuInteractive,
  RuLayer,
  RuLayerLevel,
  RuShape,
  RuSlidingNumber,
  RuTone,
  bridgeShape,
  ruBell,
  ruBellOff,
  ruCheck,
  ruEye,
  ruEyeOff,
  ruHeart,
  ruLink,
  ruLock,
  ruLockOpen,
  ruMoon,
  ruPause,
  ruPlay,
  ruSearch,
  ruSun,
  ruTriangleAlert,
  ruUnlink,
  ruVolume2,
  ruVolumeX,
} from '@ruby/ui';
import { previewLoop } from '../preview';
import { hot, press } from './sim';

/** One hue's ten steps; the ramp crossfades from hue to hue while a status badge changes tone. */
@Component({
  selector: 'sc-colors-preview',
  imports: [RuBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ramp">
      @for (step of steps; track step) {
        <i [style.background]="'var(--' + hue() + '-' + step + ')'"></i>
      }
    </div>
    <ru-badge [tone]="status().tone">{{ status().label }}</ru-badge>
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 18px; width: min(100%, 240px); }
    .ramp { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; width: 100%; }
    i { height: 26px; border-radius: 7px; box-shadow: inset 0 0 0 1px var(--row-line); transition: background-color var(--t-morph) var(--ease-io); }
  `,
})
export class ColorsPreview {
  protected readonly steps = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
  private readonly runs: { hue: string; tone: RuTone; label: string }[] = [
    { hue: 'ruby', tone: 'accent', label: 'Brand' },
    { hue: 'green', tone: 'success', label: 'Saved' },
    { hue: 'amber', tone: 'warning', label: 'Check' },
    { hue: 'blue', tone: 'info', label: 'Note' },
    { hue: 'red', tone: 'danger', label: 'Failed' },
  ];
  private readonly at = signal(0);
  protected readonly hue = computed(() => this.runs[this.at()].hue);
  protected readonly status = computed(() => this.runs[this.at()]);

  constructor() {
    previewLoop(this.runs.map((_, i) => () => this.at.set(i)));
  }
}

/** The five layers side by side, from the recessed well to the float; the named one is ringed. */
@Component({
  selector: 'sc-layers-preview',
  imports: [RuShape, RuLayer, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tiles">
      @for (t of tiles; track t.level; let i = $index) {
        <span class="tile" ruShape [ruLayer]="t.level" [class.on]="at() === i">{{ t.sign }}</span>
      }
    </div>
    <ru-content-swap class="name" [key]="at()" [direction]="1">{{ tiles[at()].name }}</ru-content-swap>
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 14px; }
    .tiles { display: flex; align-items: center; gap: 10px; }
    .tile {
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      color: var(--fg-3);
      font-variant-numeric: tabular-nums;
      transition: color var(--t-hover) var(--ease-out);
    }
    .tile.on { --s-focus: 1; color: var(--fg); }
    .name { font-size: 13px; font-weight: 500; color: var(--fg-2); }
  `,
})
export class LayersPreview {
  protected readonly tiles: { level: RuLayerLevel; sign: string; name: string }[] = [
    { level: -2, sign: '−2', name: 'Well' },
    { level: -1, sign: '−1', name: 'Field' },
    { level: 0, sign: '0', name: 'Ground' },
    { level: 1, sign: '+1', name: 'Raised' },
    { level: 2, sign: '+2', name: 'Float' },
  ];
  protected readonly at = signal(3);

  constructor() {
    previewLoop([3, 4, 0, 1, 2].map((i) => () => this.at.set(i)), 1800);
  }
}

/** Two cards joined by a concave waist pinch off with a bounce and join again. */
@Component({
  selector: 'sc-shape-preview',
  imports: [RuShape, RuLayer, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pair" [ruShape]="bridge" [ruShapeTargets]="[top, bottom]" ruLayer="1">
      <div #top class="card"><span>From</span><b>1,250</b></div>
      <div #bottom class="card"><span>To</span><b>0.42</b></div>
    </div>
    <span class="round" ruShape ruLayer="1" ruPaint="control"><ru-icon [icon]="joined() ? link : unlink" morph="spring" /></span>
  `,
  styles: `
    :host { display: flex; align-items: center; gap: 14px; }
    .pair { display: flex; flex-direction: column; gap: 16px; width: 168px; --neck: 72px; }
    .card { display: flex; align-items: baseline; justify-content: space-between; height: 48px; box-sizing: border-box; padding: 15px 16px 0; border-radius: var(--r-card); }
    .card span { font-size: 12px; color: var(--fg-2); }
    .card b { font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .round { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; color: var(--fg); font-size: 15px; }
  `,
})
export class ShapePreview {
  protected readonly bridge = bridgeShape;
  protected readonly link = ruLink;
  protected readonly unlink = ruUnlink;
  protected readonly joined = signal(true);
  private readonly shape = viewChild.required(RuShape);

  constructor() {
    const set = (joined: boolean) => () => {
      this.joined.set(joined);
      // Past zero, so the bounce cannot rejoin the halves once they snap apart.
      void this.shape().animateTo({ '--neck': joined ? 72 : -12 });
    };
    previewLoop([set(true), set(false)]);
  }
}

/** A pointer that is not there: hover sinks half a pixel, press goes one pixel down, on each layer. */
@Component({
  selector: 'sc-interactions-preview',
  imports: [RuShape, RuLayer, RuInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="pill" ruShape ruInteractive ruLayer="1" ruPaint="control">Save</span>
    <span class="pill primary" ruShape ruInteractive ruLayer="1" ruPaint="primary">Publish</span>
    <span class="pill field" ruShape ruInteractive ruLayer="-1">Field</span>
  `,
  styles: `
    :host { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
    .pill { display: inline-flex; align-items: center; height: 34px; padding: 0 16px; border-radius: var(--r); font-size: 13px; font-weight: 500; color: var(--fg); }
    .primary { color: var(--pri-fg); }
    .field { color: var(--fg-3); }
  `,
})
export class InteractionsPreview {
  private readonly pills = viewChildren(RuInteractive, { read: ElementRef });

  constructor() {
    const show = (i: number | null, down = false) => () => {
      this.pills().forEach((p, j) => {
        hot(p.nativeElement, i === j);
        press(p.nativeElement, down && i === j);
      });
      return down ? 500 : 1100;
    };
    previewLoop([show(null), show(0), show(0, true), show(0), show(1), show(1, true), show(1), show(2), show(2, true), show(2)]);
  }
}

/** The thumb springs to each pick and blurs along its path. */
@Component({
  selector: 'sc-sliding-indicator-preview',
  imports: [RuShape, RuLayer, RuIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="track" ruShape ruLayer="-1">
      <span class="thumb" [ruIndicator]="items()[at()]" ruShape ruLayer="1" ruPaint="control"></span>
      @for (o of options; track o; let i = $index) {
        <span #item class="item" [class.on]="at() === i">{{ o }}</span>
      }
    </div>
  `,
  styles: `
    .track { position: relative; display: inline-flex; padding: 3px; border-radius: var(--r); }
    .thumb { border-radius: var(--r); }
    .item { position: relative; z-index: 1; display: grid; place-items: center; height: 30px; padding: 0 12px; font-size: 13px; font-weight: 500; color: var(--fg-2); transition: color var(--t-hover) var(--ease-out); }
    .item.on { color: var(--fg); }
  `,
})
export class SlidingIndicatorPreview {
  protected readonly options = ['Inbox', 'Drafts', 'Sent', 'Spam'];
  protected readonly at = signal(0);
  protected readonly items = viewChildren<ElementRef<HTMLElement>>('item');

  constructor() {
    previewLoop([0, 2, 1, 3].map((i) => () => this.at.set(i)), 1600);
  }
}

/** Neighbours that are on merge into one surface, stretching and splitting on the spring. */
@Component({
  selector: 'sc-fuse-preview',
  imports: [RuShape, RuLayer, RuFuse],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tray" ruShape ruLayer="-1">
      <ru-fuse [items]="boxes()" [on]="on()" />
      @for (label of labels; track label; let i = $index) {
        <span #box class="box" [class.on]="on()[i]">{{ label }}</span>
      }
    </div>
  `,
  styles: `
    .tray { position: relative; display: inline-flex; gap: 4px; padding: 4px; border-radius: calc(var(--r-tip) + 4px); }
    .box { position: relative; z-index: 1; display: grid; place-items: center; min-width: 36px; height: 34px; padding: 0 8px; box-sizing: border-box; border-radius: var(--r-tip); font-size: 13px; font-weight: 600; color: var(--fg-3); transition: color var(--t-hover) var(--ease-out); }
    .box.on { color: var(--fg); }
  `,
})
export class FusePreview {
  protected readonly labels = ['M', 'T', 'W', 'T', 'F'];
  protected readonly boxes = viewChildren<ElementRef<HTMLElement>>('box');
  protected readonly on = signal([true, true, false, false, true]);

  constructor() {
    const patterns = [
      [true, true, false, false, true],
      [true, true, true, false, true],
      [true, true, true, true, true],
      [false, true, false, true, false],
      [false, true, true, true, false],
    ];
    previewLoop(patterns.map((p) => () => this.on.set(p)));
  }
}

/** Content moves in the direction of travel: forward slides up, back slides down. */
@Component({
  selector: 'sc-motion-preview',
  imports: [RuSlidingNumber, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-sliding-number class="num" [value]="at() + 1" [direction]="dir()" />
    <ru-content-swap class="label" [key]="at()" [direction]="dir()">{{ stages[at()] }}</ru-content-swap>
  `,
  styles: `
    :host { display: flex; align-items: baseline; gap: 12px; }
    .num { font-size: 40px; font-weight: 650; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; color: var(--fg); }
    .label { font-size: 17px; font-weight: 500; color: var(--fg-2); min-width: 72px; }
  `,
})
export class MotionPreview {
  protected readonly stages = ['Draft', 'Review', 'Ship'];
  protected readonly at = signal(0);
  protected readonly dir = signal<1 | -1>(1);

  constructor() {
    const go = (i: number) => () => {
      this.dir.set(i >= this.at() ? 1 : -1);
      this.at.set(i);
    };
    previewLoop([go(0), go(1), go(2), go(1)]);
  }
}

/** What the announcer reads out, polite or assertive. */
@Component({
  selector: 'sc-services-preview',
  imports: [RuShape, RuLayer, RuIcon, RuBadge, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="well" ruShape ruLayer="-1">
      <ru-icon class="icon" [icon]="said().urgent ? alert : bell" />
      <ru-content-swap class="text" [key]="at()" axis="y" [direction]="1">{{ said().text }}</ru-content-swap>
      <ru-badge [tone]="said().urgent ? 'danger' : 'neutral'">{{ said().urgent ? 'Assertive' : 'Polite' }}</ru-badge>
    </div>
  `,
  styles: `
    :host { width: min(100%, 250px); }
    .well { display: flex; align-items: center; gap: 10px; height: 44px; padding: 0 10px 0 14px; border-radius: var(--r); }
    .icon { flex: none; font-size: 16px; color: var(--fg-2); }
    .text { flex: 1; min-width: 0; font-size: 13px; color: var(--fg); white-space: nowrap; }
  `,
})
export class ServicesPreview {
  private readonly lines = [
    { text: 'Saved', urgent: false },
    { text: '3 new messages', urgent: false },
    { text: 'Upload failed', urgent: true },
  ];
  protected readonly bell = ruBell;
  protected readonly alert = ruTriangleAlert;
  protected readonly at = signal(0);
  protected readonly said = computed(() => this.lines[this.at()]);

  constructor() {
    previewLoop(this.lines.map((_, i) => () => this.at.set(i)));
  }
}

/** One icon morphs into the next; below, pairs flip one after another. */
@Component({
  selector: 'sc-icons-preview',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-icon class="hero" [icon]="hero()" />
    <div class="pairs">
      @for (pair of pairs; track $index; let i = $index) {
        <ru-icon [icon]="pair[flipped()[i] ? 1 : 0]" />
      }
    </div>
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 18px; color: var(--fg); }
    .hero { font-size: 52px; }
    .pairs { display: flex; gap: 22px; font-size: 20px; color: var(--fg-2); }
  `,
})
export class IconsPreview {
  private readonly heroes: RuIconData[] = [ruPlay, ruPause, ruHeart, ruSearch, ruCheck];
  protected readonly pairs: [RuIconData, RuIconData][] = [
    [ruEye, ruEyeOff],
    [ruBell, ruBellOff],
    [ruLock, ruLockOpen],
    [ruSun, ruMoon],
    [ruVolume2, ruVolumeX],
  ];
  private readonly at = signal(0);
  protected readonly hero = computed(() => this.heroes[this.at() % this.heroes.length]);
  protected readonly flipped = signal(this.pairs.map(() => false));

  constructor() {
    const reset = () => {
      this.at.set(0);
      this.flipped.set(this.pairs.map(() => false));
    };
    // Each step morphs the large icon once and flips the next pair: every pair flips and flips back.
    const flips = Array.from({ length: this.pairs.length * 2 - 1 }, (_, k) => () => {
      this.at.set(k + 1);
      this.flipped.update((f) => f.map((on, j) => (j === k % this.pairs.length ? !on : on)));
    });
    previewLoop([reset, ...flips], 1400);
  }
}
