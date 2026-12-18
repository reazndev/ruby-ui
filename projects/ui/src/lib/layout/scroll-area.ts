import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { RubyProgressiveBlur } from '../effects/progressive-blur';
import { RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { listen } from '../foundations/dom';
import { RubyScrollFade } from './scroll-fade';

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
  imports: [RubyProgressiveBlur, RubyScrollFade],
  template: `
    <div
      #viewport
      class="ruby-scroll-viewport"
      [rubyScrollFade]="vertical() ? 'y' : 'x'"
      [rubyScrollFadeMask]="edge() !== 'none'"
      [attr.tabindex]="focusable() ? 0 : -1"
      [attr.data-axis]="orientation()"
    >
      <ng-content />
    </div>
    @if (edge() === 'blur') {
      <ruby-progressive-blur [side]="vertical() ? 'top' : 'left'" [blur]="6" />
      <ruby-progressive-blur [side]="vertical() ? 'bottom' : 'right'" [blur]="6" />
    }
    <div #track class="ruby-scroll-track" aria-hidden="true"><span #thumb class="ruby-scroll-thumb"></span></div>
  `,
  host: {
    class: 'ruby-scroll-area',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-edge]': 'edge()',
    // Read only for the blur edge, so plain scrolling never runs change detection.
    '[style.--_fs]': "edge() === 'blur' ? fade()?.start() : null",
    '[style.--_fe]': "edge() === 'blur' ? fade()?.end() : null",
  },
  styleUrl: './scroll-area.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyScrollArea {
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly edge = input<RubyScrollEdge>('fade');
  /**
   * Off when something else owns the keyboard (a listbox moving its active option), so the
   * viewport is no tab stop. -1, not none: Chrome makes a scroller without focusable children a
   * tab stop of its own.
   */
  readonly focusable = input(true, { transform: booleanAttribute });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly fade = viewChild(RubyScrollFade);
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  private idle?: ReturnType<typeof setTimeout>;

  constructor() {
    const destroyRef = inject(DestroyRef);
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
          if (entries.some((entry) => entry.target === vp)) sync();
          schedule();
        });
        mutations.observe(vp, { childList: true, subtree: true });
        const thumb = this.thumb().nativeElement;
        listen<PointerEvent>(thumb, 'pointerdown', (e) => this.drag(e), { destroyRef });
        destroyRef.onDestroy(() => {
          observed.forEach((el) => rubySizes.unobserve(el, this.measure));
          mutations.disconnect();
          rubySizes.cancel(this.measure);
          clearTimeout(this.idle);
        });
      },
    });
  }

  protected readonly vertical = computed(() => this.orientation() === 'vertical');

  /** Reads the scroll position and sizes; the returned call places the thumb. */
  private readonly measure: RubyMeasure = () => {
    const vp = this.viewport().nativeElement;
    const size = this.vertical() ? vp.clientHeight : vp.clientWidth;
    const full = this.vertical() ? vp.scrollHeight : vp.scrollWidth;
    const pos = this.vertical() ? vp.scrollTop : vp.scrollLeft;
    const max = Math.max(0, full - size);
    const trackSize = this.vertical() ? this.track().nativeElement.clientHeight : this.track().nativeElement.clientWidth;
    const thumbSize = max ? Math.max(28, (size / full) * trackSize) : 0;
    const offset = max ? (pos / max) * (trackSize - thumbSize) : 0;
    return () => {
      const s = this.host.style;
      s.setProperty('--thumb-size', `${thumbSize}px`);
      s.setProperty('--thumb-pos', `${offset}px`);
      // The track shows only once the content overflows, so its length was read as zero.
      if (max > 0 && !this.host.hasAttribute('data-overflow')) rubySizes.schedule(this.measure);
      this.host.toggleAttribute('data-overflow', max > 0);
    };
  };

  /**
   * A mouse wheel only scrolls vertically, so a horizontal area turns it sideways while it can still
   * move that way; at either end the page scrolls on.
   */
  private wheel(e: WheelEvent): void {
    if (this.vertical() || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    const vp = this.viewport().nativeElement;
    const max = vp.scrollWidth - vp.clientWidth;
    if ((e.deltaY < 0 && vp.scrollLeft <= 0) || (e.deltaY > 0 && vp.scrollLeft >= max - 1)) return;
    e.preventDefault();
    vp.scrollLeft += e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 16 : e.deltaY;
  }

  private wake(): void {
    this.host.setAttribute('data-scrolling', '');
    clearTimeout(this.idle);
    this.idle = setTimeout(() => this.host.removeAttribute('data-scrolling'), IDLE);
  }

  private drag(e: PointerEvent): void {
    const vp = this.viewport().nativeElement;
    const thumb = e.currentTarget as HTMLElement;
    thumb.setPointerCapture(e.pointerId);
    e.preventDefault();
    const start = this.vertical() ? e.clientY : e.clientX;
    const from = this.vertical() ? vp.scrollTop : vp.scrollLeft;
    const size = this.vertical() ? vp.clientHeight : vp.clientWidth;
    const full = this.vertical() ? vp.scrollHeight : vp.scrollWidth;
    const trackSize = this.vertical() ? this.track().nativeElement.clientHeight : this.track().nativeElement.clientWidth;
    const ratio = (full - size) / Math.max(1, trackSize - thumb.getBoundingClientRect()[this.vertical() ? 'height' : 'width']);
    this.host.setAttribute('data-dragging', '');
    const move = (ev: PointerEvent) => {
      const delta = ((this.vertical() ? ev.clientY : ev.clientX) - start) * ratio;
      vp[this.vertical() ? 'scrollTop' : 'scrollLeft'] = from + delta;
    };
    const up = () => {
      thumb.removeEventListener('pointermove', move);
      thumb.removeEventListener('pointerup', up);
      thumb.removeEventListener('pointercancel', up);
      this.host.removeAttribute('data-dragging');
    };
    thumb.addEventListener('pointermove', move);
    thumb.addEventListener('pointerup', up);
    thumb.addEventListener('pointercancel', up);
  }
}
