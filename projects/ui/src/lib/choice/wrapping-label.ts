import { afterNextRender, DestroyRef, ElementRef, inject } from '@angular/core';

/**
 * Lets a choice control sit inside a `<label>` the way a native input does. Custom elements are not
 * labelable, so `<label>Wi-Fi <ruby-switch /></label>` would leave the switch unnamed and a click on
 * the text would do nothing. When the host has no name of its own (projected text, `aria-label` or
 * `aria-labelledby`), it takes the label's text as its `aria-label` and follows later changes, and
 * a click on the label's text clicks the control. Since the text takes the click, it also shows
 * the control's hover and the pointer cursor. Call from the control's constructor.
 *
 * `aria-labelledby` would be the natural link, but ng-primitives' form control owns that attribute
 * (for `ngpFormField` labels) and clears it.
 */
export function nameFromWrappingLabel(): void {
  const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    const label = host.closest('label');
    const named =
      host.hasAttribute('aria-label') ||
      host.hasAttribute('aria-labelledby') ||
      Boolean(host.textContent.trim());
    if (!label || named) {
      return;
    }
    const name = () => {
      const text = [...label.childNodes]
        .filter((node) => !node.contains(host))
        .map((node) => node.textContent ?? '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (text !== '') {
        host.setAttribute('aria-label', text);
      } else {
        host.removeAttribute('aria-label');
      }
    };
    name();
    const watch = new MutationObserver(name);
    watch.observe(label, { childList: true, characterData: true, subtree: true });
    const click = (event: MouseEvent) => {
      const target = event.target;
      if (event.defaultPrevented || !(target instanceof Element) || host.contains(target)) {
        return;
      }
      if (
        !target.closest(
          'a[href], button, input, select, textarea, [role="button"], [role="link"], [contenteditable]',
        )
      ) {
        host.click();
      }
    };
    // ng-primitives clears data-hover when the pointer leaves the host for the text, so the next
    // move over the label puts it back.
    const hover = (event: PointerEvent) => {
      const off =
        event.type === 'pointerleave' ||
        event.pointerType === 'touch' ||
        host.hasAttribute('data-disabled');
      host.toggleAttribute('data-hover', !off);
      label.style.cursor = host.hasAttribute('data-disabled') ? 'not-allowed' : 'pointer';
    };
    label.addEventListener('click', click);
    label.addEventListener('pointermove', hover);
    label.addEventListener('pointerleave', hover);
    destroyRef.onDestroy(() => {
      watch.disconnect();
      label.removeEventListener('click', click);
      label.removeEventListener('pointermove', hover);
      label.removeEventListener('pointerleave', hover);
    });
  });
}
