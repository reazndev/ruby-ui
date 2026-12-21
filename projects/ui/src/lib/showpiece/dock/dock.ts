import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  output,
  signal,
  TemplateRef,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { NgpToolbar } from 'ng-primitives/toolbar';

import { injectBarHotItem, RubyToolbarItem } from '../../actions/toolbar';
import { RubyContentSwap } from '../../effects/content-swap';
import { isRtl } from '../../foundations/dom';
import { RubyInteractive } from '../../foundations/interactions/interactive';
import { type RubyMeasure, rubySizes } from '../../foundations/layout/sizes';
import { motionBlur } from '../../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { RubyShapeAnimator } from '../../foundations/shape/animator';
import { layoutSize } from '../../foundations/shape/box';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { relatedNode, requireElement } from '../../foundations/targets';
import { type RubyIconData } from '../../icons/format';
import { RubyIcon } from '../../icons/icon';

export interface RubyDockItem {
  readonly id: string;
  readonly label: string;
  readonly icon: RubyIconData;
  /** Shows the running dot under the icon. */
  readonly running?: boolean;
}

/** What a `rubyDockItem` template gets for one item. */
export interface RubyDockItemContext {
  readonly $implicit: RubyDockItem;
}

/**
 * Custom content on every tile, in place of the icon. The tile keeps its button, its `label` as
 * the accessible name and tooltip, and its swell; size the content in `cqw` to grow with it.
 */
@Directive({ selector: 'ng-template[rubyDockItem]' })
export class RubyDockItemTemplate {
  static ngTemplateContextGuard(
    _dir: RubyDockItemTemplate,
    _context: unknown,
  ): _context is RubyDockItemContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyDockItemContext>>(TemplateRef);
}

/** Peak scale under the pointer, and how far the swell reaches (in icon sizes, Gaussian sigma). */
const PEAK = 1.55;
const REACH = 1.35;
/** Time constant (ms at speed ×1) of the follow that smooths the swell and the tooltip. */
const FOLLOW = 60;

interface Metrics {
  size: number;
  gap: number;
  padX: number;
  radius: number;
  /** Width the dock may grow into. */
  room: number;
}

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/**
 * A row of app icons on a +1 tray that magnify near the pointer, like a dock. Icons grow out of the
 * tray, neighbours swell with the icon under the pointer and the tray widens smoothly around them,
 * so nothing jumps. One tooltip follows pointer and keyboard focus. Touch and Instant skip magnification.
 * An `ng-template rubyDockItem` replaces the icon on every tile.
 *
 *   <ruby-dock [items]="apps" aria-label="Apps" (activate)="open($event)" />
 *
 * CSS: `--dock-size` (44px icons), `--dock-gap` (6px).
 */
@Component({
  selector: 'ruby-dock',
  imports: [
    NgTemplateOutlet,
    RubyShape,
    RubyLayer,
    RubyInteractive,
    RubyIcon,
    RubyToolbarItem,
    RubyContentSwap,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpToolbar],
  host: {
    class: 'ruby-dock',
    '[style.--dock-n]': 'items().length',
    '(focusin)': 'focusItem($event)',
    '(focusout)': 'leaveFocus($event)',
    '(pointermove)': 'track($event)',
    '(pointerleave)': 'track(null)',
  },
  template: `
    <div
      #tray
      class="ruby-dock-tray"
      rubyShape
      rubyLayer="1"
    >
      @for (item of items(); track item.id) {
        <button
          type="button"
          class="ruby-dock-item"
          rubyToolbarItem
          rubyInteractive
          [attr.aria-label]="item.label"
          [attr.data-running]="item.running ? '' : null"
          (click)="activate.emit(item)"
        >
          <span
            class="ruby-dock-icon"
            rubyShape
            rubyLayer="1"
            rubyPaint="control"
          >
            @if (custom(); as t) {
              <ng-container
                [ngTemplateOutlet]="t.template"
                [ngTemplateOutletContext]="{ $implicit: item }"
              />
            } @else {
              <ruby-icon [icon]="item.icon" />
            }
          </span>
        </button>
      }
      <span
        #tipBox
        class="ruby-dock-tip"
        rubyShape
        aria-hidden="true"
        [class.on]="tipOn()"
      >
        @for (s of [tipSession()]; track 'run:' + s) {
          @if (tip()) {
            <ruby-content-swap
              [key]="tip()"
              [direction]="tipDir()"
              >{{ tip() }}</ruby-content-swap
            >
          }
        }
      </span>
    </div>
  `,
  styleUrl: './dock.scss',
})
export class RubyDock {
  readonly items = input.required<readonly RubyDockItem[]>();
  /** Emits the item that was clicked or tapped. */
  readonly activate = output<RubyDockItem>();
  protected readonly custom = contentChild(RubyDockItemTemplate);

