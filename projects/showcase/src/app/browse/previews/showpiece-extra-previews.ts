import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyContentSwap } from '@reazndev/ruby-ui/effects';
import {
  rubyHeart,
  rubyHouse,
  RubyIcon,
  rubyImage,
  rubyMail,
  rubyMessageCircle,
  rubyMove,
  rubyMusic,
  rubySparkles,
  rubyStar,
  rubyZap,
} from '@reazndev/ruby-ui/icons';
import {
  RubyCounterPreloader,
  type RubyCounterPreloaderVariant,
  RubyCursorTrail,
  type RubyCursorTrailVariant,
  RubyDock,
  type RubyDockItem,
  RubyMorphDialog,
  type RubyMorphDialogVariant,
} from '@reazndev/ruby-ui/showpiece';
import { RubyShapeClip } from '@reazndev/ruby-ui/signature';
import { previewLoop, type PreviewStep } from '@showcase/browse/preview';

/** Sends a mouse move to `el` at a point given as fractions of its box, as a pointer would. */
function pointAt(el: HTMLElement, fx: number, fy: number): void {
  const r = el.getBoundingClientRect();
  el.dispatchEvent(
    new PointerEvent('pointermove', {
      clientX: r.left + r.width * fx,
      clientY: r.top + r.height * fy,
      pointerType: 'mouse',
    }),
  );
}

/** A pointer sweeps across the pad leaving photos, then sweeps back leaving icon chips. */
@Component({
  selector: 'sc-cursor-trail-preview',
  imports: [RubyCursorTrail, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #pad
      class="pad"
    >
      <ruby-icon
        class="hint"
        [icon]="move"
      />
      <ruby-cursor-trail
        [variant]="variant()"
        [images]="covers"
        [icons]="icons"
        [max]="6"
      />
    </div>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
    }
    .pad {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      overflow: hidden;
    }
    .hint {
      font-size: 22px;
      color: var(--fg-3);
      opacity: 0.6;
    }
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
        pointAt(
          this.pad().nativeElement,
          from + (to - from) * t,
          0.5 + Math.sin(t * Math.PI * 2) * 0.22,
        );
        return 70;
      }),
    ];
    previewLoop([
      () => undefined,
      ...sweep('photo', 0.08, 0.92),
      () => 1600,
      ...sweep('icon', 0.92, 0.08),
    ]);
  }
}

/** A small page loads behind each counter look in turn. */
@Component({
  selector: 'sc-preloaders-preview',
  imports: [RubyShape, RubyLayer, RubyShapeClip, RubyCounterPreloader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="page"
      rubyShape
      rubyLayer="-1"
    >
      <span
        class="cover"
        rubyShape
        ><img
          rubyShapeClip
          src="sig/cover-3.jpg"
          alt=""
      /></span>
      <b>Ruby Labs</b>
      @for (v of [variant()]; track 'run:' + v) {
        <ruby-counter-preloader
          rubyShapeClip
          [variant]="v"
        />
      }
    </div>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 12px;
    }
    .page {
      position: relative;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 8px;
      height: 100%;
      padding: 8px 8px 10px;
      border-radius: calc(var(--r-card) - 4px);
      font-size: 13px;
    }
    .cover {
      position: relative;
      flex: 1;
      border-radius: calc(var(--r-card) - 10px);
    }
    .cover img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    b {
      padding-left: 4px;
    }
  `,
})
export class PreloadersPreview {
  protected readonly variant = signal<RubyCounterPreloaderVariant>('corner');

  constructor() {
    previewLoop(
      (['corner', 'ring', 'rise'] as const).map((v) => () => this.variant.set(v)),
      4200,
    );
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
  template: `<ruby-dock
    [items]="apps"
    aria-label="Apps"
  />`,
  styles: ':host { width: 100%; } ruby-dock { --dock-max: 32px; }',
})
export class DockPreview {
  protected readonly apps = APPS;
  private readonly dock = viewChild.required<RubyDock, ElementRef<HTMLElement>>(RubyDock, {
    read: ElementRef,
  });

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
    <ruby-content-swap
      [key]="variant()"
      [direction]="0"
    >
      @if (variant() === 'stack') {
        <ruby-morph-dialog
          src="sig/cover-2.jpg"
          title="Above the clouds"
          meta="Photo series · 2026"
          ><button rubyButton>Open</button></ruby-morph-dialog
        >
      } @else {
        <ruby-morph-dialog
          variant="split"
          src="sig/cover-5.jpg"
          title="Sea of clouds"
          meta="Album · 12 tracks"
          ><button rubyButton>Listen</button></ruby-morph-dialog
        >
      }
    </ruby-content-swap>
  `,
  styles: ':host { zoom: 0.8; } ruby-morph-dialog { display: block; width: 170px; }',
})
export class MorphDialogPreview {
  protected readonly variant = signal<RubyMorphDialogVariant>('stack');

  constructor() {
    previewLoop(
      (['stack', 'split'] as const).map((v) => () => this.variant.set(v)),
      3200,
    );
  }
}
