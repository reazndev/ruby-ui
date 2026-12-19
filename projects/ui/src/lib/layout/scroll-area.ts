import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';

import { fadeGradient, RUBY_SCROLL_FADE, scrollMetrics } from './scroll-metrics';
import { RubyProgressiveBlur } from '../effects/progressive-blur';
import { listen } from '../foundations/dom';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { isNonZero } from '../foundations/numeric';
import { requireElement } from '../foundations/targets';

/**
 * - `none`: content runs to the edge.
 * - `fade` (default): content fades out toward an edge that has more to scroll.
 * - `blur`: the fade plus a progressive blur over that edge.
 */
export type RubyScrollEdge = 'none' | 'fade' | 'blur';

/** How long the thumb stays after the last scroll, in ms. Not motion, so it ignores the speed. */
const IDLE = 900;

/**
 * A scroll container with a thin overlay thumb that shows while scrolling or when the pointer is
 * over the track, and fades away when idle. The thumb can be dragged. Native scrolling, so wheel,
 * touch and keyboard (the viewport is focusable) all work.
 *
 *   <ruby-scroll-area style="height: 240px">…long content…</ruby-scroll-area>
 *   <ruby-scroll-area edge="blur">…</ruby-scroll-area>   fade plus a progressive blur; `none` for no fade
 */
