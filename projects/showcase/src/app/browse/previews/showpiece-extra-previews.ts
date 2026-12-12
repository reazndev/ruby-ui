import { ChangeDetectionStrategy, Component, ElementRef, computed, signal, viewChild } from '@angular/core';
import {
  RubyButton,
  RubyContentSwap,
  RubyCounterPreloader,
  RubyCursorTrail,
  RubyCursorTrailVariant,
  RubyDock,
  RubyDockItem,
  RubyIcon,
  RubyLayer,
  RubyMorphDialog,
  RubyMorphDialogVariant,
  RubyMotionGrid,
  RubyMotionGridCell,
  RubyMotionGridPattern,
  RubyShape,
  RubyShapeClip,
  RubyWordsPreloader,
  rubyHeart,
  rubyHouse,
  rubyImage,
  rubyMail,
  rubyMessageCircle,
  rubyMove,
  rubyMusic,
  rubySparkles,
  rubyStar,
  rubyZap,
} from '@reazndev/ruby-ui';
import { PreviewStep, previewLoop } from '../preview';

/** Sends a mouse move to `el` at a point given as fractions of its box, as a pointer would. */
function pointAt(el: HTMLElement, fx: number, fy: number): void {
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, pointerType: 'mouse' }));
}

/** A pointer sweeps across the pad leaving photos, then sweeps back leaving icon chips. */
@Component({
  selector: 'sc-cursor-trail-preview',
  imports: [RubyCursorTrail, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #pad class="pad">
      <ruby-icon class="hint" [icon]="move" />
      <ruby-cursor-trail [variant]="variant()" [images]="covers" [icons]="icons" [max]="6" />
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 0; }
    .pad { position: absolute; inset: 0; display: grid; place-items: center; overflow: hidden; }
    .hint { font-size: 22px; color: var(--fg-3); opacity: 0.6; }
  `,
})
export class CursorTrailPreview {
  protected readonly move = rubyMove;
  protected readonly covers = Array.from({ length: 8 }, (_, i) => `sig/cover-${i + 1}.jpg`);
  protected readonly icons = [rubyHeart, rubyStar, rubySparkles, rubyZap, rubyMusic];
  protected readonly variant = signal<RubyCursorTrailVariant>('photo');
  private readonly pad = viewChild.required<ElementRef<HTMLElement>>('pad');

  constructor() {
    const points = 16;
    const sweep = (variant: RubyCursorTrailVariant, from: number, to: number): PreviewStep[] => [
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

type PreloaderKind = 'words' | 'counter';

/** A small page loads behind each preloader in turn: words, then a counter. */
@Component({
  selector: 'sc-preloaders-preview',
  imports: [RubyShape, RubyLayer, RubyShapeClip, RubyWordsPreloader, RubyCounterPreloader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page" rubyShape rubyLayer="-1">
      <span class="cover" rubyShape><img rubyShapeClip src="sig/cover-3.jpg" alt="" /></span>
      <b>Ruby Labs</b>
      @for (k of [kind()]; track 'run:' + k) {
        @switch (k) {
          @case ('words') {
            <ruby-words-preloader rubyShapeClip />
          }
          @default {
            <ruby-counter-preloader rubyShapeClip />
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
      (['counter', 'words'] as const).map((k) => () => this.kind.set(k)),
      4200,
    );
  }
}

const GRIDS: { pattern: RubyMotionGridPattern; cell: RubyMotionGridCell; size: number }[] = [
  { pattern: 'ripple', cell: 'dot', size: 12 },
  { pattern: 'wave', cell: 'tile', size: 14 },
  { pattern: 'twinkle', cell: 'plus', size: 16 },
];

/** The grid's options in turn: rippling dots, swelling tiles, twinkling marks. */
@Component({
  selector: 'sc-motion-grid-preview',
  imports: [RubyMotionGrid],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-motion-grid [pattern]="grid().pattern" [cell]="grid().cell" [size]="grid().size" [gap]="6" />
  `,
  styles: ':host { position: absolute; inset: 14px; } ruby-motion-grid { height: 100%; }',
})
export class MotionGridPreview {
  protected readonly index = signal(0);
  protected readonly grid = computed(() => GRIDS[this.index()]);

  constructor() {
    previewLoop(GRIDS.map((_, i) => () => this.index.set(i)), 3200);
  }
}

const APPS: RubyDockItem[] = [
  { id: 'home', label: 'Home', icon: rubyHouse },
  { id: 'mail', label: 'Mail', icon: rubyMail, running: true },
  { id: 'messages', label: 'Messages', icon: rubyMessageCircle },
  { id: 'photos', label: 'Photos', icon: rubyImage, running: true },
];

/** A pointer glides along the dock: icons swell around it and the label follows. */
@Component({
  selector: 'sc-dock-preview',
  imports: [RubyDock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-dock [items]="apps" aria-label="Apps" />`,
  styles: ':host { width: 100%; } ruby-dock { --dock-max: 32px; }',
})
export class DockPreview {
  protected readonly apps = APPS;
  private readonly dock = viewChild.required(RubyDock, { read: ElementRef<HTMLElement> });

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

@Component({
  selector: 'sc-morph-dialog-preview',
  imports: [RubyMorphDialog, RubyButton, RubyContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-content-swap [key]="variant()" [direction]="0">
      @if (variant() === 'stack') {
        <ruby-morph-dialog src="sig/cover-2.jpg" title="Dunes" meta="Pixel study · 2026"><button rubyButton>Open</button></ruby-morph-dialog>
      } @else {
        <ruby-morph-dialog variant="split" src="sig/cover-5.jpg" title="Night drive" meta="Album · 12 tracks"><button rubyButton>Listen</button></ruby-morph-dialog>
      }
    </ruby-content-swap>
  `,
  styles: ':host { zoom: 0.8; } ruby-morph-dialog { display: block; width: 170px; }',
})
export class MorphDialogPreview {
  protected readonly variant = signal<RubyMorphDialogVariant>('stack');

  constructor() {
    previewLoop((['stack', 'split'] as const).map((v) => () => this.variant.set(v)), 3200);
  }
}