  protected readonly tip = signal('');
  protected readonly tipOn = signal(false);
  protected readonly tipDir = signal(0);
  /** Increments on each fresh tooltip appearance so it mounts at full width instead of swapping from the last label. */
  protected readonly tipSession = signal(0);

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly tray = viewChild.required<ElementRef<HTMLElement>>('tray');
  private readonly tipEl = viewChild.required<ElementRef<HTMLElement>>('tipBox');
  private readonly shapes = viewChildren(RubyShape);
  private readonly motion = inject(RubyMotion);
  private readonly animator = inject(RubyShapeAnimator);

  /** 1, or -1 in RTL, where the first icon is on the right. Every x here runs from the first icon to the last. */
  private dir = 1;
  /** Pointer x from the dock's centre, or null when the pointer is away. */
  private pointer: number | null = null;
  /** The last pointer position, replayed when icons slide under a pointer that holds still. */
  private client = { clientX: 0, clientY: 0 };
  private hot = -1;
  private scales: number[] = [];
  /** The tip follows the hot icon: x of its centre and its scale, smoothed. */
  private readonly follow = { x: 0, s: 1 };
  private metrics: Metrics | null = null;
  private stop: (() => void) | null = null;
  private running = false;
  private last = 0;

  constructor() {
    injectBarHotItem((el) => this.onHot(el));
    afterNextRender(() => rubySizes.observe(this.host, this.remeasure));
    // The icon size depends on how many share the width.
    afterRenderEffect(() => {
      this.items();
      rubySizes.afterLayout(this.remeasure);
    });
    inject(DestroyRef).onDestroy(() => {
      this.stop?.();
      rubySizes.unobserve(this.host, this.remeasure);
      rubySizes.cancel(this.remeasure);
    });
  }

  private readonly remeasure: RubyMeasure = () => {
    const metrics = this.measure();
    return () => {
      this.metrics = metrics;
      if (this.hot >= this.items().length) {
        this.onHot(null);
      }
      this.kick();
      // The hovered icon may have left the list.
      if (this.pointer !== null) {
        this.replayPointer();
      }
    };
  };

  protected focusItem(event: FocusEvent): void {
    if (requireElement(event.target, Element).matches(':focus-visible')) {
      this.track(null);
    }
  }

  protected leaveFocus(event: FocusEvent): void {
    if (this.pointer === null && !this.host.contains(relatedNode(event.relatedTarget))) {
      this.onHot(null);
    }
  }

  protected track(e: PointerEvent | null): void {
    if (e?.pointerType === 'touch') {
      return;
    }
    if (e) {
      const r = this.host.getBoundingClientRect();
      this.readDirection();
      this.pointer = this.dir * (e.clientX - (r.left + r.width / 2));
      this.client = { clientX: e.clientX, clientY: e.clientY };
    } else {
      this.pointer = null;
    }
    this.kick();
  }

  private readDirection(): void {
    this.dir = isRtl(this.host) ? -1 : 1;
  }

  private onHot(hovered: HTMLElement | null): void {
    this.readDirection();
    const items = [...this.tray().nativeElement.querySelectorAll<HTMLElement>('.ruby-dock-item')];
    const focused = this.host.querySelector<HTMLElement>('.ruby-dock-item:focus-visible');
    const el = hovered ?? focused;
    const index = el ? items.indexOf(el) : -1;
    const wasOn = this.tipOn();
    const sliding = wasOn && index >= 0 && this.hot >= 0;
    this.tipDir.set(sliding ? this.dir * Math.sign(index - this.hot) : 0);
    if (sliding && this.hot !== index) {
      motionBlur(this.tipEl().nativeElement, this.motion.ms(RUBY_DURATION.move), 1.2, 'x');
    }
    if (index >= 0 && !wasOn) {
      this.follow.x = NaN; // appear in place, not slide in from the last spot
      this.tipSession.update((s) => s + 1);
    }
    this.hot = index;
    if (index >= 0) {
      this.tip.set(items[index].getAttribute('aria-label') ?? '');
    }
    this.tipOn.set(index >= 0);
    this.kick();
  }

  private kick(): void {
    if (this.running) {
      return;
    }
    this.last = 0;
    // drive() runs the first step at once, so the flag is set before it can finish.
    this.running = true;
    this.stop = this.animator.drive(
      (now) => (this.running = this.step(now)),
      () => this.shapes(),
    );
  }

  private measure(): Metrics {
    const cs = getComputedStyle(this.tray().nativeElement);
    const len = (name: string, fallback: number) =>
      nonZeroOr(parseFloat(cs.getPropertyValue(name)), fallback);
    // --dock-size is a min() of the container width; an item's height (never written) resolves it.
    const item = this.tray().nativeElement.querySelector<HTMLElement>('.ruby-dock-item');
    const size = nonZeroOr(item ? layoutSize(item)[1] : null, 44);
    const gap = len('--dock-gap', 6);
    const n = this.items().length;
    const padX = nonZeroOr(parseFloat(cs.paddingLeft), 0);
    const base = size * n + gap * (n - 1) + padX * 2;
    return {
      size,
      gap,
      padX,
      radius: len('--dock-icon-r', 12),
      room: Math.max(0, this.host.clientWidth - base),
    };
  }

