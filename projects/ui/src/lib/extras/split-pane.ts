import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  ViewEncapsulation,
} from '@angular/core';

import { RubyIconButton } from '../actions/button';
import { RubySlidingNumber } from '../effects/sliding-number';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import {
  rubyPanelLeftClose,
  rubyPanelLeftOpen,
  rubyPanelTopClose,
  rubyPanelTopOpen,
} from '../icons';
import { injectLabelOr, injectRubyLabels } from '../services/labels';

/** `horizontal` puts the panes side by side; `vertical` stacks them. */
export type RubySplitPaneOrientation = 'horizontal' | 'vertical';

/**
 * Which edge draws the snap ticks. Across side-by-side panes `start` is the top edge and `end` the
 * bottom; across stacked panes `start` is the left edge and `end` the right.
 */
export type RubySplitPaneTicks = 'start' | 'end' | 'none';

/** Keyboard step in percent; Shift takes a big step. */
const STEP = 2;
const BIG_STEP = 10;
const PERCENT: Intl.NumberFormatOptions = {
  style: 'unit',
  unit: 'percent',
  maximumFractionDigits: 0,
};

/**
 * Two panes with a hairline divider. Mark the panes `rubyStart` and `rubyEnd`. `size` is the start
 * pane's share in percent (two-way). Hover shows a grip at the pointer; drag it and the grip shows
 * the split in percent. Focus the divider for the arrow keys (Shift for big steps, Home and End for
 * the limits); double-click or Enter returns to the size it started at. Neither pane gets smaller
 * than `min` pixels, also when the container shrinks.
 *
 * With `snaps`, the divider only rests on those stops: a release lands on the nearest one, the
 * arrows hop between them, and Home and End go to the first and last. Each stop is drawn as a small
 * tick on the `ticks` edge, and the tick the divider will land on lights up while dragging.
 *
 *   <ruby-split-pane [(size)]="split" [min]="160" [snaps]="[25, 50, 75]">
 *     <nav rubyStart>…</nav>
 *     <main rubyEnd>…</main>
 *   </ruby-split-pane>
 */
@Component({
  selector: 'ruby-split-pane',
  imports: [RubyShape, RubySlidingNumber, RubyIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-split',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-dragging]': 'dragging() ? "" : null',
    '[attr.data-collapsed]': 'closed() ? "" : null',
    '[attr.data-keyed]': 'keyed() ? "" : null',
    '[style.--split]': 'size()',
    '[style.--split-min]': 'min() + "px"',
  },
  template: `
    <ng-content select="[rubyStart]" />
    <div class="ruby-split-bar">
      <div
        class="ruby-split-handle"
        role="separator"
        [attr.inert]="closed() ? '' : null"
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
        (focus)="$any($event.target).matches(':focus-visible') && gripAt.set('50%')"
        (blur)="keyed.set(false)"
      >
        <span
          class="ruby-split-grip"
          rubyShape
          data-layer="-1"
        >
          <span
            class="ruby-split-readout"
            aria-hidden="true"
          >
            <ruby-sliding-number
              centered
              [value]="rounded()"
              [format]="percent"
              [announce]="false"
            />
          </span>
        </span>
      </div>
      @if (collapsible()) {
        <button
          class="ruby-split-toggle"
          rubyIconButton
          size="sm"
          variant="secondary"
          round
          [icon]="toggleIcon()"
          [aria-label]="closed() ? t.restorePane : t.collapsePane"
          [attr.aria-expanded]="!closed()"
          (click)="toggle()"
        ></button>
      }
    </div>
    <ng-content select="[rubyEnd]" />
    @if (!closed() && snaps().length && ticks() !== 'none') {
      <div
        class="ruby-split-ticks"
        [attr.data-edge]="ticks()"
        aria-hidden="true"
      >
        @for (stop of snaps(); track stop) {
          <i
            [style.--at]="stop"
            [attr.data-on]="stop === landing() ? '' : null"
          ></i>
        }
      </div>
    }
  `,
  styleUrl: './split-pane.scss',
})
export class RubySplitPane {
  protected readonly t = injectRubyLabels();
  /** Show the button that hides and restores the start pane. */
  readonly collapsible = input(false, { transform: booleanAttribute });
  /** Hiding the pane preserves its last expanded size. */
  readonly collapsed = model(false);
  protected readonly closed = computed(() => this.collapsible() && this.collapsed());
  protected readonly toggleIcon = computed(() => {
    if (this.horizontal()) {
      if (this.closed()) {
        return rubyPanelLeftOpen;
      }
      return rubyPanelLeftClose;
    }
    if (this.closed()) {
      return rubyPanelTopOpen;
    }
    return rubyPanelTopClose;
  });
  /** The start pane's share of the space, in percent. */
  readonly size = model(50);
  readonly orientation = input<RubySplitPaneOrientation>('horizontal');
  /** The smallest either pane may get, in pixels. */
  readonly min = input(120, { transform: numberAttribute });
  /** Stops in percent that the divider snaps to, e.g. [25, 50, 75]. */
  readonly snaps = input<readonly number[]>([]);
  /** The edge that shows a tick for each snap stop, or `none`. */
  readonly ticks = input<RubySplitPaneTicks>('end');
  readonly labelOverride = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly label = injectLabelOr(this.labelOverride, 'resizePanes');

