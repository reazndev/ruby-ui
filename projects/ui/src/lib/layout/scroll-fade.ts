import { DestroyRef, Directive, ElementRef, afterEveryRender, afterNextRender, booleanAttribute, computed, inject, input, signal } from '@angular/core';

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
  host: { '[style.mask-image]': 'mask()' },
})
export class RubyScrollFade {
  readonly axis = input<'x' | 'y', 'x' | 'y' | ''>('x', { alias: 'rubyScrollFade', transform: (v) => v || 'x' });
  /** Off: measure only, no mask (a scroll area with `edge="none"`). */
  readonly masked = input(true, { alias: 'rubyScrollFadeMask', transform: booleanAttribute });

  /** Current fade lengths in px, for overlays drawn outside the masked element. */
  readonly start = signal(0);
  readonly end = signal(0);

  protected readonly mask = computed(() =>
    this.masked()
      ? `linear-gradient(to ${this.axis() === 'x' ? 'right' : 'bottom'}, transparent, #000 var(--fade-start, 0px), #000 calc(100% - var(--fade-end, 0px)), transparent)`
      : null,
  );

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    // Written straight to the element: a scroll must not run change detection.
    let last = '';
    const update = () => {
      const x = this.axis() === 'x';
      const max = Math.max(0, x ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight);
      // Right to left, scrollLeft runs from 0 down to -max, with the start of the text on the right.
      const pos = x ? (el.matches(':dir(rtl)') ? max + el.scrollLeft : el.scrollLeft) : el.scrollTop;
      const start = Math.min(Math.max(0, pos), RUBY_SCROLL_FADE);
      const end = Math.min(Math.max(0, max - pos), RUBY_SCROLL_FADE);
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
    // Typing and leaving a field scroll its text without a scroll event in every browser.
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    if (el instanceof HTMLInputElement) {
      // Values set by forms or bindings, and a revealed password's wider letters, move the cut edge
      // without a resize or scroll. Only a change is measured, so idle renders cost no layout.
      let seen = '';
      afterEveryRender(() => {
        const value = `${el.type}\u0000${el.value}`;
        if (value === seen) return;
        seen = value;
        update();
      });
    }
    afterNextRender(() => {
      const resize = new ResizeObserver(update);
      const observe = () => [el, ...el.children].forEach((c) => resize.observe(c));
      observe();
      const mutations = new MutationObserver(() => {
        observe();
        update();
      });
      mutations.observe(el, { childList: true });
      el.addEventListener('scroll', update, { passive: true });
      for (const type of ['input', 'focus', 'blur']) el.addEventListener(type, later);
      update();
      destroyRef.onDestroy(() => {
        resize.disconnect();
        mutations.disconnect();
        el.removeEventListener('scroll', update);
        for (const type of ['input', 'focus', 'blur']) el.removeEventListener(type, later);
        cancelAnimationFrame(frame);
      });
    });
  }
}
