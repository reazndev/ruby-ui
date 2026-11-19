import { DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { hoverZone } from '../foundations/interactions/hover-zone';

/**
 * Motion rule 5 for the host of a group: the item nearest the pointer is always hot (`data-hot`).
 * Call from the group component's constructor.
 */
export function nearestHover(itemSelector: string): void {
  const host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  let destroy: (() => void) | undefined;
  afterNextRender(() => (destroy = hoverZone(host, itemSelector).destroy));
  inject(DestroyRef).onDestroy(() => destroy?.());
}

/** −1 when `b` sits left of `a`, else 1: the direction of travel from a to b. */
export function travel(a: HTMLElement, b: HTMLElement): 1 | -1 {
  return b.getBoundingClientRect().left < a.getBoundingClientRect().left ? -1 : 1;
}