  /**
   * Where the pointer would be in the dock at rest: the same icon, at the same fraction across it.
   * The swell is laid out from rest positions, so the icon under the pointer is the one that swells
   * most, and it agrees with the hot item, which is measured on the swollen layout.
   */
  private unswell(x: number, m: Metrics): number {
    const n = this.items().length;
    const scales = this.scales.length === n ? this.scales : Array<number>(n).fill(1);
    const widths = scales.map((s) => s * m.size);
    const total = sum(widths) + m.gap * (n - 1);
    // From the outer edge of the first icon (the tray is centred on the host).
    let at = x + total / 2;
    const rest = (n * m.size + m.gap * (n - 1)) / 2;
    for (let i = 0; i < n; i++) {
      const w = widths[i];
      if (at < w + m.gap / 2 || i === n - 1) {
        return i * (m.size + m.gap) + (at / w) * m.size - rest;
      }
      at -= w + m.gap;
    }
    return x;
  }

  private swellCentre(n: number, m: Metrics, pitch: number): number | null {
    if (this.pointer !== null) {
      return this.unswell(this.pointer, m);
    }
    if (this.hot < 0 || !this.host.querySelector('.ruby-dock-item:focus-visible')) {
      return null;
    }
    return (this.hot - (n - 1) / 2) * pitch;
  }

  private swellTargets(n: number, m: Metrics, pitch: number, centre: number | null): number[] {
    const swell = !this.motion.instant() && centre !== null;
    let targets = Array.from({ length: n }, (_, i) => {
      if (!swell) {
        return 1;
      }
      const d = ((i - (n - 1) / 2) * pitch - centre) / (m.size * REACH);
      return 1 + (PEAK - 1) * Math.exp(-d * d);
    });
    // Never grow wider than the room around the dock.
    const extra = sum(targets.map((t) => (t - 1) * m.size));
    if (extra > m.room) {
      targets = targets.map((t) => 1 + ((t - 1) * m.room) / extra);
    }
    return targets;
  }

  private refreshHover(centre: number | null, pitch: number, n: number): void {
    if (centre !== null && this.pointer !== null) {
      const under = Math.round(centre / pitch + (n - 1) / 2);
      // The nearest-item hover only measures on pointer moves; let it measure the new layout.
      if (under !== this.hot && under >= 0 && under < n) {
        this.replayPointer();
      }
    }
  }

  private replayPointer(): void {
    this.host.dispatchEvent(
      new PointerEvent('pointermove', { ...this.client, pointerType: 'mouse' }),
    );
  }

  /** One frame: swell, tray width and tip. Returns whether anything still moves. */
  private step(now: number): boolean {
    const m = (this.metrics ??= this.measure());
    const n = this.items().length;
    const dt = this.last !== 0 ? now - this.last : 16;
    this.last = now;
    const tau = this.motion.ms(FOLLOW);
    const k = tau > 0 ? 1 - Math.exp(-dt / tau) : 1;

    // The swell is centred on the pointer, or on the focused icon when the keyboard moves.
    const pitch = m.size + m.gap;
    const centre = this.swellCentre(n, m, pitch);
    const targets = this.swellTargets(n, m, pitch, centre);
    if (this.scales.length !== n) {
      this.scales = targets.slice();
    }
    let busy = false;
    this.scales = this.scales.map((s, i) => {
      const next = s + (targets[i] - s) * k;
      if (Math.abs(targets[i] - next) <= 0.002) {
        return targets[i];
      }
      busy = true;
      return next;
    });

    const cells = [...this.tray().nativeElement.querySelectorAll<HTMLElement>('.ruby-dock-item')];
    cells.forEach((cell, i) => {
      const w = m.size * this.scales[i];
      cell.style.setProperty('width', `${w}px`);
      const icon = requireElement(cell.firstElementChild, HTMLElement);
      icon.style.width = icon.style.height = `${w}px`;
      icon.style.borderRadius = `${m.radius * this.scales[i]}px`;
    });

    // The hot icon's centre from the widths just written (no layout read).
    const starts = this.scales.map(
      (_, i) => m.padX + sum(this.scales.slice(0, i).map((s) => s * m.size)) + i * m.gap,
    );
    this.refreshHover(centre, pitch, n);
    const f = this.follow;
    if (this.hot >= 0) {
      const x = starts[this.hot] + (m.size * this.scales[this.hot]) / 2;
      const s = this.scales[this.hot];
      if (Number.isNaN(f.x)) {
        Object.assign(f, { x, s });
      }
      f.x += (x - f.x) * k;
      f.s += (s - f.s) * k;
      if (Math.abs(x - f.x) > 0.3 || Math.abs(s - f.s) > 0.002) {
        busy = true;
      }
    }

    const lift = m.size * (f.s - 1);
    const tip = this.tipEl().nativeElement.style;
    const width = 2 * m.padX + sum(this.scales) * m.size + (n - 1) * m.gap;
    tip.setProperty('--x', `${this.dir < 0 ? width - f.x : f.x}px`);
    tip.setProperty('--lift', `${lift}px`);
    return busy;
  }
}
