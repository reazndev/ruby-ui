import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';

export interface HoverZone {
  /** Marks an item as the hot one (or none), as if the pointer were nearest to it. */
  set(item: HTMLElement | null): void;
  destroy(): void;
}

const usable = (el: HTMLElement) =>
  el.getClientRects().length > 0 &&
  !el.matches(':disabled, [data-disabled], [aria-disabled="true"]');

/** Items that do something when clicked, so a click in the gap beside them can stand in. */
const ACTIONABLE =
  'a[href], button, summary, [role="option"], [role^="menuitem"], [role="tab"], [role="treeitem"]';
/** Parts of a group that are not content: separators and decorative layers count as gap. */
const NOT_CONTENT = 'hr, [role="separator"], [aria-hidden="true"], svg';

/**
 * Motion rule 5, no dead zones: inside a group, the item nearest the pointer is always the hot one
 * (`data-hot`), so moving across gaps never leaves nothing hovered. Gaps stay visible; only hit
 * detection changes. A lit item must also be the one that reacts, so while the pointer is in a gap
 * beside an item that acts, the group shows the pointer cursor and a click there clicks the item.
 * Content inside the group that is not an item (an open accordion panel, a menu label, the current
 * breadcrumb) is not a gap: nothing is hot over it. Framework-free.
 */
export function hoverZone(
  group: HTMLElement,
  itemSelector: string | (() => string),
  onHot?: (item: HTMLElement | null, prev: HTMLElement | null) => void,
): HoverZone {
  let hot: HTMLElement | null = null;
  const set = (el: HTMLElement | null) => {
    if (el === hot) {
      return;
    }
    const prev = hot;
    prev?.removeAttribute('data-hot');
    hot = el;
    el?.setAttribute('data-hot', '');
    onHot?.(el, prev);
  };
  const items = () =>
    [
      ...group.querySelectorAll<HTMLElement>(
        typeof itemSelector === 'string' ? itemSelector : itemSelector(),
      ),
    ].filter(usable);
  const inGap = (on: boolean) => {
    group.style.setProperty('cursor', on && hot?.matches(ACTIONABLE) === true ? 'pointer' : '');
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'touch') {
      return;
    }
    const all = items();
    const spot = under(group, e.target, all);
    if (spot !== 'gap') {
      set(spot);
      inGap(false);
      return;
    }
    const nearest = all
      .map((item) => {
        const r = item.getBoundingClientRect();
        const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
        const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
        return { item, d: dx * dx + dy * dy };
      })
      .reduce<{ item: HTMLElement | null; d: number }>((best, c) => (c.d < best.d ? c : best), {
        item: null,
        d: Infinity,
      });
    set(nearest.item);
    inGap(true);
  };
  // Only a press that starts and ends in a gap stands in for the item: a text selection dragged
  // out of a row also ends with a click on the group.
  let pressedInGap = false;
  const down = (e: PointerEvent) => (pressedInGap = under(group, e.target, items()) === 'gap');
  const click = (e: MouseEvent) => {
    if (
      e.defaultPrevented ||
      !pressedInGap ||
      hot?.matches(ACTIONABLE) !== true ||
      under(group, e.target, items()) !== 'gap'
    ) {
      return;
    }
    // A control of its own in the gap, such as a sidebar group's fold chevron, already acted.
    const control = e.target instanceof Element ? e.target.closest(ACTIONABLE) : null;
    if (control !== null && group.contains(control)) {
      return;
    }
    hot.click();
  };
  const leave = () => {
    set(null);
    inGap(false);
  };
  group.addEventListener('pointermove', move);
  group.addEventListener('pointerleave', leave);
  group.addEventListener('pointerdown', down);
  group.addEventListener('click', click);
  return {
    set,
    destroy: () => {
      group.removeEventListener('pointermove', move);
      group.removeEventListener('pointerleave', leave);
      group.removeEventListener('pointerdown', down);
      group.removeEventListener('click', click);
      leave();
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
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // The selector is read at event time, so a changed input applies without rebinding.
      this.zone = hoverZone(
        host,
        () => this.items(),
        (item) => {
          // Destroying a hovered zone clears the marker after Angular closes its outputs.
          if (!destroyRef.destroyed) {
            this.hotChange.emit(item);
          }
        },
      );
    });
    destroyRef.onDestroy(() => this.zone?.destroy());
  }

  /** Sets the hot item by hand, e.g. to follow keyboard focus. */
  set(item: HTMLElement | null): void {
    this.zone?.set(item);
  }
}

/** The item under the pointer, 'gap' when it is between items, or null over other content. */
function under(
  group: HTMLElement,
  target: EventTarget | null,
  all: HTMLElement[],
): HTMLElement | 'gap' | null {
  if (!(target instanceof Element) || !group.contains(target)) {
    return null;
  }
  const item = all.find((i) => i.contains(target));
  if (item) {
    return item;
  }
  const gap =
    target === group || target.closest(NOT_CONTENT) !== null || all.some((i) => target.contains(i));
  return gap ? 'gap' : null;
}
