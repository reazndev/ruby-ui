import { DestroyRef, Directive, ElementRef, afterEveryRender, afterNextRender, booleanAttribute, computed, inject, input, signal } from '@angular/core';
import { rubySizes } from '../foundations/layout/sizes';

/** Longest edge fade, in px. Content within this distance of a faded edge is partly hidden. */
export const RUBY_SCROLL_FADE = 28;

/**
 * Fades the edges of a scroll container where more content hides. Each fade grows with the
 * distance left to scroll that way, up to `RUBY_SCROLL_FADE`, so it eases in instead of popping.
 * The host gets `--fade-start` / `--fade-end` and `data-fade-start` / `data-fade-end` while it can
 * scroll that way. The scroll area uses it on its viewport; bare scrollers use it directly.
 *
 *   <div class="scroller" rubyScrollFade>…</div>        sideways
 *   <div class="scroller" rubyScrollFade="y">…</div>    up and down
 *
 * On a text input it fades a long value at the edge where it is cut, instead of an ellipsis. It
 * measures again whenever the value or type changes, including values written from code.
 */
@Directive({
  selector: '[rubyScrollFade]',
  exportAs: 'rubyScrollFade',
  host: {
    '[style.mask-image]': 'mask()?.image',
    '[style.mask-size]': 'mask()?.size',
    '[style.mask-position]': 'mask()?.position',
    '[style.mask-repeat]': 'mask() ? "no-repeat" : null',
  },
})
export class RubyScrollFade {
  readonly axis = input<'x' | 'y', 'x' | 'y' | ''>('x', { alias: 'rubyScrollFade', transform: (v) => v || 'x' });
  /** Off: measure only, no mask (a scroll area with `edge="none"`). */
  readonly masked = input(true, { alias: 'rubyScrollFadeMask', transform: booleanAttribute });

  /** Current fade lengths in px, for overlays drawn outside the masked element. */
  readonly start = signal(0);
  readonly end = signal(0);

  /** A classic scrollbar sits on the left in a right-to-left vertical scroller. */
  private readonly gutterLeft = signal(false);

  /**
   * Two layers: the fade over the content, and a solid one over the scrollbar's gutter (written to
   * `--fade-gutter`) so the scrollbar never fades with the content. Overlay scrollbars take no room.
   */
  protected readonly mask = computed(() => {
    if (!this.masked()) return null;
    const x = this.axis() === 'x';
    const gutter = 'var(--fade-gutter, 0px)';
    const fade = `linear-gradient(to ${x ? 'right' : 'bottom'}, transparent, #000 var(--fade-start, 0px), #000 calc(100% - var(--fade-end, 0px)), transparent)`;
    if (x) return { image: `${fade}, linear-gradient(#000 0 0)`, size: `100% calc(100% - ${gutter}), 100% ${gutter}`, position: 'left top, left bottom' };
    const [content, bar] = this.gutterLeft() ? ['right', 'left'] : ['left', 'right'];
    return { image: `${fade}, linear-gradient(#000 0 0)`, size: `calc(100% - ${gutter}) 100%, ${gutter} 100%`, position: `${content} top, ${bar} top` };
  });

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    // Written straight to the element: a scroll must not run change detection.
    let last = '';
    /** Reads how far the host can scroll each way; the returned call writes the fades. */
    const readFades = () => {
      const x = this.axis() === 'x';
      const max = Math.max(0, x ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight);
      // Right to left, scrollLeft runs from 0 down to -max, with the start of the text on the right.
      const pos = x ? (el.matches(':dir(rtl)') ? max + el.scrollLeft : el.scrollLeft) : el.scrollTop;
      const start = Math.min(Math.max(0, pos), RUBY_SCROLL_FADE);
      const end = Math.min(Math.max(0, max - pos), RUBY_SCROLL_FADE);
      return () => {
        const key = `${start} ${end}`;
        if (key === last) return;
        last = key;
        el.style.setProperty('--fade-start', `${start}px`);
        el.style.setProperty('--fade-end', `${end}px`);
        el.toggleAttribute('data-fade-start', start > 1);
        el.toggleAttribute('data-fade-end', end > 1);
        this.start.set(start);
        this.end.set(end);
      };
    };
    const update = () => readFades()();
    // Typing and leaving a field scroll its text without a scroll event in every browser.
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    if (el instanceof HTMLInputElement) {
      // Values set by forms or bindings, and a revealed password's wider letters, move the cut edge
      // without a resize or scroll. Only a change is measured, so idle renders cost no layout, and
      // it is measured after the browser's own layout, so a page full of fields lays out once. The
      // first value needs nothing: the shared observer's first delivery measures it.
      let seen: string | null = null;
      afterEveryRender(() => {
        const value = `${el.type}\u0000${el.value}`;
        if (value === seen) return;
        if (seen !== null) rubySizes.afterLayout(readFades);
        seen = value;
      });
    }
    // Measured on resize only: reading styles on every scroll would cost a layout per frame.
    let gutterSeen = -1;
    /** Reads the host's scrollbar gutter and fades; the returned call writes them. */
    const measure = () => {
      const cs = getComputedStyle(el);
      const gutter = this.axis() === 'x'
        ? el.offsetHeight - el.clientHeight - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth)
        : el.offsetWidth - el.clientWidth - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
      const px = Math.max(0, Math.round(gutter));
      const rtl = cs.direction === 'rtl';
      const writeFades = readFades();
      return () => {
        if (px !== gutterSeen) {
          gutterSeen = px;
          el.style.setProperty('--fade-gutter', `${px}px`);
        }
        this.gutterLeft.set(rtl);
        writeFades();
      };
    };
    afterNextRender(() => {
      // The shared observer's first delivery measures the host before the first paint.
      const observed = new Set<Element>();
      const observe = () => {
        for (const target of [el, ...el.children]) {
          if (observed.has(target)) continue;
          observed.add(target);
          rubySizes.observe(target, measure);
        }
      };
      const forget = (target: Element) => {
        observed.delete(target);
        rubySizes.unobserve(target, measure);
      };
      observe();
      const mutations = new MutationObserver((records) => {
        records.forEach((r) => r.removedNodes.forEach((n) => n instanceof Element && forget(n)));
        observe();
      });
      mutations.observe(el, { childList: true });
      el.addEventListener('scroll', update, { passive: true });
      for (const type of ['input', 'focus', 'blur']) el.addEventListener(type, later);
      destroyRef.onDestroy(() => {
        observed.forEach(forget);
        mutations.disconnect();
        el.removeEventListener('scroll', update);
        for (const type of ['input', 'focus', 'blur']) el.removeEventListener(type, later);
        cancelAnimationFrame(frame);
        rubySizes.cancel(readFades);
      });
    });
  }
}
