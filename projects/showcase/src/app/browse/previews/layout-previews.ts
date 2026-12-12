import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import {
  RubyAspectFrame,
  RubyBento,
  RubyBentoItem,
  RubyCard,
  RubyChip,
  RubyCluster,
  RubyContentSwap,
  RubyDescriptionList,
  RubyIcon,
  RubyIconButton,
  RubyLayout,
  RubyScrollArea,
  RubyScrollEdge,
  RubySection,
  RubySeparator,
  RubySlidingNumber,
  RubySplitPane,
  RubyStack,
  RubySurface,
  RubyShape,
  notchShape,
  rubyBold,
  rubyExpand,
  rubyFileText,
  rubyFolder,
  rubyItalic,
  rubyLink,
  rubySparkles,
  rubyUnderline,
} from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';
import { FIT } from './fit';

const LAYERS = [
  { n: -2, name: 'Well' },
  { n: -1, name: 'Card' },
  { n: 0, name: 'Ground' },
  { n: 1, name: 'Float' },
];

/** One box climbs the four layers; its label moves the way it travels. */
@Component({
  selector: 'sc-surface-preview',
  imports: [RubySurface, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tile" [rubySurface]="layer().n">
      <ruby-content-swap [key]="layer().n" [direction]="dir()" axis="y">
        <span class="label"><b>{{ layer().n > 0 ? '+' + layer().n : layer().n }}</b>{{ layer().name }}</span>
      </ruby-content-swap>
    </div>
  `,
  styles: `
    .tile { display: grid; align-items: end; width: 140px; height: 112px; padding: 12px 14px; box-sizing: border-box; border-radius: 16px; }
    .label { display: flex; align-items: baseline; gap: 6px; padding: 4px 0; font-size: 12px; color: var(--fg-3); }
    b { font-size: 20px; font-weight: 650; color: var(--fg); font-variant-numeric: tabular-nums; }
  `,
})
export class SurfacePreview {
  private readonly index = signal(2);
  protected readonly layer = computed(() => LAYERS[this.index()]);
  /** Climbing moves the label up (new from above), descending moves it down. */
  protected readonly dir = signal(-1);

  constructor() {
    const go = (i: number) => () => {
      this.dir.set(i > this.index() ? -1 : 1);
      this.index.set(i);
    };
    previewLoop([2, 3, 1, 0, 1].map(go));
  }
}

/** The density knob scales every gap; stack and cluster reflow with it. */
@Component({
  selector: 'sc-stack-preview',
  imports: [RubyStack, RubyCluster, RubyChip, RubyLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="all" [style.--density]="density()">
      <ruby-stack gap="3">
        @for (w of bars; track $index) {
          <span class="bar" rubyLayout [style.width.%]="w"></span>
        }
      </ruby-stack>
      <ruby-cluster gap="2">
        @for (t of tags; track t) {
          <ruby-chip variant="sunken" rubyLayout>{{ t }}</ruby-chip>
        }
      </ruby-cluster>
    </div>
  `,
  styles: `
    :host { width: min(100%, 250px); }
    .all { display: grid; gap: calc(16px * var(--density)); }
    .bar { display: block; height: 18px; border-radius: 7px; background: var(--l-n1-bg); box-shadow: var(--l-n1); }
  `,
})
export class StackPreview {
  protected readonly bars = [100, 80, 60];
  protected readonly tags = ['Design', 'Motion', 'Shape', 'Tokens', 'Layers'];
  protected readonly density = signal(0.95);

  constructor() {
    previewLoop([0.95, 0.75, 1.3].map((d) => () => this.density.set(d)));
  }
}

/** A hairline between a heading and its line, and one between two toolbar groups. */
@Component({
  selector: 'sc-separator-preview',
  imports: [RubyCard, RubySeparator, RubyIconButton, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-card>
      <ruby-content-swap [key]="topic().title" axis="y">
        <span class="t">{{ topic().title }}</span>
      </ruby-content-swap>
      <ruby-separator />
      <ruby-content-swap [key]="topic().line" axis="y">
        <span class="m">{{ topic().line }}</span>
      </ruby-content-swap>
    </ruby-card>
    <div class="tools">
      <button rubyIconButton [icon]="icons.bold" aria-label="Bold"></button>
      <button rubyIconButton [icon]="icons.italic" aria-label="Italic"></button>
      <ruby-separator orientation="vertical" />
      <button rubyIconButton [icon]="icons.underline" aria-label="Underline"></button>
      <button rubyIconButton [icon]="icons.link" aria-label="Link"></button>
    </div>
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 14px; width: min(100%, 240px); }
    ruby-card { width: 100%; }
    .t { font-size: 15px; font-weight: 600; color: var(--fg); }
    .m { font-size: 13px; color: var(--fg-2); }
    .tools { display: flex; align-items: center; gap: 2px; height: 34px; }
    .tools ruby-separator { margin: 6px; }
  `,
})
export class SeparatorPreview {
  protected readonly icons = { bold: rubyBold, italic: rubyItalic, underline: rubyUnderline, link: rubyLink };
  private readonly topics = [
    { title: 'Notifications', line: 'Mentions and replies' },
    { title: 'Security', line: 'Two-factor is on' },
  ];
  protected readonly topic = signal(this.topics[0]);

  constructor() {
    previewLoop(this.topics.map((t) => () => this.topic.set(t)));
  }
}

const FOLDERS = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Design review', 'Roadmap', 'Billing', 'Changelog', 'Releases', 'Incidents', 'Hiring', 'Docs'];

/** The list scrolls by itself; the edges fade (then blur) only where there is more. */
@Component({
  selector: 'sc-scroll-area-preview',
  imports: [RubyCard, RubyScrollArea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-card class="box">
      <ruby-scroll-area class="area" [edge]="edge()">
        @for (f of folders; track f; let i = $index) {
          <div class="r"><span>{{ f }}</span><span class="n">{{ (i * 7 + 3) % 40 }}</span></div>
        }
      </ruby-scroll-area>
    </ruby-card>
  `,
  styles: `
    :host { width: min(100%, 230px); }
    .box { --card-pad: 6px; }
    .area { height: 150px; border-radius: 14px; }
    .r { display: flex; justify-content: space-between; align-items: center; height: 36px; padding: 0 12px; font-size: 13px; color: var(--fg); }
    .r + .r { border-top: 1px solid var(--row-line); }
    .n { font-size: 12px; color: var(--fg-3); font-variant-numeric: tabular-nums; }
  `,
})
export class ScrollAreaPreview {
  protected readonly folders = FOLDERS;
  protected readonly edge = signal<RubyScrollEdge>('fade');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    const scroll = (to: 'top' | 'middle' | 'end', edge: RubyScrollEdge) => () => {
      this.edge.set(edge);
      const vp = this.host.querySelector<HTMLElement>('.ruby-scroll-viewport');
      if (!vp) return;
      const max = vp.scrollHeight - vp.clientHeight;
      vp.scrollTo({ top: to === 'top' ? 0 : to === 'end' ? max : max / 2, behavior: 'smooth' });
    };
    previewLoop([scroll('top', 'fade'), scroll('middle', 'fade'), scroll('end', 'fade'), scroll('middle', 'blur'), scroll('top', 'blur'), scroll('middle', 'none')]);
  }
}

