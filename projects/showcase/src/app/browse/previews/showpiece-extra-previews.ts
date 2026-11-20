import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChild } from '@angular/core';
import {
  RuButton,
  RuContentSwap,
  RuCounterPreloader,
  RuCursorTrail,
  RuCursorTrailVariant,
  RuDock,
  RuDockItem,
  RuIcon,
  RuLayer,
  RuMorphDialog,
  RuMorphDialogVariant,
  RuMotionGrid,
  RuMotionGridCell,
  RuMotionGridPattern,
  RuNumberFlow,
  RuPixelPreloader,
  RuShape,
  RuShapeClip,
  RuWordsPreloader,
  ruCalendar,
  ruHeart,
  ruHouse,
  ruImage,
  ruMail,
  ruMessageCircle,
  ruMove,
  ruMusic,
  ruSparkles,
  ruStar,
  ruZap,
} from '@ruby/ui';
import { PreviewStep, previewLoop } from '../preview';

/** Sends a mouse move to `el` at a point given as fractions of its box, as a pointer would. */
function pointAt(el: HTMLElement, fx: number, fy: number): void {
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, pointerType: 'mouse' }));
}

/** A pointer sweeps across the pad leaving photos, then sweeps back leaving icon chips. */
@Component({
  selector: 'sc-cursor-trail-preview',
  imports: [RuCursorTrail, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #pad class="pad">
      <ru-icon class="hint" [icon]="move" />
      <ru-cursor-trail [variant]="variant()" [images]="covers" [icons]="icons" [max]="6" />
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 0; }
    .pad { position: absolute; inset: 0; display: grid; place-items: center; overflow: hidden; }
    .hint { font-size: 22px; color: var(--fg-3); opacity: 0.6; }
  `,
})
export class CursorTrailPreview {
  protected readonly move = ruMove;
  protected readonly covers = Array.from({ length: 8 }, (_, i) => `sig/cover-${i + 1}.jpg`);
  protected readonly icons = [ruHeart, ruStar, ruSparkles, ruZap, ruMusic];
  protected readonly variant = signal<RuCursorTrailVariant>('photo');
  private readonly pad = viewChild.required<ElementRef<HTMLElement>>('pad');

  constructor() {
    const points = 16;
    const sweep = (variant: RuCursorTrailVariant, from: number, to: number): PreviewStep[] => [
      () => {
        this.variant.set(variant);
        this.pad().nativeElement.dispatchEvent(new PointerEvent('pointerleave'));
        return 120;
      },
      ...Array.from({ length: points }, (_, i) => () => {
        const t = i / (points - 1);
        pointAt(this.pad().nativeElement, from + (to - from) * t, 0.5 + Math.sin(t * Math.PI * 2) * 0.22);
        return 70;
      }),
    ];
    previewLoop([() => undefined, ...sweep('photo', 0.08, 0.92), () => 1600, ...sweep('icon', 0.92, 0.08)]);
  }
}

type PreloaderKind = 'words' | 'pixels' | 'counter';

/** A small page loads behind each preloader in turn: words, pixels, a counter. */
@Component({
  selector: 'sc-preloaders-preview',
  imports: [RuShape, RuLayer, RuShapeClip, RuWordsPreloader, RuPixelPreloader, RuCounterPreloader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page" ruShape ruLayer="1">
      <span class="cover" ruShape><img ruShapeClip src="sig/cover-3.jpg" alt="" /></span>
      <b>Ruby Labs</b>
      @for (k of [kind()]; track k) {
        @switch (k) {
          @case ('words') {
            <ru-words-preloader ruShapeClip />
          }
          @case ('pixels') {
            <ru-pixel-preloader ruShapeClip />
          }
          @default {
            <ru-counter-preloader ruShapeClip />
          }
        }
      }
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 12px; }
    .page { position: relative; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; height: 100%; padding: 8px 8px 10px; border-radius: calc(var(--r-card) - 4px); font-size: 13px; }
    .cover { position: relative; flex: 1; border-radius: calc(var(--r-card) - 10px); }
    .cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    b { padding-left: 4px; }
  `,
})
export class PreloadersPreview {
  protected readonly kind = signal<PreloaderKind>('counter');

  constructor() {
    previewLoop(
      (['counter', 'words', 'pixels'] as const).map((k) => () => this.kind.set(k)),
      4200,
    );
  }
}

const SCENARIOS = [
  { price: 1249.5, change: 0.124, followers: 1240 },
  { price: 89, change: -0.031, followers: 12500 },
  { price: 18420.75, change: 0.006, followers: 1_320_000 },
];

