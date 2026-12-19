import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import {
  RubyAnimateHeight,
  RubyContentSwap,
  RubyLayout,
  RubyProgressiveBlur,
  RubySpotlight,
  RubyStagger,
  RubyTextLoop,
  RubyTextReveal,
  RubyTextScramble,
  RubyTextShimmer,
} from '@reazndev/ruby-ui/effects';
import {
  rubyArrowUpRight,
  rubyBell,
  rubyCheck,
  rubyChevronLeft,
  rubyChevronRight,
  rubyCopy,
  RubyIcon,
  rubySparkles,
} from '@reazndev/ruby-ui/icons';
import { previewLoop, PreviewState } from '@showcase/browse/preview';
import { GUEST } from '@showcase/pages/demo-people';

/** Rows come and go; the card's height follows instead of jumping. */
@Component({
  selector: 'sc-animate-height-preview',
  imports: [RubyShape, RubyLayer, RubyAnimateHeight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fx-card"
      rubyShape
      rubyLayer="-1"
      rubyAnimateHeight
    >
      @for (row of rows.slice(0, count()); track row) {
        <div class="row">{{ row }}</div>
      }
    </div>
  `,
  styleUrls: ['../../pages/fx-shared/fx.scss'],
  styles: `
    :host {
      width: min(100%, 220px);
      align-self: start;
    }
    .fx-card {
      gap: 0;
      padding: 4px 0;
    }
    .row {
      padding: 7px 16px;
      font-size: 13px;
    }
    .row + .row {
      box-shadow: inset 0 1px 0 var(--row-line);
    }
  `,
})
export class AnimateHeightPreview {
  protected readonly rows = ['Design review', 'Ship tokens', 'Port the toast', 'Motion audit'];
  protected readonly count = signal(2);

  constructor() {
    previewLoop([2, 4, 1, 3].map((n) => () => this.count.set(n)));
  }
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** A copy button swaps its label up and down; the month slides in the direction of travel. */
@Component({
  selector: 'sc-content-swap-preview',
  imports: [RubyButton, RubyIconButton, RubyIcon, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button rubyButton>
      <ruby-content-swap
        axis="y"
        [key]="copied()"
        [direction]="copied() ? 1 : -1"
      >
        @if (copied()) {
          <span class="label"><ruby-icon [icon]="check" />Copied</span>
        } @else {
          <span class="label"><ruby-icon [icon]="copy" />Copy link</span>
        }
      </ruby-content-swap>
    </button>
    <div class="pager">
      <button
        rubyIconButton
        round
        [icon]="prev"
        aria-label="Previous month"
      ></button>
      <ruby-content-swap
        class="month"
        [key]="month()"
        [direction]="dir()"
        >{{ months[month()] }}</ruby-content-swap
      >
      <button
        rubyIconButton
        round
        [icon]="next"
        aria-label="Next month"
      ></button>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 22px;
    }
    .label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .pager {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .month {
      justify-items: center;
      min-width: 96px;
      font-size: 15px;
      font-weight: 600;
    }
  `,
})
export class ContentSwapPreview {
  protected readonly months = MONTHS;
  protected readonly copy = rubyCopy;
  protected readonly check = rubyCheck;
  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;
  protected readonly copied = signal(false);
  protected readonly month = signal(10);
  protected readonly dir = signal(1);

  constructor() {
    const step = (dir: number) => () => {
      this.dir.set(dir);
      this.month.update((m) => (m + dir + 12) % 12);
    };
    previewLoop([
      () => this.copied.set(false),
      () => this.copied.set(true),
      () => this.copied.set(false),
      step(1),
      step(1),
      step(-1),
      step(-1),
    ]);
  }
}

/**
 * Words cycle in place, letter by letter, and the line's width follows. The text loop keeps its
 * own timer and changes words even at Instant, so it is mounted only while the card plays; the
 * rest of the time the first word stands still.
 */
@Component({
  selector: 'sc-text-loop-preview',
  imports: [RubyTextLoop],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p>
      Feels
      @if (playing()) {
        <ruby-text-loop
          class="word"
          [words]="words"
        />
      } @else {
        <span class="word">{{ words[0] }}</span>
      }
    </p>
  `,
  styles: `
    p {
      margin: 0;
      font-size: 28px;
      font-weight: 650;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .word {
      color: var(--accent-fg);
    }
  `,
})
export class TextLoopPreview {
  protected readonly playing = inject(PreviewState).playing;
  protected readonly words = ['tactile', 'quick', 'quiet', 'precise'];
}

/** A working label sweeps with light while what it says changes. */
@Component({
  selector: 'sc-text-shimmer-preview',
  imports: [RubyIcon, RubyTextShimmer, RubyContentSwap, RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="status">
      <ruby-icon
        class="fx-muted"
        [icon]="sparkles"
      />
      <ruby-content-swap
        axis="y"
        [key]="label()"
        ><span rubyTextShimmer>{{ label() }}</span></ruby-content-swap
      >
    </span>
    <div
      class="fx-card"
      rubyShape
      rubyLayer="-1"
      ><span rubyTextShimmer>Searching 14 files…</span></div
    >
  `,
  styleUrls: ['../../pages/fx-shared/fx.scss'],
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 18px;
    }
    .status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 15px;
      font-weight: 500;
    }
    .fx-card {
      padding: 12px 16px;
      font-size: 13px;
    }
  `,
})
export class TextShimmerPreview {
  protected readonly sparkles = rubySparkles;
  protected readonly label = signal('Thinking');

  constructor() {
    previewLoop(['Thinking', 'Reading files', 'Writing'].map((l) => () => this.label.set(l)));
  }
}

/** Rows rise in one after another; the list mounts again for each run. */
@Component({
  selector: 'sc-in-view-preview',
  imports: [RubyShape, RubyLayer, RubyStagger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (r of [run()]; track 'run:' + r) {
      <ul
        rubyStagger
        [rubyStaggerStep]="step()"
      >
        @for (item of items; track item) {
          <li
            class="fx-card"
            rubyShape
            rubyLayer="-1"
            >{{ item }}</li
          >
        }
      </ul>
    }
  `,
  styleUrls: ['../../pages/fx-shared/fx.scss'],
  styles: `
    :host {
      width: min(100%, 220px);
    }
    ul {
      display: grid;
      gap: 6px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .fx-card {
      padding: 9px 14px;
      font-size: 13px;
    }
  `,
})
export class InViewPreview {
  protected readonly items = ['Tokens', 'Shape engine', 'Motion', 'Icons'];
  protected readonly run = signal(0);
  protected readonly step = signal(50);