  protected readonly percent = PERCENT;
  protected readonly dragging = signal(false);
  /** The last change came from an arrow, Home or End key: the pane follows with a short ease. */
  protected readonly keyed = signal(false);
  /** Where the grip sits along the divider: it follows the pointer. */
  protected readonly gripAt = signal('50%');
  protected readonly horizontal = computed(() => this.orientation() === 'horizontal');
  protected readonly rounded = computed(() => Math.round(this.size()));
  /** The stop the divider rests on, or while dragging, the one a release would land on. */
  protected readonly landing = computed(() => {
    const stops = this.sortedSnaps();
    if (stops.length === 0) {
      return null;
    }
    const stop = nearest(stops, this.size());
    return this.dragging() || Math.abs(stop - this.size()) < 0.5 ? stop : null;
  });

  private readonly sortedSnaps = computed(() => [...this.snaps()].sort((a, b) => a - b));
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private initial = 50;
  /** How far from the divider's centre the pointer took hold, along the drag axis. */
  private grabOffset = 0;

  constructor() {
    afterNextRender(() => (this.initial = this.size()));
  }

  protected toggle(): void {
    this.keyed.set(false);
    this.collapsed.set(!this.closed());
  }

  reset(): void {
    if (this.closed()) {
      this.collapsed.set(false);
    }
    this.keyed.set(false);
    this.size.set(this.initial);
  }

