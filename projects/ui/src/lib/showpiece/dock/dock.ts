import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgpToolbar } from 'ng-primitives/toolbar';
import { RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import { motionBlur } from '../../foundations/motion/effects';
import { RuShapeAnimator } from '../../foundations/shape/animator';
import { RuInteractive } from '../../foundations/interactions/interactive';
import { RuLayer } from '../../foundations/shape/layer';
import { RuShape } from '../../foundations/shape/shape';
import { rectShape } from '../../foundations/shape/kinds';
import { RuToolbarItem, injectBarHotItem } from '../../actions/toolbar';
import { RuContentSwap } from '../../effects/content-swap';
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';
import { shelfShape } from './dock-kinds';

export interface RuDockItem {
  readonly id: string;
  readonly label: string;
  readonly icon: RuIconData;
  /** Shows the running dot under the icon. */
  readonly running?: boolean;
}

/**
 * - `magnify`: a +2 tray; icons grow out of it near the pointer and the tray widens with them.
 * - `shelf`: icons stand on a low shelf; a plate rises out of the shelf behind the hot icon,
 *   joined to it by concave corners, and slides along with the pointer.
 */
export type RuDockVariant = 'magnify' | 'shelf';

/** Peak scale under the pointer, and how far the swell reaches (in icon sizes, Gaussian sigma). */
const PEAK = 1.55;
const REACH = 1.35;
/** Time constant (ms at speed ×1) of the follow that smooths the swell and the plate. */
const FOLLOW = 60;
/** Margin of the shelf's plate around the hot icon. */
const PLATE = 6;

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
 * A row of app icons that magnify near the pointer, like a dock. Neighbours swell with the icon
 * under the pointer and the tray widens smoothly around them, so nothing jumps. One tooltip slides
 * between icons; a click bounces the icon. Arrow keys move focus (ng-primitives toolbar) and the
 * focused icon swells too. On touch there is no swell, a tap only bounces; at Instant nothing
 * swells or bounces.
 *
 *   <ru-dock [items]="apps" aria-label="Apps" (activate)="open($event)" />
 *
 * CSS: `--dock-size` (44px icons), `--dock-gap` (6px).
 */
@Component({
  selector: 'ru-dock',
  imports: [RuShape, RuLayer, RuInteractive, RuIcon, RuToolbarItem, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpToolbar],
  host: {
    class: 'ru-dock',
    '[attr.data-variant]': 'variant()',
    '[style.--dock-n]': 'items().length',
    '(pointermove)': 'track($event)',
    '(pointerleave)': 'track(null)',
  },
  template: `
    <div #tray class="ru-dock-tray" [ruShape]="kind()" [ruShapeTarget]="plate()?.nativeElement" ruLayer="2">
      @if (variant() === 'shelf') {
        <span #plate class="ru-dock-plate" aria-hidden="true"></span>
      }
      @for (item of items(); track item.id) {
        <button
          type="button"
          class="ru-dock-item"
          ruToolbarItem
          ruInteractive
          [attr.aria-label]="item.label"
          [attr.data-running]="item.running ? '' : null"
          (click)="press($event, item)"
        >
          <span class="ru-dock-icon" ruShape ruLayer="1" ruPaint="control"><ru-icon [icon]="item.icon" /></span>
        </button>
      }
      <span #tipBox class="ru-dock-tip" ruShape aria-hidden="true" [class.on]="tipOn()">
        <ru-content-swap [key]="tip()" [direction]="tipDir()">{{ tip() }}</ru-content-swap>
      </span>
    </div>
  `,
  styleUrl: './dock.scss',
})
export class RuDock {
  readonly items = input.required<readonly RuDockItem[]>();
  readonly variant = input<RuDockVariant>('magnify');
  /** Emits the item that was clicked or tapped. */
  readonly activate = output<RuDockItem>();

  protected readonly kind = computed(() => (this.variant() === 'shelf' ? shelfShape : rectShape));
  protected readonly tip = signal('');
  protected readonly tipOn = signal(false);
  protected readonly tipDir = signal(0);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly tray = viewChild.required<ElementRef<HTMLElement>>('tray');
  protected readonly plate = viewChild<ElementRef<HTMLElement>>('plate');
  private readonly tipEl = viewChild.required<ElementRef<HTMLElement>>('tipBox');
  private readonly shapes = viewChildren(RuShape);
  private readonly motion = inject(RuMotion);
  private readonly animator = inject(RuShapeAnimator);

  /** Pointer x from the dock's centre, or null when the pointer is away. */
  private pointer: number | null = null;
  /** The last pointer position, replayed when icons slide under a pointer that holds still. */
  private client = { clientX: 0, clientY: 0 };
  private hot = -1;
  private scales: number[] = [];
  /** The plate and tip follow the hot icon: x of its centre and its scale, smoothed. */
  private follow = { x: 0, s: 1, on: 0 };
  private metrics: Metrics | null = null;
  private stop: (() => void) | null = null;
  private running = false;
  private last = 0;

  constructor() {
    injectBarHotItem((el) => this.onHot(el));
    afterNextRender(() => this.kick());
    const win = this.host.ownerDocument.defaultView;
    const resize = () => {
      this.metrics = null;
      this.kick();
    };
    afterNextRender(() => win?.addEventListener('resize', resize));
    inject(DestroyRef).onDestroy(() => {
      this.stop?.();
      win?.removeEventListener('resize', resize);
    });
  }

  protected track(e: PointerEvent | null): void {
    if (e?.pointerType === 'touch') return;
    if (e) {
      const r = this.host.getBoundingClientRect();
      this.pointer = e.clientX - (r.left + r.width / 2);
      this.client = { clientX: e.clientX, clientY: e.clientY };
    } else {
      this.pointer = null;
    }
    this.kick();
  }

  protected press(e: MouseEvent, item: RuDockItem): void {
    this.activate.emit(item);
    if (this.motion.instant()) return;
    const icon = (e.currentTarget as HTMLElement).querySelector<HTMLElement>('.ru-dock-icon');
    // A launch hop: up, down, a smaller hop, settle. Gravity-like: out of the ground fast, back slowly.
    const up = 'cubic-bezier(.2, .7, .3, 1)';
    const down = 'cubic-bezier(.6, 0, .85, .45)';
    icon?.animate(
      [
        { translate: '0 0', easing: up },
        { translate: '0 -38%', easing: down, offset: 0.34 },
        { translate: '0 0', easing: up, offset: 0.62 },
        { translate: '0 -12%', easing: down, offset: 0.8 },
        { translate: '0 0' },
      ],
      { duration: this.motion.ms(RU_DURATION.morph * 1.6) },
    );
  }

  private onHot(el: HTMLElement | null): void {
    const items = [...this.tray().nativeElement.querySelectorAll<HTMLElement>('.ru-dock-item')];
    const index = el ? items.indexOf(el) : -1;
    const sliding = this.tipOn() && index >= 0 && this.hot >= 0;
    this.tipDir.set(sliding ? Math.sign(index - this.hot) : 0);
    if (sliding && this.hot !== index) {
      motionBlur(this.tipEl().nativeElement, this.motion.ms(RU_DURATION.move), 1.2, 'x');
    }
    if (index >= 0 && this.hot < 0) this.follow.x = NaN; // appear in place, not slide in from the last spot
    this.hot = index;
    if (index >= 0) this.tip.set(el?.getAttribute('aria-label') ?? '');
    this.tipOn.set(index >= 0);
    this.kick();
  }

  private kick(): void {
    if (this.running) return;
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
    const len = (name: string, fallback: number) => parseFloat(cs.getPropertyValue(name)) || fallback;
    // --dock-size is a min() of the container width; an item's height (never written) resolves it.
    const size = this.tray().nativeElement.querySelector<HTMLElement>('.ru-dock-item')?.offsetHeight || 44;
    const gap = len('--dock-gap', 6);
    const n = this.items().length;
    const padX = parseFloat(cs.paddingLeft) || 0;
    const base = size * n + gap * (n - 1) + padX * 2;
    return { size, gap, padX, radius: len('--dock-icon-r', 12), room: Math.max(0, this.host.clientWidth - base) };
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
    // From the left edge of the first icon (the tray is centred on the host).
    let at = x + total / 2;
    const rest = (n * m.size + m.gap * (n - 1)) / 2;
    for (let i = 0; i < n; i++) {
      const w = widths[i];
      if (at < w + m.gap / 2 || i === n - 1) return i * (m.size + m.gap) + (at / w) * m.size - rest;
      at -= w + m.gap;
    }
    return x;
  }

  /** One frame: swell, tray width, plate and tip. Returns whether anything still moves. */
  private step(now: number): boolean {
    const m = (this.metrics ??= this.measure());
    const n = this.items().length;
    const dt = this.last ? now - this.last : 16;
    this.last = now;
    const tau = this.motion.ms(FOLLOW);
    const k = tau > 0 ? 1 - Math.exp(-dt / tau) : 1;

    // The swell is centred on the pointer, or on the focused icon when the keyboard moves.
    const pitch = m.size + m.gap;
    const keyboard = this.pointer === null && this.hot >= 0 && !!this.host.querySelector('.ru-dock-item:focus-visible');
    const centre = this.pointer !== null ? this.unswell(this.pointer, m) : keyboard ? (this.hot - (n - 1) / 2) * pitch : null;
    const swell = !this.motion.instant() && centre !== null;
    let targets = Array.from({ length: n }, (_, i) => {
      if (!swell) return 1;
      const d = ((i - (n - 1) / 2) * pitch - centre) / (m.size * REACH);
      return 1 + (PEAK - 1) * Math.exp(-d * d);
    });
    // Never grow wider than the room around the dock.
    const extra = sum(targets.map((t) => (t - 1) * m.size));
    if (extra > m.room) targets = targets.map((t) => 1 + ((t - 1) * m.room) / extra);

    if (this.scales.length !== n) this.scales = targets.slice();
    let busy = false;
    this.scales = this.scales.map((s, i) => {
      const next = s + (targets[i] - s) * k;
      if (Math.abs(targets[i] - next) <= 0.002) return targets[i];
      busy = true;
      return next;
    });

    const cells = [...this.tray().nativeElement.querySelectorAll<HTMLElement>('.ru-dock-item')];
    cells.forEach((cell, i) => {
      const w = m.size * this.scales[i];
      cell.style.width = `${w}px`;
      const icon = cell.firstElementChild as HTMLElement;
      icon.style.width = icon.style.height = `${w}px`;
      icon.style.borderRadius = `${m.radius * this.scales[i]}px`;
    });

    // The hot icon's centre from the widths just written (no layout read).
    const lefts = this.scales.map((_, i) => m.padX + sum(this.scales.slice(0, i).map((s) => s * m.size)) + i * m.gap);
    if (centre !== null && this.pointer !== null) {
      const under = Math.round(centre / pitch + (n - 1) / 2);
      // The nearest-item hover only measures on pointer moves; let it measure the new layout.
      if (under !== this.hot && under >= 0 && under < n) {
        this.host.dispatchEvent(new PointerEvent('pointermove', { ...this.client, pointerType: 'mouse' }));
      }
    }
    const f = this.follow;
    const on = this.hot >= 0 ? 1 : 0;
    if (this.hot >= 0) {
      const x = lefts[this.hot] + (m.size * this.scales[this.hot]) / 2;
      const s = this.scales[this.hot];
      if (Number.isNaN(f.x)) Object.assign(f, { x, s });
      f.x += (x - f.x) * k;
      f.s += (s - f.s) * k;
      if (Math.abs(x - f.x) > 0.3 || Math.abs(s - f.s) > 0.002) busy = true;
    }
    f.on += (on - f.on) * k;
    if (Math.abs(on - f.on) > 0.01) busy = true;
    else f.on = on;

    const lift = m.size * (f.s - 1);
    const tip = this.tipEl().nativeElement.style;
    tip.setProperty('--x', `${f.x}px`);
    tip.setProperty('--lift', `${lift}px`);

    const plate = this.plate()?.nativeElement.style;
    if (plate) {
      const w = m.size * f.s + PLATE * 2;
      const h = (m.size * f.s + PLATE) * f.on;
      plate.width = `${w}px`;
      plate.height = `${h}px`;
      plate.left = `${f.x - w / 2}px`;
    }
    return busy;
  }
}
