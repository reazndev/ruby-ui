/*
 * Framework-free motion helpers shared by every component (docs/motion.md).
 * Durations passed in are already scaled by the global speed (RuMotion.ms()); 0 means Instant.
 */

const SVG = 'http://www.w3.org/2000/svg';
const blurHosts = new WeakMap<Document, SVGSVGElement>();
let blurId = 0;

function blurDefs(doc: Document): SVGSVGElement {
  let defs = blurHosts.get(doc);
  if (!defs?.isConnected) {
    defs = doc.createElementNS(SVG, 'svg');
    defs.setAttribute('aria-hidden', 'true');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    doc.body.prepend(defs);
    blurHosts.set(doc, defs);
  }
  return defs;
}

/**
 * Motion rule 3: a directional blur along the axis of travel, peaking mid-way, for `duration` ms.
 * Keep `amount` a smear: about 1.2px on text and up to 1.8px on moving surfaces.
 */
export function motionBlur(el: HTMLElement, duration: number, amount: number, axis: 'x' | 'y' = 'x'): void {
  if (!duration || amount < 0.3) return;
  const doc = el.ownerDocument;
  const view = doc.defaultView;
  if (!view) return;
  const id = `ru-mb${++blurId}`;
  const filter = doc.createElementNS(SVG, 'filter');
  Object.entries({ id, x: '-30%', y: '-30%', width: '160%', height: '160%', 'color-interpolation-filters': 'sRGB' }).forEach(
    ([k, v]) => filter.setAttribute(k, v),
  );
  const blur = doc.createElementNS(SVG, 'feGaussianBlur');
  blur.setAttribute('stdDeviation', '0 0');
  filter.append(blur);
  blurDefs(doc).append(filter);
  const value = `url(#${id})`;
  el.style.filter = value;
  const t0 = view.performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - t0) / duration);
    const v = (amount * Math.sin(Math.PI * t)).toFixed(2);
    blur.setAttribute('stdDeviation', axis === 'x' ? `${v} 0` : `0 ${v}`);
    if (t < 1) {
      view.requestAnimationFrame(tick);
      return;
    }
    // A newer blur may have replaced this one; only clear our own.
    if (el.style.filter === value || el.style.filter === `url("#${id}")`) el.style.filter = '';
    filter.remove();
  };
  view.requestAnimationFrame(tick);
}

/**
 * Motion rule 1: points a popup's transform-origin at the centre of the element that opened it,
 * so the popup grows from where the user acted. Call it after the popup is positioned.
 */
export function originFrom(trigger: Element, popup: HTMLElement): void {
  const t = trigger.getBoundingClientRect();
  const p = popup.getBoundingClientRect();
  const sx = p.width / popup.offsetWidth || 1;
  const sy = p.height / popup.offsetHeight || 1;
  popup.style.transformOrigin = `${(t.left + t.width / 2 - p.left) / sx}px ${(t.top + t.height / 2 - p.top) / sy}px`;
}
