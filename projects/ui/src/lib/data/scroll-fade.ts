import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/**
 * Fades the edges of a scroll container where more content hides, and only while it can scroll
 * that way (`data-fade-start`, `data-fade-end`). `--fade` sets the fade length (24px).
 *
 *   <div class="scroller" ruScrollFade>…</div>        sideways
 *   <div class="scroller" ruScrollFade="y">…</div>    up and down
 */
@Directive({
  selector: '[ruScrollFade]',
  host: { class: 'ru-scroll-fade', '[attr.data-axis]': 'axis()' },
})
export class RuScrollFade {
  readonly axis = input<'x' | 'y', 'x' | 'y' | ''>('x', { alias: 'ruScrollFade', transform: (v) => v || 'x' });

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    const update = () => {
      const [pos, size, view] =
        this.axis() === 'x' ? [el.scrollLeft, el.scrollWidth, el.clientWidth] : [el.scrollTop, el.scrollHeight, el.clientHeight];
      el.toggleAttribute('data-fade-start', pos > 1);
      el.toggleAttribute('data-fade-end', pos + view < size - 1);
      el.style.setProperty('--fade-s', pos > 1 ? '1' : '0');
      el.style.setProperty('--fade-e', pos + view < size - 1 ? '1' : '0');
    };
    afterNextRender(() => {
      const dir = this.axis() === 'x' ? 'right' : 'bottom';
      const len = 'var(--fade, 24px)';
      el.style.maskImage = `linear-gradient(to ${dir}, transparent, #000 calc(var(--fade-s) * ${len}), #000 calc(100% - var(--fade-e) * ${len}), transparent)`;
      const ro = new ResizeObserver(update);
      ro.observe(el);
      if (el.firstElementChild) ro.observe(el.firstElementChild);
      el.addEventListener('scroll', update, { passive: true });
      update();
      destroyRef.onDestroy(() => {
        ro.disconnect();
        el.removeEventListener('scroll', update);
      });
    });
  }
}
