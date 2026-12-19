import { afterNextRender, DestroyRef, ElementRef, inject } from '@angular/core';

/**
 * Lays the preview out at `width` px, as on a desktop page, and zooms it down to the width of
 * the card it sits in, following the card as it resizes. For miniatures of page-sized parts
 * (blocks, app screens). `max` caps the zoom where a wider card would make it too tall. Call
 * from a preview's constructor.
 */
export function fitWidth(width: number, max = 1): void {
  const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const destroyRef = inject(DestroyRef);
  host.style.width = `${width}px`;
  host.style.flex = 'none';
  afterNextRender(() => {
    const box = host.parentElement;
    if (!box) {
      return;
    }
    const observer = new ResizeObserver(() => {
      const cs = getComputedStyle(box);
      const room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      host.style.zoom = String(Math.min(max, room / width));
    });
    observer.observe(box);
    destroyRef.onDestroy(() => observer.disconnect());
  });
}

/** CSS zoom keeps shapes crisp in the shorter rows at the top of the gallery. */
export const FIT = `
  :host { position: absolute; inset: 0; container-type: size; display: grid; place-items: center; }
  @container (max-height: 190px) { .fit { zoom: 0.74; } }
`;
