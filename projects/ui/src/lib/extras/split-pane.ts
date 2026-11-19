import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RuShape } from '../foundations/shape';

/**
 * - `pill`: a −1 pill grip always sits in the gap between the panes.
 * - `line`: a hairline; the pill shows on hover or focus and slides along the line to the pointer.
 */
export type RuSplitPaneLook = 'pill' | 'line';

/** `horizontal` puts the panes side by side; `vertical` stacks them. */
export type RuSplitPaneOrientation = 'horizontal' | 'vertical';

/** Keyboard step in percent; Shift takes a big step. */
const STEP = 2;
const BIG_STEP = 10;

/**
 * Two panes with a draggable divider. Mark the panes `ruStart` and `ruEnd`. `size` is the start
 * pane's share in percent (two-way). Drag the grip, or focus it and use the arrow keys (Shift for
 * big steps, Home and End for the limits); double-click or Enter returns to the size it started at.
 * Neither pane gets smaller than `min` pixels, also when the container shrinks. With `snaps`, a
 * release lands on the nearest stop, arrows hop between stops, and the grip shows the split.
 *
 *   <ru-split-pane [(size)]="split" [min]="160">
 *     <nav ruStart>…</nav>
 *     <main ruEnd>…</main>
 *   </ru-split-pane>
 */
@Component({
  selector: 'ru-split-pane',
  imports: [RuShape, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-split',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-look]': 'look()',
    '[attr.data-dragging]': 'dragging() ? "" : null',
    '[style.--split]': 'size()',
    '[style.--split-min]': 'min() + "px"',
  },
  template: `
    <ng-content select="[ruStart]" />
    <div
      class="ru-split-handle"
      role="separator"
      tabindex="0"
      [attr.aria-label]="label()"
      [attr.aria-orientation]="horizontal() ? 'vertical' : 'horizontal'"
      [attr.aria-valuenow]="rounded()"
      [attr.aria-valuemin]="0"
      [attr.aria-valuemax]="100"
      [style.--grip-at]="gripAt()"
      (pointerdown)="grab($event)"
      (pointermove)="move($event)"
      (pointerup)="release($event)"
      (pointercancel)="release($event)"
      (lostpointercapture)="dragging.set(false)"
      (dblclick)="reset()"
      (keydown)="key($event)"
      (focus)="gripAt.set('50%')"
    >
      <span class="ru-split-grip" ruShape [attr.data-layer]="-1">
        @if (snaps().length) {
          <span class="ru-split-readout" aria-hidden="true"><ru-sliding-number [value]="rounded()" /></span>
        }
      </span>
    </div>
    <ng-content select="[ruEnd]" />
  `,
  styleUrl: './split-pane.scss',
})
export class RuSplitPane {
  /** The start pane's share of the space, in percent. */
  readonly size = model(50);
  readonly orientation = input<RuSplitPaneOrientation>('horizontal');
  readonly look = input<RuSplitPaneLook>('pill');
  /** The smallest either pane may get, in pixels. */
  readonly min = input(120, { transform: numberAttribute });
  /** Stops in percent that a release snaps to, e.g. [25, 50, 75]. */
  readonly snaps = input<readonly number[]>([]);
  readonly label = input('Resize panes', { alias: 'aria-label' });

  protected readonly dragging = signal(false);
  /** Where the grip sits along the divider (the `line` look follows the pointer). */
  protected readonly gripAt = signal('50%');
  protected readonly horizontal = computed(() => this.orientation() === 'horizontal');
  protected readonly rounded = computed(() => Math.round(this.size()));

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private initial = 50;

  constructor() {
    afterNextRender(() => (this.initial = this.size()));
  }

  reset(): void {
    this.size.set(this.initial);
  }

  protected grab(event: PointerEvent): void {
    if (event.button !== 0) return;
    // No preventDefault: the press focuses the handle (for the arrow keys) without a focus ring.
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.dragging.set(true);
  }

  protected move(event: PointerEvent): void {
    const handle = event.currentTarget as HTMLElement;
    const h = this.horizontal();
    const box = handle.getBoundingClientRect();
    this.gripAt.set(`${h ? event.clientY - box.top : event.clientX - box.left}px`);
    if (!this.dragging()) return;
    const area = this.host.getBoundingClientRect();
    const span = (h ? area.width : area.height) - (h ? box.width : box.height);
    const offset = (h ? event.clientX - area.left : event.clientY - area.top) - (h ? box.width : box.height) / 2;
    this.size.set(this.clamp((offset / span) * 100));
  }

  protected release(event: PointerEvent): void {
    if (!this.dragging()) return;
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
    this.dragging.set(false);
    const stops = this.snaps();
    if (stops.length) this.size.set(this.clamp(nearest(stops, this.size())));
  }

  protected key(event: KeyboardEvent): void {
    const stops = this.snaps();
    const now = this.size();
    const step = event.shiftKey ? BIG_STEP : STEP;
    const back = () => (stops.length ? ([...stops].reverse().find((s) => s < now - 0.5) ?? 0) : now - step);
    const fwd = () => (stops.length ? (stops.find((s) => s > now + 0.5) ?? 100) : now + step);
    const targets: Record<string, () => number> = {
      [this.horizontal() ? 'ArrowLeft' : 'ArrowUp']: back,
      [this.horizontal() ? 'ArrowRight' : 'ArrowDown']: fwd,
      Home: () => 0,
      End: () => 100,
      Enter: () => this.initial,
    };
    const target = targets[event.key];
    if (!target) return;
    event.preventDefault();
    this.size.set(this.clamp(target()));
  }

  /** Keeps both panes at least `min` pixels. */
  private clamp(pct: number): number {
    const handle = this.host.querySelector<HTMLElement>(':scope > .ru-split-handle');
    const area = this.horizontal() ? this.host.clientWidth - (handle?.offsetWidth ?? 0) : this.host.clientHeight - (handle?.offsetHeight ?? 0);
    const floor = area > 0 ? Math.min(50, (this.min() / area) * 100) : 0;
    return Math.min(100 - floor, Math.max(floor, pct));
  }
}

const nearest = (stops: readonly number[], value: number) =>
  stops.reduce((best, s) => (Math.abs(s - value) < Math.abs(best - value) ? s : best), stops[0]);