  constructor() {
    previewLoop(
      [50, 100, 25].map((ms) => () => {
        this.step.set(ms);
        this.run.update((r) => r + 1);
        return 2600;
      }),
    );
  }
}

const ORDERS = [
  ['Design', 'Motion', 'Tokens', 'Icons', 'Shape', 'Docs'],
  ['Shape', 'Design', 'Docs', 'Motion', 'Icons', 'Tokens'],
  ['Icons', 'Docs', 'Motion', 'Tokens', 'Design', 'Shape'],
];

/** Chips glide to their new places; the note grows and moves across. */
@Component({
  selector: 'sc-layout-preview',
  imports: [RubyShape, RubyLayer, RubyLayout, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chips">
      @for (chip of chips(); track chip) {
        <span
          class="chip"
          rubyShape
          rubyLayer="-1"
          rubyLayout
          >{{ chip }}</span
        >
      }
    </div>
    <div
      class="dock"
      [class.open]="open()"
    >
      <div
        class="note"
        rubyShape
        rubyLayer="-1"
        rubyLayout
      >
        <ruby-icon [icon]="bell" />
        @if (open()) {
          <span><b>3 new</b> · {{ guest.first }} mentioned you</span>
        } @else {
          <b>3</b>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 18px;
      width: min(100%, 250px);
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .chip {
      padding: 4px 11px;
      border-radius: var(--r);
      font-size: 12px;
      color: var(--fg-2);
    }
    .dock {
      display: flex;
      justify-content: flex-end;
    }
    .dock.open {
      justify-content: flex-start;
    }
    .note {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 13px;
      border-radius: var(--r-card);
      font-size: 13px;
    }
    .note ruby-icon {
      flex: none;
      color: var(--accent-fg);
      font-size: 15px;
    }
    .note span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `,
})
export class LayoutPreview {
  protected readonly guest = GUEST;
  protected readonly bell = rubyBell;
  protected readonly chips = signal(ORDERS[0]);
  protected readonly open = signal(false);

  constructor() {
    previewLoop([
      () => {
        this.chips.set(ORDERS[0]);
        this.open.set(false);
      },
      () => this.chips.set(ORDERS[1]),
      () => this.open.set(true),
      () => this.chips.set(ORDERS[2]),
      () => this.open.set(false),
    ]);
  }
}

const LINES = ['Deploying to production', 'Build passed in 42s', 'main is live'];

/** A status line scrambles into each new message; a sentence reveals word by word under it. */
@Component({
  selector: 'sc-text-scramble-preview',
  imports: [RubyTextScramble, RubyTextReveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-text-scramble
      class="line"
      [text]="lines[index()]"
    />
    @for (r of [index()]; track 'run:' + r) {
      <ruby-text-reveal
        class="quote"
        text="Text that arrives instead of appearing."
      />
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 14px;
      width: min(100%, 240px);
    }
    .line {
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }
    .quote {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.25;
      letter-spacing: -0.02em;
      color: var(--fg-2);
    }
  `,
})
export class TextScramblePreview {
  protected readonly lines = LINES;
  protected readonly index = signal(0);

  constructor() {
    previewLoop(LINES.map((_, i) => () => this.index.set(i)));
  }
}

/**
 * The light drifts across the card as if a pointer moved over it. The preview moves the
 * spotlight's own position properties; registering them lets the light glide between points.
 */
@Component({
  selector: 'sc-spotlight-preview',
  imports: [RubyShape, RubyLayer, RubySpotlight, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="fx-card"
      rubyShape
      rubyLayer="-1"
      rubySpotlight
      [style.--ruby-spot-x]="spot()?.x"
      [style.--ruby-spot-y]="spot()?.y"
      [attr.data-spot]="spot() ? '' : null"
    >
      <b>Ruby Labs</b>
      <span class="fx-muted">Design system and motion.</span>
      <span class="link">Open <ruby-icon [icon]="arrow" /></span>
    </article>
  `,
  styleUrls: ['../../pages/fx-shared/fx.scss'],
  styles: `
    @property --ruby-spot-x {
      syntax: '<length-percentage>';
      inherits: true;
      initial-value: 50%;
    }
    @property --ruby-spot-y {
      syntax: '<length-percentage>';
      inherits: true;
      initial-value: 50%;
    }
    :host {
      width: min(100%, 230px);
    }
    .fx-card {
      min-height: 130px;
      justify-content: flex-end;
      gap: 6px;
      transition:
        --ruby-spot-x calc(var(--t-morph) * 2) var(--ease-io),
        --ruby-spot-y calc(var(--t-morph) * 2) var(--ease-io);
    }
    .link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: var(--accent-fg);
      font-weight: 500;
    }
  `,
})
export class SpotlightPreview {
  protected readonly arrow = rubyArrowUpRight;
  protected readonly spot = signal<{ x: string; y: string } | null>(null);

  constructor() {
    const at = (x: number, y: number) => () => {
      this.spot.set({ x: `${x}%`, y: `${y}%` });
      return 1300;
    };
    previewLoop([() => this.spot.set(null), at(24, 28), at(78, 36), at(62, 82), at(20, 70)]);
  }
}

const NOTES = [
  ['Tokens', 'Four layers, two themes'],
  ['Shape engine', 'G2 corners'],
  ['Motion', 'One global speed'],
  ['Icons', 'Any icon into any other'],
  ['Effects', 'Sliding numbers'],
  ['Toasts', 'Swipe to dismiss'],
  ['Charts', 'Morphing ranges'],
];

/** A list glides under top and bottom blurs that deepen and ease off. */
@Component({
  selector: 'sc-progressive-blur-preview',
  imports: [RubyShape, RubyLayer, RubyProgressiveBlur],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="list"
      [style.translate]="'0 ' + offset() + 'px'"
    >
      @for (n of notes; track n[0]) {
        <div
          class="fx-card"
          rubyShape
          rubyLayer="-1"
        >
          <b>{{ n[0] }}</b>
          <span class="fx-muted">{{ n[1] }}</span>
        </div>
      }
    </div>
    <ruby-progressive-blur
      side="top"
      [blur]="blur()"
    />
    <ruby-progressive-blur
      side="bottom"
      [blur]="blur()"
    />
  `,
  styleUrls: ['../../pages/fx-shared/fx.scss'],
  styles: `
    :host {
      position: absolute;
      inset: 0;
      overflow: hidden;
    }
    .list {
      display: grid;
      gap: 8px;
      width: min(100% - 32px, 220px);
      margin: 16px auto;
      transition: translate calc(var(--t-morph) * 2) var(--ease-io);
    }
    .fx-card {
      gap: 2px;
      padding: 10px 14px;
      font-size: 13px;
    }
    ruby-progressive-blur {
      --ruby-blur-size: 56px;
    }
  `,
})
export class ProgressiveBlurPreview {
  protected readonly notes = NOTES;
  protected readonly offset = signal(0);
  protected readonly blur = signal(12);

  constructor() {
    const go = (offset: number, blur: number) => () => {
      this.offset.set(offset);
      this.blur.set(blur);
    };
    previewLoop([go(0, 12), go(-120, 12), go(-240, 20), go(-120, 6)]);
  }
}
