import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DotIconName, DotTransitionName, RuDotBar, RuDotChart, RuDotIcon, RuDotRing, RuDotText } from '@reazndev/ruby-ui';
import { previewLoop } from '../preview';

const WORDS: { text: string; transition: DotTransitionName }[] = [
  { text: 'HELLO', transition: 'dissolve' },
  { text: '12:45', transition: 'travel' },
  { text: 'SYNC', transition: 'scanline' },
  { text: 'DONE!', transition: 'dissolve' },
];

/** A word changes dot by dot, each time with another transition: dissolve, travel, scanline. */
@Component({
  selector: 'sc-dot-text-preview',
  imports: [RuDotText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-dot-text [text]="word().text" [transition]="word().transition" [cells]="5" align="center" [dot]="5" />`,
})
export class DotTextPreview {
  protected readonly word = signal(WORDS[0]);

  constructor() {
    previewLoop(WORDS.map((w) => () => this.word.set(w)));
  }
}

/** A bar and a ring of dots fill in uneven jumps, like a real download, and start over. */
@Component({
  selector: 'sc-dot-progress-preview',
  imports: [RuDotBar, RuDotRing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-bar label="Upload" [value]="value()" [cols]="20" [dot]="6" />
    <ru-dot-ring label="Upload" [value]="value()" [dot]="4" />
  `,
  styles: ':host { display: grid; justify-items: center; gap: 18px; }',
})
export class DotProgressPreview {
  protected readonly value = signal(42);

  constructor() {
    previewLoop([42, 61, 88, 100, 8, 23].map((v) => () => this.value.set(v)));
  }
}

const SERIES = [
  [12, 18, 9, 22, 30, 26, 14, 8, 19, 24, 28, 31, 20, 17, 11, 25, 27, 21, 16, 29],
  [30, 22, 18, 14, 10, 12, 16, 21, 27, 32, 29, 24, 19, 15, 13, 18, 23, 28, 31, 26],
  [8, 10, 14, 13, 18, 22, 21, 25, 24, 28, 27, 30, 29, 31, 30, 33, 32, 31, 34, 33],
];

/** The spark bars morph to each new range, and the read column walks along. */
@Component({
  selector: 'sc-dot-chart-preview',
  imports: [RuDotChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-chart [values]="values()" [rows]="6" [dot]="8" [accent]="values().length - 1" [active]="active()" aria-label="Requests per hour" />
    <span class="readout">{{ readout() }}</span>
  `,
  styles: `
    :host { display: grid; gap: 12px; width: 100%; }
    .readout { font-size: 13px; color: var(--fg-2); font-variant-numeric: tabular-nums; text-align: center; }
  `,
})
export class DotChartPreview {
  private readonly series = signal(0);
  protected readonly values = computed(() => SERIES[this.series()]);
  protected readonly active = signal<number | null>(null);
  protected readonly readout = computed(() => {
    const at = this.active() ?? this.values().length - 1;
    return `Hour ${at + 1}: ${this.values()[at]} requests`;
  });

  constructor() {
    previewLoop([
      () => {
        this.series.set(0);
        this.active.set(null);
      },
      () => this.active.set(4),
      () => this.active.set(11),
      () => {
        this.series.set(1);
        this.active.set(null);
      },
      () => this.active.set(8),
      () => {
        this.series.set(2);
        this.active.set(null);
      },
    ]);
  }
}

const ICONS: DotIconName[] = ['heart', 'bolt', 'smile', 'star', 'bell', 'music'];

/** One icon set on one grid, morphing through the three transitions side by side. */
@Component({
  selector: 'sc-dot-icons-preview',
  imports: [RuDotIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (t of transitions; track t; let i = $index) {
      <ru-dot-icon [name]="icons()[i]" [dot]="4" [transition]="t" [color]="i === 1 ? 0 : 3" />
    }
  `,
  styles: ':host { display: flex; align-items: center; gap: 16px; }',
})
export class DotIconsPreview {
  protected readonly transitions: DotTransitionName[] = ['dissolve', 'travel', 'scanline'];
  private readonly step = signal(0);
  protected readonly icons = computed(() => this.transitions.map((_, i) => ICONS[(this.step() + i * 2) % ICONS.length]));

  constructor() {
    previewLoop(ICONS.map((_, i) => () => this.step.set(i)));
  }
}
