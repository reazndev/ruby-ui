import { isNonZero, nonZeroOr } from '../numeric';

/**
 * An element's border box in layout px, unrounded and untransformed. `offsetWidth` rounds to whole
 * pixels, which drew surfaces up to half a pixel short or long of their box (a 32.3px pill came out
 * 32px tall), and `getBoundingClientRect()` includes transforms. Reads the used size from computed
 * style instead, falling back to the offset size where there is none (inline boxes). [0, 0] when
 * the element renders no box.
 */
export function layoutSize(
  el: HTMLElement,
  cs: CSSStyleDeclaration = getComputedStyle(el),
): [number, number] {
  if (!isNonZero(el.offsetWidth) && !isNonZero(el.offsetHeight)) {
    return [0, 0];
  }
  let w = parseFloat(cs.width);
  let h = parseFloat(cs.height);
  if (!(w >= 0 && h >= 0)) {
    return [el.offsetWidth, el.offsetHeight];
  }
  if (cs.boxSizing !== 'border-box') {
    const sum = (...props: string[]) =>
      props.reduce((s, p) => s + nonZeroOr(parseFloat(cs.getPropertyValue(p)), 0), 0);
    w += sum('padding-left', 'padding-right', 'border-left-width', 'border-right-width');
    h += sum('padding-top', 'padding-bottom', 'border-top-width', 'border-bottom-width');
  }
  return [w, h];
}

/** An element's own `scale` per axis: the push-in of motion rule 6, or 1 at rest. */
function ownScale(cs: CSSStyleDeclaration): [number, number] {
  if (cs.scale === '' || cs.scale === 'none') {
    return [1, 1];
  }
  const [sx, sy = sx] = cs.scale.split(' ').map((v) => nonZeroOr(parseFloat(v), 1));
  return [sx, sy];
}

/**
 * An element's viewport box without its own `scale`, around the same centre. A pushed control
 * (motion rule 6) measures as it is at rest, so a push never drags a surface drawn from it.
 */
export function restingRect(
  el: HTMLElement,
  cs: CSSStyleDeclaration = getComputedStyle(el),
): Pick<DOMRect, 'left' | 'top' | 'width' | 'height'> {
  const r = el.getBoundingClientRect();
  const [sx, sy] = ownScale(cs);
  const width = r.width / sx;
  const height = r.height / sy;
  return {
    left: r.left + (r.width - width) / 2,
    top: r.top + (r.height - height) / 2,
    width,
    height,
  };
}
