import { DestroyRef, Directive, ElementRef, afterNextRender, booleanAttribute, computed, inject, input, signal } from '@angular/core';

/** Longest edge fade, in px. Content within this distance of a faded edge is partly hidden. */
export const RU_SCROLL_FADE = 28;

/**
 * Fades the edges of a scroll container where more content hides. Each fade grows with the
 * distance left to scroll that way, up to `RU_SCROLL_FADE`, so it eases in instead of popping.
 * The host gets `--fade-start` / `--fade-end` and `data-fade-start` / `data-fade-end` while it can
 * scroll that way. The scroll area uses it on its viewport; bare scrollers use it directly.
 *
 *   <div class="scroller" ruScrollFade>…</div>        sideways
 *   <div class="scroller" ruScrollFade="y">…</div>    up and down
 *
 * On a text input it fades a long value at the edge where it is cut, instead of an ellipsis.
 * Values written from code fire no event: call `refresh()` after they change.
 */
@Directive({
  selector: '[ruScrollFade]',
  exportAs: 'ruScrollFade',
  host: { '[style.mask-image]': 'mask()' },
})
export class RuScrollFade {
  readonly axis = input<'x' | 'y', 'x' | 'y' | ''>('x', { alias: 'ruScrollFade', transform: (v) => v || 'x' });
  /** Off: measure only, no mask (a scroll area with `edge="none"`). */
  readonly masked = input(true, { alias: 'ruScrollFadeMask', transform: booleanAttribute });

  /** Current fade lengths in px, for overlays drawn outside the masked element. */
  readonly start = signal(0);
  readonly end = signal(0);

  protected readonly mask = computed(() =>
    this.masked()
      ? `linear-gradient(to ${this.axis() === 'x' ? 'right' : 'bottom'}, transparent, #000 var(--fade-start, 0px), #000 calc(100% - var(--fade-end, 0px)), transparent)`
      : null,
  );

  private update = () => {};

  /** Measures again, for changes no event reports (an input's value set from code). */
  refresh(): void {
    this.update();
  }

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    // Written straight to the element: a scroll must not run change detection.
    const update = (this.update = () => {
      const x = this.axis() === 'x';
      const pos = x ? el.scrollLeft : el.scrollTop;
      const max = Math.max(0, (x ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight));
      const start = Math.min(Math.max(0, pos), RU_SCROLL_FADE);
      const end = Math.min(Math.max(0, max - pos), RU_SCROLL_FADE);
      el.style.setProperty('--fade-start', `${start}px`);
      el.style.setProperty('--fade-end', `${end}px`);
      el.toggleAttribute('data-fade-start', start > 1);
      el.toggleAttribute('data-fade-end', end > 1);
      this.start.set(start);
      this.end.set(end);
    });
    // Typing and leaving a field scroll its text without a scroll event in every browser.
    const later = () => requestAnimationFrame(update);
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
      });
    });
  }
}