interface Arrangement {
  /** The hero tile's column and row span; the two small tiles fill the rest of the 2 × 2 grid. */
  hero: [number, number];
  /** Order of the three tiles in the grid. */
  order: ('hero' | 'stars' | 'issues')[];
}

const ARRANGEMENTS: Arrangement[] = [
  { hero: [1, 2], order: ['hero', 'stars', 'issues'] },
  { hero: [2, 1], order: ['hero', 'stars', 'issues'] },
  { hero: [1, 2], order: ['stars', 'hero', 'issues'] },
];

/** Cards trade spans and places; each glides to its new cell. */
@Component({
  selector: 'sc-bento-preview',
  imports: [RubyBento, RubyBentoItem, RubyCard, RubyIcon, RubySlidingNumber, RubyLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-bento [columns]="2" rowHeight="calc((100cqh - 12px) / 2)">
      <ruby-card rubyBentoItem rubyLayout [cols]="a().hero[0]" [rows]="a().hero[1]" [style.order]="a().order.indexOf('hero')">
        <div rubyCardHeader><ruby-icon [icon]="sparkles" /> Projects</div>
        <span class="hero">Ruby UI</span>
      </ruby-card>
      <ruby-card rubyBentoItem rubyLayout [style.order]="a().order.indexOf('stars')">
        <div rubyCardHeader>Stars</div>
        <ruby-sliding-number class="num" [value]="stars()" />
      </ruby-card>
      <ruby-card rubyBentoItem rubyLayout layer="0" [style.order]="a().order.indexOf('issues')">
        <div rubyCardHeader>Issues</div>
        <span class="num">14</span>
      </ruby-card>
    </ruby-bento>
  `,
  styles: `
    :host { position: absolute; inset: 14px; container-type: size; }
    ruby-bento { height: 100%; }
    ruby-card { --card-pad: 10px 12px; --card-gap: 2px; font-size: 13px; }
    .hero { margin-top: auto; font-size: 20px; font-weight: 650; letter-spacing: -0.02em; }
    .num { font-size: 20px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
  `,
})
export class BentoPreview {
  protected readonly sparkles = rubySparkles;
  private readonly index = signal(0);
  protected readonly a = computed(() => ARRANGEMENTS[this.index()]);
  protected readonly stars = signal(2481);

  constructor() {
    previewLoop(
      ARRANGEMENTS.map((_, i) => () => {
        this.index.set(i);
        this.stars.set(2481 + i * 17);
      }),
    );
  }
}

const RATIOS = ['7/5', '1', '16/9', '3/4'];
const PHOTOS = ['demo/pixel-dunes.jpg', 'demo/pixel-orbs.jpg', 'demo/pixel-ring.jpg'];

/** The frame resizes to each ratio without stretching its corners; the last adds a notched action. */
@Component({
  selector: 'sc-aspect-frame-preview',
  imports: [RubyAspectFrame, RubyIconButton, RubyLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-aspect-frame rubyLayout [ratio]="ratio()" [shape]="notched() ? notch : undefined" [shapeTarget]="notched() ? open : null">
      <img [src]="photo()" alt="" />
      <span #open rubyFrameAction class="act" [class.on]="notched()">
        <button rubyIconButton round variant="float" [icon]="expand" aria-label="Open"></button>
      </span>
    </ruby-aspect-frame>
  `,
  styles: `
    :host { display: grid; place-items: center; height: 100%; }
    ruby-aspect-frame { height: min(112px, 100%); --r-card: 18px; }
    .act { display: grid; border-radius: 50%; opacity: 0; transform: scale(0.6); transition: opacity var(--t-enter) var(--ease-out), transform var(--t-enter) var(--ease-spring); }
    .act.on { opacity: 1; transform: none; }
  `,
})
export class AspectFramePreview {
  protected readonly notch = notchShape;
  protected readonly expand = rubyExpand;
  private readonly step = signal(0);
  protected readonly ratio = computed(() => RATIOS[this.step() % RATIOS.length]);
  protected readonly photo = computed(() => PHOTOS[this.step() % PHOTOS.length]);
  protected readonly notched = computed(() => this.step() === RATIOS.length);

  constructor() {
    previewLoop([0, 1, 2, 3, 4].map((i) => () => this.step.set(i)));
  }
}

/** A stacked section: heading, one line and its content, which updates in place. */
@Component({
  selector: 'sc-section-preview',
  imports: [RubySection, RubyCard, RubyDescriptionList, RubySlidingNumber, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-section class="fit" heading="Billing" description="Plan, seats and invoices.">
      <ruby-card>
        <ruby-description-list surface="none">
          <div>
            <dt>Plan</dt>
            <dd><ruby-content-swap [key]="plan()">{{ plan() }}</ruby-content-swap></dd>
          </div>
          <div>
            <dt>Seats</dt>
            <dd><ruby-sliding-number [value]="seats()" /> of 25</dd>
          </div>
        </ruby-description-list>
      </ruby-card>
    </ruby-section>
  `,
  styles: [
    FIT,
    `
    ruby-section { width: min(100% - 32px, 250px); --sec-gap: 12px; }
    ruby-section ::ng-deep h2 { font-size: 18px; }
    ruby-section ::ng-deep .ruby-section-head p { font-size: 13px; }
  `,
  ],
})
export class SectionPreview {
  protected readonly plan = signal('Pro');
  protected readonly seats = signal(18);

  constructor() {
    previewLoop([
      () => {
        this.plan.set('Pro');
        this.seats.set(18);
      },
      () => this.seats.set(19),
      () => this.seats.set(23),
      () => this.plan.set('Team'),
    ]);
  }
}

const FILES = ['button.ts', 'chip.ts', 'field.scss', 'shape.ts', 'motion.ts'];

/** The divider springs between snap points; the tick it lands on lights up. */
@Component({
  selector: 'sc-split-pane-preview',
  imports: [RubySplitPane, RubyShape, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame" rubyShape data-layer="-1">
      <ruby-split-pane [size]="size()" [min]="72" [snaps]="snaps">
        <div rubyStart class="pane">
          <ul class="files">
            @for (f of files; track f) {
              <li><ruby-icon [icon]="folder" /> {{ f }}</li>
            }
          </ul>
        </div>
        <div rubyEnd class="pane doc">
          <ruby-icon [icon]="file" />
          <p>Both sides keep their minimum size, also when the window shrinks.</p>
        </div>
      </ruby-split-pane>
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 14px; display: flex; }
    .frame { display: flex; flex: 1; border-radius: calc(var(--r-card) - 4px); overflow: clip; }
    .pane { box-sizing: border-box; padding: 12px; overflow: hidden; }
    .files { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
    .files li { display: flex; align-items: center; gap: 8px; height: 26px; color: var(--fg-2); font-size: 13px; white-space: nowrap; overflow: hidden; }
    .files ruby-icon { flex: none; color: var(--fg-3); font-size: 15px; }
    .doc { display: flex; flex-direction: column; gap: 8px; color: var(--fg-2); font-size: 13px; line-height: 1.5; }
    .doc ruby-icon { color: var(--fg-3); font-size: 17px; }
    .doc p { margin: 0; }
  `,
})
export class SplitPanePreview {
  protected readonly files = FILES;
  protected readonly folder = rubyFolder;
  protected readonly file = rubyFileText;
  protected readonly snaps = [25, 50, 75];
  protected readonly size = signal(34);

  constructor() {
    previewLoop([34, 50, 75, 25].map((s) => () => this.size.set(s)));
  }
}
