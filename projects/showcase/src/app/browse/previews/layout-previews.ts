import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import {
  RuAspectFrame,
  RuBento,
  RuBentoItem,
  RuCard,
  RuChip,
  RuCluster,
  RuContentSwap,
  RuDescriptionList,
  RuIcon,
  RuIconButton,
  RuLayout,
  RuMeta,
  RuScrollArea,
  RuScrollEdge,
  RuSection,
  RuSeparator,
  RuSlidingNumber,
  RuSplitPane,
  RuStack,
  RuSurface,
  RuShape,
  notchShape,
  ruBold,
  ruExpand,
  ruFileText,
  ruFolder,
  ruGitBranch,
  ruItalic,
  ruLink,
  ruSparkles,
  ruUnderline,
} from '@ruby/ui';
import { previewLoop } from '../preview';

/** The card moves between its two layers: raised (+1) and on the ground (0). */
@Component({
  selector: 'sc-card-preview',
  imports: [RuCard, RuIcon, RuMeta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-card [layer]="layer()">
      <div ruCardHeader><ru-icon [icon]="branch" /> Deploy</div>
      <span class="t">main → production</span>
      <span class="m">Build passed in 48s.</span>
      <div ruCardFooter>
        <ru-meta><span>2h ago</span><span>a1f9c2e</span></ru-meta>
      </div>
    </ru-card>
  `,
  styles: `
    :host { width: min(100%, 240px); }
    .t { font-size: 15px; font-weight: 600; color: var(--fg); }
    .m { font-size: 13px; color: var(--fg-2); }
  `,
})
export class CardPreview {
  protected readonly branch = ruGitBranch;
  protected readonly layer = signal<0 | 1>(1);

  constructor() {
    previewLoop([() => this.layer.set(1), () => this.layer.set(0)]);
  }
}

const LAYERS = [
  { n: -2, name: 'Well' },
  { n: -1, name: 'Field' },
  { n: 0, name: 'Ground' },
  { n: 1, name: 'Raised' },
  { n: 2, name: 'Float' },
];

/** One box climbs the five layers; its label moves the way it travels. */
@Component({
  selector: 'sc-surface-preview',
  imports: [RuSurface, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tile" [ruSurface]="layer().n">
      <ru-content-swap [key]="layer().n" [direction]="dir()" axis="y">
        <span class="label"><b>{{ layer().n > 0 ? '+' + layer().n : layer().n }}</b>{{ layer().name }}</span>
      </ru-content-swap>
    </div>
  `,
  styles: `
    .tile { display: grid; align-items: end; width: 140px; height: 112px; padding: 12px 14px; box-sizing: border-box; border-radius: 16px; }
    .label { display: flex; align-items: baseline; gap: 6px; padding: 4px 0; font-size: 12px; color: var(--fg-3); }
    b { font-size: 20px; font-weight: 650; color: var(--fg); font-variant-numeric: tabular-nums; }
  `,
})
export class SurfacePreview {
  private readonly index = signal(3);
  protected readonly layer = computed(() => LAYERS[this.index()]);
  /** Climbing moves the label up (new from above), descending moves it down. */
  protected readonly dir = signal(-1);

  constructor() {
    const go = (i: number) => () => {
      this.dir.set(i > this.index() ? -1 : 1);
      this.index.set(i);
    };
    previewLoop([3, 4, 2, 1, 0, 2].map(go));
  }
}

/** The density knob scales every gap; stack and cluster reflow with it. */
@Component({
  selector: 'sc-stack-preview',
  imports: [RuStack, RuCluster, RuChip, RuLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="all" [style.--density]="density()">
      <ru-stack gap="3">
        @for (w of bars; track $index) {
          <span class="bar" ruLayout [style.width.%]="w"></span>
        }
      </ru-stack>
      <ru-cluster gap="2">
        @for (t of tags; track t) {
          <ru-chip variant="sunken" ruLayout>{{ t }}</ru-chip>
        }
      </ru-cluster>
    </div>
  `,
  styles: `
    :host { width: min(100%, 250px); }
    .all { display: grid; gap: calc(16px * var(--density)); }
    .bar { display: block; height: 18px; border-radius: 7px; background: var(--l-n2-bg); box-shadow: var(--l-n2); }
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
  imports: [RuCard, RuSeparator, RuIconButton, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-card>
      <ru-content-swap [key]="topic().title" axis="y">
        <span class="t">{{ topic().title }}</span>
      </ru-content-swap>
      <ru-separator />
      <ru-content-swap [key]="topic().line" axis="y">
        <span class="m">{{ topic().line }}</span>
      </ru-content-swap>
    </ru-card>
    <div class="tools">
      <button ruIconButton [icon]="icons.bold" aria-label="Bold"></button>
      <button ruIconButton [icon]="icons.italic" aria-label="Italic"></button>
      <ru-separator orientation="vertical" />
      <button ruIconButton [icon]="icons.underline" aria-label="Underline"></button>
      <button ruIconButton [icon]="icons.link" aria-label="Link"></button>
    </div>
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 14px; width: min(100%, 240px); }
    ru-card { width: 100%; }
    .t { font-size: 15px; font-weight: 600; color: var(--fg); }
    .m { font-size: 13px; color: var(--fg-2); }
    .tools { display: flex; align-items: center; gap: 2px; height: 34px; }
    .tools ru-separator { margin: 6px; }
  `,
})
export class SeparatorPreview {
  protected readonly icons = { bold: ruBold, italic: ruItalic, underline: ruUnderline, link: ruLink };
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
  imports: [RuCard, RuScrollArea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-card class="box">
      <ru-scroll-area class="area" [edge]="edge()">
        @for (f of folders; track f; let i = $index) {
          <div class="r"><span>{{ f }}</span><span class="n">{{ (i * 7 + 3) % 40 }}</span></div>
        }
      </ru-scroll-area>
    </ru-card>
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
  protected readonly edge = signal<RuScrollEdge>('fade');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    const scroll = (to: 'top' | 'middle' | 'end', edge: RuScrollEdge) => () => {
      this.edge.set(edge);
      const vp = this.host.querySelector<HTMLElement>('.ru-scroll-viewport');
      if (!vp) return;
      const max = vp.scrollHeight - vp.clientHeight;
      vp.scrollTo({ top: to === 'top' ? 0 : to === 'end' ? max : max / 2, behavior: 'smooth' });
    };
    previewLoop([scroll('top', 'fade'), scroll('middle', 'fade'), scroll('end', 'fade'), scroll('middle', 'blur'), scroll('top', 'blur'), scroll('middle', 'none')]);
  }
}

interface Spans {
  hero: [number, number];
  stars: [number, number];
  issues: [number, number];
  prs: [number, number];
  /** Order of the four tiles in the grid. */
  order: ('hero' | 'stars' | 'issues' | 'prs')[];
}

const ARRANGEMENTS: Spans[] = [
  { hero: [1, 2], stars: [1, 1], issues: [1, 1], prs: [2, 1], order: ['hero', 'stars', 'issues', 'prs'] },
  { hero: [2, 1], stars: [1, 2], issues: [1, 1], prs: [1, 1], order: ['hero', 'stars', 'issues', 'prs'] },
  { hero: [1, 2], stars: [1, 1], issues: [1, 1], prs: [2, 1], order: ['stars', 'hero', 'issues', 'prs'] },
];

/** Cards trade spans and places; each glides to its new cell. */
@Component({
  selector: 'sc-bento-preview',
  imports: [RuBento, RuBentoItem, RuCard, RuIcon, RuSlidingNumber, RuLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-bento [columns]="2" rowHeight="calc((100cqh - 24px) / 3)">
      <ru-card ruBentoItem ruLayout [cols]="a().hero[0]" [rows]="a().hero[1]" [style.order]="a().order.indexOf('hero')">
        <div ruCardHeader><ru-icon [icon]="sparkles" /> Projects</div>
        <span class="hero">Ruby UI</span>
      </ru-card>
      <ru-card ruBentoItem ruLayout [cols]="a().stars[0]" [rows]="a().stars[1]" [style.order]="a().order.indexOf('stars')">
        <div ruCardHeader>Stars</div>
        <ru-sliding-number class="num" [value]="stars()" />
      </ru-card>
      <ru-card ruBentoItem ruLayout layer="0" [cols]="a().issues[0]" [rows]="a().issues[1]" [style.order]="a().order.indexOf('issues')">
        <div ruCardHeader>Issues</div>
        <span class="num">14</span>
      </ru-card>
      <ru-card ruBentoItem ruLayout layer="0" [cols]="a().prs[0]" [rows]="a().prs[1]" [style.order]="a().order.indexOf('prs')">
        <div ruCardHeader>PRs</div>
        <span class="num">3</span>
      </ru-card>
    </ru-bento>
  `,
  styles: `
    :host { position: absolute; inset: 14px; container-type: size; }
    ru-bento { height: 100%; }
    ru-card { --card-pad: 10px 12px; --card-gap: 2px; font-size: 13px; }
    .hero { margin-top: auto; font-size: 20px; font-weight: 650; letter-spacing: -0.02em; }
    .num { font-size: 20px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
  `,
})
export class BentoPreview {
  protected readonly sparkles = ruSparkles;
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
  imports: [RuAspectFrame, RuIconButton, RuLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-aspect-frame ruLayout [ratio]="ratio()" [shape]="notched() ? notch : undefined" [shapeTarget]="notched() ? open : null">
      <img [src]="photo()" alt="" />
      <span #open ruFrameAction class="act" [class.on]="notched()">
        <button ruIconButton round variant="raised" [icon]="expand" aria-label="Open"></button>
      </span>
    </ru-aspect-frame>
  `,
  styles: `
    :host { display: grid; place-items: center; height: 100%; }
    ru-aspect-frame { height: min(112px, 100%); --r-card: 18px; }
    .act { display: grid; border-radius: 50%; opacity: 0; transform: scale(0.6); transition: opacity var(--t-enter) var(--ease-out), transform var(--t-enter) var(--ease-spring); }
    .act.on { opacity: 1; transform: none; }
  `,
})
export class AspectFramePreview {
  protected readonly notch = notchShape;
  protected readonly expand = ruExpand;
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
  imports: [RuSection, RuCard, RuDescriptionList, RuSlidingNumber, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-section heading="Billing" description="Plan, seats and invoices.">
      <ru-card>
        <dl ruDescriptionList surface="none">
          <div>
            <dt>Plan</dt>
            <dd><ru-content-swap [key]="plan()">{{ plan() }}</ru-content-swap></dd>
          </div>
          <div>
            <dt>Seats</dt>
            <dd><ru-sliding-number [value]="seats()" /> of 25</dd>
          </div>
        </dl>
      </ru-card>
    </ru-section>
  `,
  styles: `
    :host { width: min(100%, 250px); }
    ru-section { --sec-gap: 12px; }
    ru-section ::ng-deep h2 { font-size: 18px; }
    ru-section ::ng-deep .ru-section-head p { font-size: 13px; }
  `,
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
  imports: [RuSplitPane, RuShape, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame" ruShape data-layer="1">
      <ru-split-pane [size]="size()" [min]="72" [snaps]="snaps">
        <div ruStart class="pane">
          <ul class="files">
            @for (f of files; track f) {
              <li><ru-icon [icon]="folder" /> {{ f }}</li>
            }
          </ul>
        </div>
        <div ruEnd class="pane doc">
          <ru-icon [icon]="file" />
          <p>Both sides keep their minimum size, also when the window shrinks.</p>
        </div>
      </ru-split-pane>
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 14px; display: flex; }
    .frame { display: flex; flex: 1; border-radius: calc(var(--r-card) - 4px); overflow: clip; }
    .pane { box-sizing: border-box; padding: 12px; overflow: hidden; }
    .files { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
    .files li { display: flex; align-items: center; gap: 8px; height: 26px; color: var(--fg-2); font-size: 13px; white-space: nowrap; overflow: hidden; }
    .files ru-icon { flex: none; color: var(--fg-3); font-size: 15px; }
    .doc { display: flex; flex-direction: column; gap: 8px; color: var(--fg-2); font-size: 13px; line-height: 1.5; }
    .doc ru-icon { color: var(--fg-3); font-size: 17px; }
    .doc p { margin: 0; }
  `,
})
export class SplitPanePreview {
  protected readonly files = FILES;
  protected readonly folder = ruFolder;
  protected readonly file = ruFileText;
  protected readonly snaps = [25, 50, 75];
  protected readonly size = signal(34);

  constructor() {
    previewLoop([34, 50, 75, 25].map((s) => () => this.size.set(s)));
  }
}