/** A price, a change and a compact count flow between values. */
@Component({
  selector: 'sc-number-flow-preview',
  imports: [RuNumberFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-number-flow class="price" [value]="s().price" [format]="price" />
    <span class="row">
      <span class="change" [class.down]="s().change < 0"><ru-number-flow [value]="s().change" [format]="change" /></span>
      <span class="followers"><ru-number-flow [value]="s().followers" [format]="compact" /> followers</span>
    </span>
  `,
  styles: `
    :host { display: grid; justify-items: center; gap: 10px; }
    .price { font-size: 32px; font-weight: 650; letter-spacing: -0.03em; }
    .row { display: flex; align-items: center; gap: 10px; font-size: 13px; }
    .change {
      display: inline-flex;
      padding: 2px 10px;
      border-radius: var(--r);
      background: var(--success-bg);
      color: var(--success-fg);
      font-weight: 600;
      transition: background var(--t-hover) var(--ease-out), color var(--t-hover) var(--ease-out);
    }
    .change.down { background: var(--danger-bg); color: var(--danger-fg); }
    .followers { color: var(--fg-3); }
  `,
})
export class NumberFlowPreview {
  protected readonly price: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };
  protected readonly change: Intl.NumberFormatOptions = { style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 1 };
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  private readonly index = signal(0);
  protected readonly s = computed(() => SCENARIOS[this.index()]);

  constructor() {
    previewLoop(SCENARIOS.map((_, i) => () => this.index.set(i)));
  }
}

const GRIDS: { pattern: RuMotionGridPattern; cell: RuMotionGridCell; size: number }[] = [
  { pattern: 'ripple', cell: 'dot', size: 12 },
  { pattern: 'wave', cell: 'tile', size: 14 },
  { pattern: 'twinkle', cell: 'plus', size: 16 },
];

/** The grid's options in turn: rippling dots, swelling tiles, twinkling marks. */
@Component({
  selector: 'sc-motion-grid-preview',
  imports: [RuMotionGrid, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-content-swap [key]="index()" [direction]="0">
      <ru-motion-grid [pattern]="grid().pattern" [cell]="grid().cell" [size]="grid().size" [gap]="6" />
    </ru-content-swap>
  `,
  styles: ':host { position: absolute; inset: 14px; } ru-content-swap, ru-motion-grid { display: block; height: 100%; }',
})
export class MotionGridPreview {
  protected readonly index = signal(0);
  protected readonly grid = computed(() => GRIDS[this.index()]);

  constructor() {
    previewLoop(GRIDS.map((_, i) => () => this.index.set(i)), 3200);
  }
}

const APPS: RuDockItem[] = [
  { id: 'home', label: 'Home', icon: ruHouse },
  { id: 'mail', label: 'Mail', icon: ruMail, running: true },
  { id: 'messages', label: 'Messages', icon: ruMessageCircle },
  { id: 'calendar', label: 'Calendar', icon: ruCalendar },
  { id: 'photos', label: 'Photos', icon: ruImage, running: true },
];

/** A pointer glides along the dock: icons swell around it and the label follows. */
@Component({
  selector: 'sc-dock-preview',
  imports: [RuDock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-dock [items]="apps" aria-label="Apps" />`,
  styles: ':host { align-self: end; margin-bottom: 8px; --dock-size: 38px; }',
})
export class DockPreview {
  protected readonly apps = APPS;
  private readonly dock = viewChild.required(RuDock, { read: ElementRef<HTMLElement> });

  constructor() {
    const at = (fx: number) => () => {
      pointAt(this.dock().nativeElement, fx, 0.7);
      return 650;
    };
    previewLoop([
      () => void this.dock().nativeElement.dispatchEvent(new PointerEvent('pointerleave')),
      at(0.12),
      at(0.32),
      at(0.52),
      at(0.72),
      at(0.9),
      at(0.62),
    ]);
  }
}

/**
 * A miniature of the closed card in both options. Opening it is a real modal with a page scroll
 * lock, which a preview must not start.
 */
@Component({
  selector: 'sc-morph-dialog-preview',
  imports: [RuMorphDialog, RuButton, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-content-swap [key]="variant()" [direction]="0">
      @if (variant() === 'stack') {
        <ru-morph-dialog src="sig/cover-2.jpg" title="Dunes" meta="Pixel study · 2026"><button ruButton>Open</button></ru-morph-dialog>
      } @else {
        <ru-morph-dialog variant="split" src="sig/cover-5.jpg" title="Night drive" meta="Album · 12 tracks"><button ruButton>Listen</button></ru-morph-dialog>
      }
    </ru-content-swap>
  `,
  styles: ':host { zoom: 0.8; } ru-content-swap { justify-items: center; }',
})
export class MorphDialogPreview {
  protected readonly variant = signal<RuMorphDialogVariant>('stack');

  constructor() {
    previewLoop((['stack', 'split'] as const).map((v) => () => this.variant.set(v)), 3200);
  }
}