@Component({
  selector: 'ruby-scroll-area',
  imports: [RubyProgressiveBlur],
  template: `
    <div
      #viewport
      class="ruby-scroll-viewport"
      [style.mask-image]="mask()"
      [attr.tabindex]="focusable() ? 0 : -1"
      [attr.data-axis]="orientation()"
    >
      <ng-content />
    </div>
    @for (axis of axes(); track axis) {
      @if (edge() === 'blur') {
        <ruby-progressive-blur
          [side]="axis === 'y' ? 'top' : 'left'"
          [blur]="6"
        />
        <ruby-progressive-blur
          [side]="axis === 'y' ? 'bottom' : 'right'"
          [blur]="6"
        />
      }
      <div
        #track
        class="ruby-scroll-track"
        [attr.data-axis]="axis"
        aria-hidden="true"
      >
        <span
          class="ruby-scroll-thumb"
          (pointerdown)="drag($event, axis === 'x')"
        ></span>
      </div>
    }
  `,
  host: {
    class: 'ruby-scroll-area',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-edge]': 'edge()',
    '[style.--scroll-fade-size]': 'fadeLength',
  },
  styleUrl: './scroll-area.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyScrollArea {
  readonly orientation = input<'vertical' | 'horizontal' | 'both'>('vertical');
  readonly edge = input<RubyScrollEdge>('fade');
  /**
   * Off when something else owns the keyboard (a listbox moving its active option), so the
   * viewport is no tab stop. -1, not none: Chrome makes a scroller without focusable children a
   * tab stop of its own.
   */
  readonly focusable = input(true, { transform: booleanAttribute });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly fadeLength = `${RUBY_SCROLL_FADE}px`;
  protected readonly axes = computed(() => {
    const orientation = this.orientation();
    return orientation === 'both' ? ['x', 'y'] : [orientation === 'horizontal' ? 'x' : 'y'];
  });
  protected readonly mask = computed(() =>
    this.edge() === 'none'
      ? null
      : this.axes()
          .map((axis) => fadeGradient(axis === 'x', `--fade-${axis}`))
          .join(', '),
  );
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly tracks = viewChildren<ElementRef<HTMLElement>>('track');
  private idle?: ReturnType<typeof setTimeout>;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterRenderEffect(() => {
      // Switching orientation can change a track without resizing the viewport.
      this.tracks();
      this.edge();
      rubySizes.afterLayout(this.measure);
    });
    afterNextRender({
      write: () => {
        const vp = this.viewport().nativeElement;
        const schedule = () => rubySizes.schedule(this.measure);
        const onScroll = () => {
          schedule();
          this.wake();
        };
        listen(vp, 'scroll', onScroll, { passive: true, destroyRef });
        listen<WheelEvent>(vp, 'wheel', (e) => this.wheel(e), { passive: false, destroyRef });
        // The first delivery measures before the first paint, after the browser's own layout.
        let observed = new Set<Element>();
        const sync = () => {
          const next = new Set([vp, ...vp.children]);
          observed.forEach((el) => next.has(el) || rubySizes.unobserve(el, this.measure));
          next.forEach((el) => observed.has(el) || rubySizes.observe(el, this.measure));
          observed = next;
        };
        sync();
        const mutations = new MutationObserver((entries) => {
          if (entries.some((entry) => entry.target === vp)) {
            sync();
          }
          schedule();
        });
        mutations.observe(vp, { childList: true, subtree: true });
        destroyRef.onDestroy(() => {
          observed.forEach((el) => rubySizes.unobserve(el, this.measure));
          mutations.disconnect();
          rubySizes.cancel(this.measure);
          clearTimeout(this.idle);
        });
      },
    });
  }

  private readonly measure: RubyMeasure = () => {
    const vp = this.viewport().nativeElement;
    const tracks = this.tracks().map(({ nativeElement: track }) => {
      const axis = String(track.dataset['axis']);
      const x = axis === 'x';
      const { max, size, full, pos, start, end } = scrollMetrics(vp, x);
      const span = x ? track.clientWidth : track.clientHeight;
      const length = isNonZero(max) ? Math.min(span, Math.max(28, (size / full) * span)) : 0;
      const offset = isNonZero(max) ? (pos / max) * (span - length) : 0;
      return () => {
        track.toggleAttribute('data-overflow', max > 0);
        track.style.setProperty('--thumb-size', `${length}px`);
        track.style.setProperty('--thumb-pos', `${offset}px`);
        this.host.style.setProperty(`--fade-${axis}-start`, `${start}px`);
        this.host.style.setProperty(`--fade-${axis}-end`, `${end}px`);
        if (this.edge() === 'blur') {
          this.host.style.setProperty(`--blur-${axis}-start`, String(start / RUBY_SCROLL_FADE));
          this.host.style.setProperty(`--blur-${axis}-end`, String(end / RUBY_SCROLL_FADE));
        }
      };
    });
    return () => tracks.forEach((write) => write());
  };

  /**
   * A mouse wheel only scrolls vertically, so a horizontal area turns it sideways while it can still
   * move that way; at either end the page scrolls on.
   */
  private wheel(e: WheelEvent): void {
    if (
      this.orientation() !== 'horizontal' ||
      e.shiftKey ||
      Math.abs(e.deltaX) >= Math.abs(e.deltaY)
    ) {
      return;
    }
    const vp = this.viewport().nativeElement;
    const { max, pos } = scrollMetrics(vp, true);
    const delta = vp.matches(':dir(rtl)') ? -e.deltaY : e.deltaY;
    if ((delta < 0 && pos <= 0) || (delta > 0 && pos >= max - 1)) {
      return;
    }
    e.preventDefault();
    vp.scrollLeft += e.deltaMode === WheelEvent.DOM_DELTA_LINE ? delta * 16 : delta;
  }

  private wake(): void {
    this.host.setAttribute('data-scrolling', '');
    clearTimeout(this.idle);
    this.idle = setTimeout(() => this.host.removeAttribute('data-scrolling'), IDLE);
  }

  protected drag(e: PointerEvent, x: boolean): void {
    if (e.button !== 0) {
      return;
    }
    const vp = this.viewport().nativeElement;
    const thumb = requireElement(e.currentTarget, HTMLElement);
    thumb.setPointerCapture(e.pointerId);
    e.preventDefault();
    const start = x ? e.clientX : e.clientY;
    const from = x ? vp.scrollLeft : vp.scrollTop;
    const { max } = scrollMetrics(vp, x);
    const track = thumb.parentElement!;
    const span = x ? track.clientWidth : track.clientHeight;
    const ratio = max / Math.max(1, span - thumb.getBoundingClientRect()[x ? 'width' : 'height']);
    this.host.setAttribute('data-dragging', '');
    const move = (ev: PointerEvent) => {
      const delta = ((x ? ev.clientX : ev.clientY) - start) * ratio;
      vp[x ? 'scrollLeft' : 'scrollTop'] = from + delta;
    };
    const up = () => {
      thumb.removeEventListener('pointermove', move);
      thumb.removeEventListener('pointerup', up);
      thumb.removeEventListener('lostpointercapture', up);
      this.host.removeAttribute('data-dragging');
    };
    thumb.addEventListener('pointermove', move);
    thumb.addEventListener('pointerup', up);
    thumb.addEventListener('lostpointercapture', up);
  }
}
