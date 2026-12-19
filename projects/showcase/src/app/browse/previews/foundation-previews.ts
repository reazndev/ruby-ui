import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  signal,
  viewChildren,
} from '@angular/core';
import {
  notchShape,
  RubyFuse,
  RubyIndicator,
  RubyInteractive,
  RubyLayer,
  type RubyLayerLevel,
  RubyShape,
} from '@reazndev/ruby-ui';
import { RubyBadge, type RubyTone } from '@reazndev/ruby-ui/display';
import { RubyContentSwap, RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import {
  rubyBell,
  rubyBellOff,
  rubyCheck,
  rubyEye,
  rubyEyeOff,
  rubyHeart,
  RubyIcon,
  type RubyIconData,
  rubyLock,
  rubyLockOpen,
  rubyMoon,
  rubyPause,
  rubyPlay,
  rubyPlus,
  rubySearch,
  rubySun,
  rubyTriangleAlert,
  rubyVolume2,
  rubyVolumeX,
} from '@reazndev/ruby-ui/icons';
import { previewLoop } from '@showcase/browse/preview';

import { hot, press } from './sim';

/** One hue's ten steps; the ramp crossfades from hue to hue while a status badge changes tone. */
@Component({
  selector: 'sc-colors-preview',
  imports: [RubyBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ramp">
      @for (step of steps; track step) {
        <i [style.background]="'var(--' + hue() + '-' + step + ')'"></i>
      }
    </div>
    <ruby-badge [tone]="status().tone">{{ status().label }}</ruby-badge>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 18px;
      min-width: 0;
      width: min(100%, 240px);
    }
    .ramp {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 4px;
      width: 100%;
    }
    i {
      height: 26px;
      border-radius: 7px;
      box-shadow: inset 0 0 0 1px var(--row-line);
      transition: background-color var(--t-morph) var(--ease-io);
    }
  `,
})
export class ColorsPreview {
  protected readonly steps = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
  private readonly runs: Array<{ hue: string; tone: RubyTone; label: string }> = [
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

/** The four layers side by side, from the well to the float; the named one is ringed. */
@Component({
  selector: 'sc-layers-preview',
  imports: [RubyShape, RubyLayer, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="levels">
      @for (t of tiles; track t.level; let i = $index) {
        <span
          class="level"
          rubyShape
          [rubyLayer]="t.level"
          [class.on]="at() === i"
          >{{ t.sign }}</span
        >
      }
    </div>
    <ruby-content-swap
      class="caption"
      [key]="at()"
      [direction]="1"
      >{{ tiles[at()].name }}</ruby-content-swap
    >
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 14px;
    }
    .levels {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .level {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
      color: var(--fg-3);
      font-variant-numeric: tabular-nums;
      transition: color var(--t-hover) var(--ease-out);
    }
    .level.on {
      --s-focus: 1;
      color: var(--fg);
    }
    .caption {
      font-size: 13px;
      font-weight: 500;
      color: var(--fg-2);
    }
  `,
})
export class LayersPreview {
  protected readonly tiles: Array<{ level: RubyLayerLevel; sign: string; name: string }> = [
    { level: -2, sign: '−2', name: 'Well in a card' },
    { level: -1, sign: '−1', name: 'Card and field' },
    { level: 0, sign: '0', name: 'Ground' },
    { level: 1, sign: '+1', name: 'Float' },
  ];
  protected readonly at = signal(2);

  constructor() {
    previewLoop(
      [2, 3, 0, 1].map((i) => () => this.at.set(i)),
      1800,
    );
  }
}

/** A card notched around its corner button grows and shrinks; the concave notch follows the corner. */
@Component({
  selector: 'sc-shape-preview',
  imports: [RubyShape, RubyLayer, RubyIcon, RubySlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.wide]': 'wide()' },
  template: `
    <div
      class="card"
      [rubyShape]="notch"
      [rubyShapeTarget]="corner"
      rubyLayer="-1"
    >
      <span class="label">Credits</span>
      <ruby-sliding-number
        class="num"
        [value]="wide() ? 12480 : 96"
      />
    </div>
    <span
      #corner
      class="corner"
      rubyShape
      rubyLayer="1"
      rubyPaint="control"
      ><ruby-icon [icon]="plus"
    /></span>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      width: 150px;
      transition: width var(--t-morph) var(--ease-io);
    }
    :host(.wide) {
      width: 220px;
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
    .num {
      font-size: 30px;
      font-weight: 650;
      letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
    }
    .corner {
      position: absolute;
      top: 0;
      right: 0;
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      border-radius: var(--r);
      color: var(--fg);
      font-size: 16px;
      transition:
        width var(--t-morph) var(--ease-io),
        height var(--t-morph) var(--ease-io);
    }
    :host(.wide) .corner {
      width: 42px;
      height: 42px;
    }
  `,
})
export class ShapePreview {
  protected readonly notch = notchShape;
  protected readonly plus = rubyPlus;
  protected readonly wide = signal(true);

  constructor() {
    previewLoop([true, false].map((w) => () => this.wide.set(w)));
  }
}

/** A pointer that is not there: hover sinks half a pixel, press goes one pixel down, on each layer. */
@Component({
  selector: 'sc-interactions-preview',
  imports: [RubyShape, RubyLayer, RubyInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="pill"
      rubyShape
      rubyInteractive
      rubyLayer="1"
      rubyPaint="control"
      >Save</span
    >
    <span
      class="pill primary"
      rubyShape
      rubyInteractive
      rubyLayer="1"
      rubyPaint="primary"
      >Publish</span
    >
    <span
      class="pill field"
      rubyShape
      rubyInteractive
      rubyLayer="-1"
      >Field</span
    >
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      height: 34px;
      padding: 0 16px;
      border-radius: var(--r);
      font-size: 13px;
      font-weight: 500;
      color: var(--fg);
    }
    .primary {
      color: var(--pri-fg);
    }
    .field {
      color: var(--fg-3);
    }
  `,
})
export class InteractionsPreview {
  private readonly pills = viewChildren<RubyInteractive, ElementRef<HTMLElement>>(RubyInteractive, {
    read: ElementRef,
  });

  constructor() {
    const show =
      (i: number | null, down = false) =>
      () => {
        this.pills().forEach((p, j) => {
          hot(p.nativeElement, i === j);
          press(p.nativeElement, down && i === j);
        });
        return down ? 500 : 1100;
      };
    previewLoop([
      show(null),
      show(0),
      show(0, true),
      show(0),
      show(1),
      show(1, true),
      show(1),
      show(2),
      show(2, true),
      show(2),
    ]);
  }
}

/** The thumb springs to each pick and blurs along its path. */
@Component({
  selector: 'sc-sliding-indicator-preview',
  imports: [RubyShape, RubyLayer, RubyIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="track"
      rubyShape
      rubyLayer="-1"
    >
      <span
        class="thumb"
        [rubyIndicator]="items()[at()]"
        rubyShape
        rubyLayer="1"
        rubyPaint="control"
      ></span>
      @for (o of options; track o; let i = $index) {
        <span
          #item
          class="item"
          [class.on]="at() === i"
          >{{ o }}</span
        >
      }
    </div>
  `,
  styles: `
    .track {
      position: relative;
      display: inline-flex;
      padding: 3px;
      border-radius: var(--r);
    }
    .thumb {
      border-radius: var(--r);
    }
    .item {
      position: relative;
      z-index: 1;
      display: grid;
      place-items: center;
      height: 30px;
      padding: 0 10px;
      font-size: 13px;
      font-weight: 500;
      color: var(--fg-2);
      transition: color var(--t-hover) var(--ease-out);
    }
    .item.on {
      color: var(--fg);
    }
  `,
})
export class SlidingIndicatorPreview {
  protected readonly options = ['Inbox', 'Drafts', 'Sent', 'Spam'];
  protected readonly at = signal(0);
  protected readonly items = viewChildren<ElementRef<HTMLElement>>('item');

  constructor() {
    previewLoop(
      [0, 2, 1, 3].map((i) => () => this.at.set(i)),
      1600,
    );
  }
}

/** Neighbours that are on merge into one surface, stretching and splitting on the spring. */
@Component({
  selector: 'sc-fuse-preview',
  imports: [RubyShape, RubyLayer, RubyFuse],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="tray"
      rubyShape
      rubyLayer="-1"
    >
      <ruby-fuse
        [items]="boxes()"
        [on]="on()"
      />
      @for (label of labels; track $index; let i = $index) {
        <span
          #box
          class="box"
          [class.on]="on()[i]"
          >{{ label }}</span
        >
      }
    </div>
  `,
  styles: `
    .tray {
      position: relative;
      display: inline-flex;
      gap: 4px;
      padding: 4px;
      border-radius: calc(var(--r-tip) + 4px);
    }
    .box {
      position: relative;
      z-index: 1;
      display: grid;
      place-items: center;
      min-width: 36px;
      height: 34px;
      padding: 0 8px;
      box-sizing: border-box;
      border-radius: var(--r-tip);
      font-size: 13px;
      font-weight: 600;
      color: var(--fg-3);
      transition: color var(--t-hover) var(--ease-out);
    }
    .box.on {
      color: var(--fg);
    }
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
  imports: [RubySlidingNumber, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-sliding-number
      class="num"
      [value]="at() + 1"
      [direction]="dir()"
    />
    <ruby-content-swap
      class="label"
      [key]="at()"
      [direction]="dir()"
      >{{ stages[at()] }}</ruby-content-swap
    >
  `,
  styles: `
    :host {
      display: flex;
      align-items: baseline;
      gap: 12px;
    }
    .num {
      font-size: 40px;
      font-weight: 650;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: var(--fg);
    }
    .label {
      font-size: 17px;
      font-weight: 500;
      color: var(--fg-2);
      min-width: 72px;
    }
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
  imports: [RubyShape, RubyLayer, RubyIcon, RubyBadge, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="well"
      rubyShape
      rubyLayer="-1"
    >
      <ruby-icon
        class="icon"
        [icon]="said().urgent ? alert : bell"
      />
      <ruby-content-swap
        class="text"
        [key]="at()"
        axis="y"
        [direction]="1"
        >{{ said().text }}</ruby-content-swap
      >
      <ruby-badge [tone]="said().urgent ? 'danger' : 'neutral'">{{
        said().urgent ? 'Assertive' : 'Polite'
      }}</ruby-badge>
    </div>
  `,
  styles: `
    :host {
      min-width: 0;
      width: min(100%, 250px);
    }
    .well {
      display: flex;
      align-items: center;
      gap: 10px;
      height: 44px;
      padding: 0 10px 0 14px;
      border-radius: var(--r);
    }
    .icon {
      flex: none;
      font-size: 16px;
      color: var(--fg-2);
    }
    .text {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      font-size: 13px;
      color: var(--fg);
      white-space: nowrap;
    }
  `,
})
export class ServicesPreview {
  private readonly lines = [
    { text: 'Saved', urgent: false },
    { text: '3 new messages', urgent: false },
    { text: 'Upload failed', urgent: true },
  ];
  protected readonly bell = rubyBell;
  protected readonly alert = rubyTriangleAlert;
  protected readonly at = signal(0);
  protected readonly said = computed(() => this.lines[this.at()]);

  constructor() {
    previewLoop(this.lines.map((_, i) => () => this.at.set(i)));
  }
}

/** One icon morphs into the next; below, pairs flip one after another. */
@Component({
  selector: 'sc-icons-preview',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-icon
      class="hero"
      [icon]="hero()"
    />
    <div class="pairs">
      @for (pair of pairs; track $index; let i = $index) {
        <ruby-icon [icon]="pair[flipped()[i] ? 1 : 0]" />
      }
    </div>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 18px;
      color: var(--fg);
    }
    .hero {
      font-size: 52px;
    }
    .pairs {
      display: flex;
      gap: 22px;
      font-size: 20px;
      color: var(--fg-2);
    }
  `,
})
export class IconsPreview {
  private readonly heroes: RubyIconData[] = [rubyPlay, rubyPause, rubyHeart, rubySearch, rubyCheck];
  protected readonly pairs: Array<[RubyIconData, RubyIconData]> = [
    [rubyEye, rubyEyeOff],
    [rubyBell, rubyBellOff],
    [rubyLock, rubyLockOpen],
    [rubySun, rubyMoon],
    [rubyVolume2, rubyVolumeX],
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
