/**
 * Stand-ins for the user inside an inert preview card. The card never takes the real pointer or
 * focus, so previews show hover and press through the same attributes the hover zones and
 * `ruInteractive` set (`data-hot`, `data-press`), and drive components that listen for pointer or
 * input events with synthetic events on the element itself. Nothing here touches the document,
 * the clipboard or the real pointer.
 */

type Target = Element | null | undefined;

/** Shows `el` hovered, as the nearest item of a hover zone. */
export function hot(el: Target, on = true): void {
  el?.toggleAttribute('data-hot', on);
}

/** Shows `el` pressed. */
export function press(el: Target, on = true): void {
  el?.toggleAttribute('data-press', on);
}

/** Moves a synthetic mouse pointer over the centre of `item` inside `zone`; null leaves the zone. */
export function pointAt(zone: HTMLElement, item: Element | null): void {
  if (!item) {
    zone.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    return;
  }
  const r = item.getBoundingClientRect();
  zone.dispatchEvent(
    new PointerEvent('pointermove', { pointerType: 'mouse', bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }),
  );
}

/** Sends a synthetic pointer event of `type` (pointerdown, pointerup) to `el`. */
export function pointer(el: Target, type: string): void {
  el?.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse', bubbles: true, button: 0 }));
}

/** Writes `value` into a native field and fires `input`, as typing does. */
export function typeInto(el: HTMLInputElement | HTMLTextAreaElement | null | undefined, value: string): void {
  if (!el) return;
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
