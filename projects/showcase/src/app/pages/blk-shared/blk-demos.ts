import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';
import {
  RuAsciiArt,
  RuBento,
  RuBentoItem,
  RuButton,
  RuCardAction,
  RuDevice,
  RuDotHeadline,
  RuDotLoader,
  RuFeatureCard,
  RuHero,
  RuIcon,
  RuIconButton,
  RuMorphDialog,
  RuSegmented,
  RuSlidingNumber,
  RuSwitch,
  RuTextLoop,
  RuToggle,
  RuCorner,
  ruArrowRight,
  ruArrowUpRight,
  ruCode,
  ruLayoutGrid,
  ruLayoutList,
  ruPlus,
} from '@ruby/ui';
import { HERO_WORDS } from './blk-data';

export type HeroDemoLook = 'ascii' | 'matrix' | 'device';

/** The three hero versions with demo copy, shared by the hero page and the landing page. */
@Component({
  selector: 'sc-hero-demo',
  imports: [RuHero, RuAsciiArt, RuTextLoop, RuDotHeadline, RuDevice, RuMorphDialog, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (look()) {
      @case ('ascii') {
        <ru-hero layout="backdrop">
          <ru-ascii-art ruHeroArt pattern="noise" cell="12" [color]="mist" label="Drifting noise" />
          <p ruHeroEyebrow>Ruby UI</p>
          <h1 ruHeroTitle>Interfaces that feel <ru-text-loop class="word" [words]="words" variant="blur" /></h1>
          <p ruHeroLede>Angular components with G2 corners, soft depth and one global speed.</p>
          <div ruHeroActions>
            <a ruButton variant="primary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
            <a ruButton variant="ghost" size="lg" href="#">Read the docs</a>
          </div>
        </ru-hero>
      }
      @case ('matrix') {
        <ru-hero layout="center">
          <h1 ruHeroTitle class="dot-title"><ru-dot-headline [words]="dotWords" label="Ruby UI" [maxDot]="20" /></h1>
          <p ruHeroLede>Components with corners that curve the right way.</p>
          <div ruHeroActions>
            <a ruButton variant="primary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
            <a ruButton variant="secondary" size="lg" href="#" [icon]="code">View source</a>
          </div>
        </ru-hero>
      }
      @default {
        <ru-hero layout="split">
          <p ruHeroEyebrow>Portfolio kit</p>
          <h1 ruHeroTitle>Show the work, not the chrome</h1>
          <p ruHeroLede>Covers, devices and dialogs that open from the card you tapped.</p>
          <div ruHeroActions>
            <a ruButton variant="primary" size="lg" href="#" [iconEnd]="arrow">See projects</a>
          </div>
          <div ruHeroArt class="device-art">
            <ru-device kind="browser" url="ruby.design" tab="Work"><img src="demo/pixel-orbs.jpg" alt="Orbs product site" /></ru-device>
            <ru-morph-dialog class="peek" src="demo/pixel-dunes.jpg" title="Dunes" meta="Pixel study · 2026">
              <p class="peek-body">A dithered dusk that reacts to scroll. Tap outside or press Escape to fly it home.</p>
            </ru-morph-dialog>
          </div>
        </ru-hero>
      }
    }
  `,
  styles: `
    :host { display: block; }
    .word { color: var(--accent-fg); }
    .dot-title { width: 100%; }
    .device-art { position: relative; padding: 0 0 56px 0; }
    .device-art ru-device { --device-w: 100%; }
    .peek { position: absolute; left: 16px; bottom: 0; width: min(220px, 52%); }
    .peek-body { margin: 0; color: var(--fg-2); font-size: 14px; line-height: 1.5; }
  `,
})
export class ScHeroDemo {
  readonly look = input<HeroDemoLook>('device');
  protected readonly words = HERO_WORDS;
  protected readonly dotWords = ['RUBY', 'UI'];
  protected readonly mist = ['--fg-3', '--ruby-900'];
  protected readonly arrow = ruArrowRight;
  protected readonly code = ruCode;
}

export type BentoDemoLook = 'well' | 'hub' | 'corner';

const HUB_CORNERS: readonly RuCorner[] = ['bottom-right', 'bottom-left', 'top-right', 'top-left'];

/**
 * A feature bento with four live demos (sliding number, switch, dot loader, segmented), laid out
 * three ways. Shared by the bento page and the landing page.
 */
@Component({
  selector: 'sc-bento-demo',
  imports: [
    NgTemplateOutlet,
    RuBento,
    RuBentoItem,
    RuFeatureCard,
    RuCardAction,
    RuIconButton,
    RuIcon,
    RuSlidingNumber,
    RuSwitch,
    RuDotLoader,
    RuSegmented,
    RuToggle,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #number><ru-sliding-number class="big" [value]="stars()" /></ng-template>
    <ng-template #toggle><ru-switch [(checked)]="on">Auto-deploy</ru-switch></ng-template>
    <ng-template #loader><ru-dot-loader variant="snake" [dot]="7" /></ng-template>
    <ng-template #segmented>
      <ru-segmented value="grid" aria-label="View">
        <button ruToggle="grid" aria-label="Grid"><ru-icon [icon]="grid" /></button>
        <button ruToggle="list" aria-label="List"><ru-icon [icon]="list" /></button>
      </ru-segmented>
    </ng-template>

    @switch (look()) {
      @case ('hub') {
        <div class="hub-wrap">
          <ru-bento columns="2" rowHeight="190px">
            @for (c of cards; track c.heading; let i = $index) {
              <ru-feature-card ruBentoItem stage="bare" [heading]="c.heading" [notch]="hubCorners[i]" [notchTarget]="hub">
                <ng-container [ngTemplateOutlet]="demo(c.key, number, toggle, loader, segmented)" />
              </ru-feature-card>
            }
          </ru-bento>
          <span #hub class="hub"><button ruIconButton round variant="primary" size="lg" [icon]="plus" aria-label="Add a block"></button></span>
        </div>
      }
      @default {
        <ru-bento rowHeight="210px">
          @for (c of cards; track c.heading) {
            <ru-feature-card
              ruBentoItem
              [cols]="c.cols"
              [rows]="c.rows"
              [stage]="look() === 'corner' ? 'bare' : 'well'"
              [heading]="c.heading"
              [text]="c.text"
            >
              <ng-container [ngTemplateOutlet]="demo(c.key, number, toggle, loader, segmented)" />
              @if (look() === 'corner') {
                <button ruCardAction ruIconButton round variant="secondary" [icon]="open" [aria-label]="'Open ' + c.heading"></button>
              }
            </ru-feature-card>
          }
        </ru-bento>
      }
    }
  `,
  styles: `
    :host { display: block; }
    .big { font-size: 64px; font-weight: 650; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; color: var(--fg); }
    .hub-wrap { position: relative; --notch-gap: 5px; }
    .hub { position: absolute; left: 50%; top: 50%; translate: -50% -50%; z-index: 2; display: grid; border-radius: 50%; }
  `,
})
export class ScBentoDemo {
  readonly look = input<BentoDemoLook>('well');

  protected readonly on = signal(true);
  protected readonly stars = signal(2481);
  protected readonly hubCorners = HUB_CORNERS;
  protected readonly cards = [
    { key: 'number', heading: 'Numbers that slide', text: 'Each digit rolls on its own.', cols: 2, rows: 2 },
    { key: 'toggle', heading: 'Springs, not toggles', text: 'Thumbs land with a little give.', cols: 2, rows: 1 },
    { key: 'loader', heading: 'Dot matrix', text: 'Loaders, dot by dot.', cols: 1, rows: 1 },
    { key: 'segmented', heading: 'Gliding thumbs', text: 'The pick follows you.', cols: 1, rows: 1 },
  ] as const;
  protected readonly plus = ruPlus;
  protected readonly open = ruArrowUpRight;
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