  protected grab(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }
    this.keyed.set(false);
    const handle = requireElement(event.currentTarget, HTMLElement);
    // No preventDefault: the press focuses the handle (for the arrow keys) without a focus ring.
    handle.setPointerCapture(event.pointerId);
    // Hold the divider where it is drawn (it may still be springing to a stop) and keep the
    // pointer's offset into it, so neither the divider nor the grab point jumps.
    const box = handle.getBoundingClientRect();
    const centre = this.horizontal() ? box.left + box.width / 2 : box.top + box.height / 2;
    this.grabOffset = (this.horizontal() ? event.clientX : event.clientY) - centre;
    const held = this.sizeAt(box, centre);
    this.size.set(held);
    this.dragging.set(true);
    // The bindings land at the next change detection; until then the snap transition would carry
    // the divider on for a frame, so write the same values now.
    this.host.style.setProperty('--split', `${held}`);
    this.host.setAttribute('data-dragging', '');
  }

  protected move(event: PointerEvent): void {
    const handle = requireElement(event.currentTarget, HTMLElement);
    const h = this.horizontal();
    const box = handle.getBoundingClientRect();
    this.gripAt.set(`${h ? event.clientY - box.top : event.clientX - box.left}px`);
    if (!this.dragging()) {
      return;
    }
    this.size.set(
      this.clamp(this.sizeAt(box, (h ? event.clientX : event.clientY) - this.grabOffset)),
    );
  }

  /** The start pane's share that puts the divider's centre at `centre` (a client coordinate). */
  private sizeAt(handle: DOMRect, centre: number): number {
    const h = this.horizontal();
    const area = this.host.getBoundingClientRect();
    const span = h ? area.width - handle.width : area.height - handle.height;
    const offset = centre - (h ? area.left + handle.width / 2 : area.top + handle.height / 2);
    if (span <= 0) {
      return this.size();
    }
    const share = (offset / span) * 100;
    return h && this.host.matches(':dir(rtl)') ? 100 - share : share;
  }

  protected release(event: PointerEvent): void {
    if (!this.dragging()) {
      return;
    }
    const target: Partial<HTMLElement> = requireElement(event.currentTarget, HTMLElement);
    target.releasePointerCapture?.(event.pointerId);
    this.dragging.set(false);
    const stops = this.sortedSnaps();
    if (stops.length > 0) {
      this.size.set(this.clamp(nearest(stops, this.size())));
    }
  }

  protected key(event: KeyboardEvent): void {
    const target = this.keyTarget(event);
    if (target === undefined) {
      return;
    }
    event.preventDefault();
    this.keyed.set(event.key !== 'Enter');
    this.size.set(this.clamp(target));
  }

  /** The size a key moves to; with snap stops, only stops. */
  private arrowKeys(): [string, string] {
    if (!this.horizontal()) {
      return ['ArrowUp', 'ArrowDown'];
    }
    return this.host.matches(':dir(rtl)')
      ? ['ArrowRight', 'ArrowLeft']
      : ['ArrowLeft', 'ArrowRight'];
  }

  private snapTarget(
    key: string,
    stops: readonly number[],
    now: number,
    back: string,
    fwd: string,
  ): number | undefined {
    if (key === back) {
      return [...stops].reverse().find((s) => s < now - 0.5) ?? stops[0];
    }
    if (key === fwd) {
      return stops.find((s) => s > now + 0.5) ?? stops[stops.length - 1];
    }
    if (key === 'Home') {
      return stops[0];
    }
    if (key === 'End') {
      return stops[stops.length - 1];
    }
    return undefined;
  }

  private keyTarget(event: KeyboardEvent): number | undefined {
    const stops = this.sortedSnaps();
    const now = this.size();
    const [back, fwd] = this.arrowKeys();
    if (event.key === 'Enter') {
      return this.initial;
    }
    if (stops.length > 0) {
      return this.snapTarget(event.key, stops, now, back, fwd);
    }
    const step = event.shiftKey ? BIG_STEP : STEP;
    if (event.key === back) {
      return now - step;
    }
    if (event.key === fwd) {
      return now + step;
    }
    if (event.key === 'Home') {
      return 0;
    }
    if (event.key === 'End') {
      return 100;
    }
    return undefined;
  }

  /** Keeps both panes at least `min` pixels. */
  private clamp(pct: number): number {
    const handle = this.host.querySelector<HTMLElement>(
      ':scope > .ruby-split-bar > .ruby-split-handle',
    );
    const area = this.horizontal()
      ? this.host.clientWidth - (handle?.offsetWidth ?? 0)
      : this.host.clientHeight - (handle?.offsetHeight ?? 0);
    const floor = area > 0 ? Math.min(50, (this.min() / area) * 100) : 0;
    return Math.min(100 - floor, Math.max(floor, pct));
  }
}

const nearest = (stops: readonly number[], value: number) =>
  stops.reduce((best, s) => (Math.abs(s - value) < Math.abs(best - value) ? s : best), stops[0]);
