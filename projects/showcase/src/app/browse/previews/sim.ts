/** Synthetic events for idle previews. Real input takes over the preview loop. */
type Target = Element | null | undefined;

/** Shows `el` hovered, as the nearest item of a hover zone. */
export function hot(el: Target, on = true): void {
  el?.toggleAttribute('data-hot', on);
}

/** Shows `el` pressed. */
export function press(el: Target, on = true): void {
  el?.toggleAttribute('data-press', on);
}

/** Writes `value` into a native field and fires `input`, as typing does. */
export function typeInto(
  el: HTMLInputElement | HTMLTextAreaElement | null | undefined,
  value: string,
): void {
  if (!el) {
    return;
  }
  Object.assign(el, { value });
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
