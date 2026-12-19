import { afterNextRender, DestroyRef, ElementRef, inject } from '@angular/core';

import { hoverZone } from '../foundations/interactions/hover-zone';

/**
 * Motion rule 5 for the host of a group: the item nearest the pointer is always hot (`data-hot`).
 * Call from the group component's constructor.
 */
export function nearestHover(itemSelector: string): void {
  const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  let destroy: (() => void) | undefined;
  afterNextRender(() => (destroy = hoverZone(host, itemSelector).destroy));
  inject(DestroyRef).onDestroy(() => destroy?.());
}
