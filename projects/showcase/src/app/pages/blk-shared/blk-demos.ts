import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';
import {
  RuAsciiArt,
  RuBento,
  RuBlockAlign,
  RuBentoItem,
  RuButton,
  RuSpinner,
  RuFeatureCard,
  RuHero,
  RuIcon,
  RuSegmented,
  RuSlidingNumber,
  RuSwitch,
  RuTextLoop,
  RuToggle,
  ruArrowRight,
  ruLayoutGrid,
  ruLayoutList,
} from '@reazndev/ruby-ui';
import { HERO_WORDS } from './blk-data';

/** The hero with demo copy, shared by the hero page and the landing page. */
@Component({
  selector: 'sc-hero-demo',
  imports: [RuHero, RuAsciiArt, RuTextLoop, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-hero [align]="align()">
      <ru-ascii-art ruHeroArt pattern="noise" cell="12" [color]="mist" label="Drifting noise" />
      <p ruHeroEyebrow>Ruby UI</p>
      <h1 ruHeroTitle>Interfaces that feel <ru-text-loop class="word" [words]="words" /></h1>
      <p ruHeroLede>Angular components with G2 corners, soft depth and one global speed.</p>
      <div ruHeroActions>
        <a ruButton variant="primary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
        <a ruButton variant="ghost" size="lg" href="#">Read the docs</a>
      </div>
    </ru-hero>
  `,
  styles: `
    :host { display: block; }
    .word { color: var(--accent-fg); }
  `,
})
export class ScHeroDemo {
  readonly align = input<RuBlockAlign>('center');
  protected readonly words = HERO_WORDS;
  protected readonly mist = ['--fg-3', '--ruby-900'];
  protected readonly arrow = ruArrowRight;
}

/**
 * A feature bento with four live demos (sliding number, switch, spinner, segmented), each on
 * a sunken stage. Shared by the bento page and the landing page.
 */
@Component({
  selector: 'sc-bento-demo',
  imports: [NgTemplateOutlet, RuBento, RuBentoItem, RuFeatureCard, RuIcon, RuSlidingNumber, RuSwitch, RuSpinner, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #number><ru-sliding-number class="big" [value]="stars()" /></ng-template>
    <ng-template #toggle><ru-switch [(checked)]="on">Auto-deploy</ru-switch></ng-template>
    <ng-template #loader><ru-spinner [size]="28" /></ng-template>
    <ng-template #segmented>
      <ru-segmented value="grid" aria-label="View">
        <button ruToggle="grid" aria-label="Grid"><ru-icon [icon]="grid" /></button>
        <button ruToggle="list" aria-label="List"><ru-icon [icon]="list" /></button>
      </ru-segmented>
    </ng-template>

    <ru-bento rowHeight="210px">
      @for (c of cards; track c.heading) {
        <ru-feature-card ruBentoItem [cols]="c.cols" [rows]="c.rows" [heading]="c.heading" [text]="c.text">
          <ng-container [ngTemplateOutlet]="demo(c.key, number, toggle, loader, segmented)" />
        </ru-feature-card>
      }
    </ru-bento>
  `,
  styles: `
    :host { display: block; }
    .big { font-size: 64px; font-weight: 650; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; color: var(--fg); }
  `,
})
export class ScBentoDemo {
  protected readonly on = signal(true);
  protected readonly stars = signal(2481);
  protected readonly cards = [
    { key: 'number', heading: 'Numbers that slide', text: 'Each digit rolls on its own.', cols: 2, rows: 2 },
    { key: 'toggle', heading: 'Springs, not toggles', text: 'Thumbs land with a little give.', cols: 2, rows: 1 },
    { key: 'loader', heading: 'Quiet loading', text: 'A spinner that waits calmly.', cols: 1, rows: 1 },
    { key: 'segmented', heading: 'Gliding thumbs', text: 'The pick follows you.', cols: 1, rows: 1 },
  ] as const;
  protected readonly grid = ruLayoutGrid;
  protected readonly list = ruLayoutList;

  constructor() {
    const timer = setInterval(() => this.stars.update((n) => n + 1 + Math.floor(Math.random() * 9)), 2200);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected demo<T>(key: string, number: T, toggle: T, loader: T, segmented: T): T {
    return ({ number, toggle, loader, segmented } as Record<string, T>)[key];
  }
}
