import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input, output } from '@angular/core';

export interface HoverZone {
  /** Marks an item as the hot one (or none), as if the pointer were nearest to it. */
  set(item: HTMLElement | null): void;
  destroy(): void;
}

const usable = (el: HTMLElement) =>
  el.getClientRects().length > 0 && !el.matches(':disabled, [data-disabled], [aria-disabled="true"]');

/**
 * Motion rule 5, no dead zones: inside a group, the item nearest the pointer is always the hot one
 * (`data-hot`), so moving across gaps never leaves nothing hovered. Gaps stay visible; only hit
 * detection changes. Framework-free.
 */
export function hoverZone(group: HTMLElement, itemSelector: string | (() => string), onHot?: (item: HTMLElement | null, prev: HTMLElement | null) => void): HoverZone {
  let hot: HTMLElement | null = null;
  const set = (el: HTMLElement | null) => {
    if (el === hot) return;
    const prev = hot;
    prev?.removeAttribute('data-hot');
    hot = el;
    el?.setAttribute('data-hot', '');
    onHot?.(el, prev);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const selector = typeof itemSelector === 'string' ? itemSelector : itemSelector();
    const items = [...group.querySelectorAll<HTMLElement>(selector)].filter(usable);
    const nearest = items
      .map((item) => {
        const r = item.getBoundingClientRect();
        const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
        const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
        return { item, d: dx * dx + dy * dy };
      })
      .reduce<{ item: HTMLElement | null; d: number }>((best, c) => (c.d < best.d ? c : best), { item: null, d: Infinity });
    set(nearest.item);
  };
  const leave = () => set(null);
  group.addEventListener('pointermove', move);
  group.addEventListener('pointerleave', leave);
  return {
    set,
    destroy: () => {
      group.removeEventListener('pointermove', move);
      group.removeEventListener('pointerleave', leave);
      set(null);
    },
  };
}

/**
 * Nearest-item hover for a toolbar, menu or tab bar:
 *
 *   <div rubyHoverZone="button" (rubyHoverZoneChange)="tip($event)">…</div>
 *
 * Items matching the selector get `data-hot`; the shared interaction styles treat it like hover.
 */
@Directive({ selector: '[rubyHoverZone]', exportAs: 'rubyHoverZone' })
export class RubyHoverZone {
  /** CSS selector for the items inside the group. */
  readonly items = input.required<string>({ alias: 'rubyHoverZone' });
  /** The hot item, or null when the pointer leaves the group. */
  readonly hotChange = output<HTMLElement | null>({ alias: 'rubyHoverZoneChange' });

  private zone: HoverZone | null = null;

  constructor() {
    const host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // The selector is read at event time, so a changed input applies without rebinding.
      this.zone = hoverZone(host, () => this.items(), (item) => {
        // Destroying a hovered zone clears the marker after Angular closes its outputs.
        if (!destroyRef.destroyed) this.hotChange.emit(item);
      });
    });
    destroyRef.onDestroy(() => this.zone?.destroy());
  }

  /** Sets the hot item by hand, e.g. to follow keyboard focus. */
  set(item: HTMLElement | null): void {
    this.zone?.set(item);
  }
}
