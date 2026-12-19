import { nonEmpty } from '../text';
/**
 * Explicit canvas font string built from longhands. `getComputedStyle(el).font` returns `""` in
 * Chromium whenever `font-variant-numeric` or a non-keyword weight is set, which silently fell
 * back to `10px sans-serif`.
 */
export function fontSpec(cs: CSSStyleDeclaration): string {
  const style = Boolean(cs.fontStyle) && cs.fontStyle !== 'normal' ? `${cs.fontStyle} ` : '';
  const weight = nonEmpty(cs.fontWeight) ?? '400';
  const size = nonEmpty(cs.fontSize) ?? '16px';
  const family = nonEmpty(cs.fontFamily) ?? 'sans-serif';
  return `${style}${weight} ${size} ${family}`;
}
