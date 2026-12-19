import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/**
 * Clips media to the outline of the nearest `[rubyShape]` around it, so photos get the same G2
 * corners and notches as the surface (every outline of a multi-outline kind). The clip follows
 * every redraw of the shape (resize, a moving target), in the same frame.
 *
 *   <figure rubyShape rubyLayer="1">
 *     <img rubyShapeClip src="…" />          covers the figure: position absolute, inset 0
 *   </figure>
 *
 * The media must sit at the shaped element's top-left at its full size, so their coordinates match.
 */
@Directive({ selector: '[rubyShapeClip]' })
export class RubyShapeClip {
  constructor() {
    const media: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let observer: MutationObserver | null = null;
    afterNextRender(() => {
      const host = media.parentElement?.closest<HTMLElement>('[data-shape]');
      if (!host) {
        return;
      }
      // Watch the host for the engine's SVG (it draws after first render), then only that SVG's
      // fill paths: icons inside the host redraw their own paths every frame of a morph. A kind
      // with several outlines has one fill per outline, added and removed as the count changes.
      let watched: Element | null = null;
      const sync = () => {
        const surface = host.querySelector(':scope > .ruby-shape');
        const d = [...(surface?.querySelectorAll('.s-fill') ?? [])]
          .map((fill) => fill.getAttribute('d') ?? '')
          .join('');
        media.style.clipPath = d !== '' ? `path('${d}')` : '';
        if (surface && surface !== watched) {
          watched = surface;
          observer!.observe(surface, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['d'],
          });
        }
      };
      observer = new MutationObserver(sync);
      observer.observe(host, { childList: true });
      sync();
    });
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }
}
