import { isNonZero, nonZeroOr } from '../numeric';
import { withFallback } from '../with-fallback';
/*
 * Framework-free motion helpers shared by every component (docs/motion.md).
 * Durations passed in are already scaled by the global speed (RubyMotion.ms()); 0 means Instant.
 */

const SVG = 'http://www.w3.org/2000/svg';
const blurHosts = new WeakMap<Document, SVGSVGElement>();
let blurId = 0;

function blurDefs(doc: Document): SVGSVGElement {
  let defs = blurHosts.get(doc);
  if (defs?.isConnected !== true) {
    defs = doc.createElementNS(SVG, 'svg');
    defs.setAttribute('aria-hidden', 'true');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    doc.body.prepend(defs);
    blurHosts.set(doc, defs);
  }
  return defs;
}

/** Travel speed, in px per ms, at which a followed blur reaches its full amount. */
const FULL_BLUR_SPEED = 3;

/**
 * How strong the blur is (0 to 1) at progress `t` of the duration, at time `now`. The default
 * peaks mid-way, which suits moves that ease in and out.
 */
type BlurCurve = (t: number, now: number) => number;

const midway: BlurCurve = (t) => Math.sin(Math.PI * t);

/** A curve that follows how fast `el` actually travels along `axis`, read once a frame. */
function speedOf(el: HTMLElement, axis: 'x' | 'y'): BlurCurve {
  const at = () => {
    const rect = el.getBoundingClientRect();
    return axis === 'x' ? rect.left : rect.top;
  };
  let last = at();
  let lastTime = el.ownerDocument.defaultView?.performance.now() ?? 0;
  return (_t, now) => {
    const position = at();
    const speed = Math.abs(position - last) / Math.max(1, now - lastTime);
    last = position;
    lastTime = now;
    return Math.min(1, speed / FULL_BLUR_SPEED);
  };
}

/**
 * Motion rule 3: a directional blur along the axis of travel, peaking mid-way, for `duration` ms.
 * Keep `amount` a smear: about 1.2px on text and up to 1.8px on moving surfaces.
 *
 * Pass `follow` for an element that eases out (or in) on its own, such as a drawer on a CSS
 * transition: the blur then follows how fast the element really moves, so it is strongest while
 * the element is fastest and gone as it settles, instead of peaking while it is almost still.
 */
export function motionBlur(
  el: HTMLElement,
  duration: number,
  amount: number,
  axis: 'x' | 'y' = 'x',
  follow = false,
): void {
  const value = blurFilter(
    el.ownerDocument,
    duration,
    amount,
    axis,
    follow ? speedOf(el, axis) : midway,
    () => {
      // A newer blur may have replaced this one; only clear our own.
      if (el.style.filter.replaceAll('"', '') === value) {
        el.style.setProperty('filter', '');
      }
    },
  );
  if (value !== null && value !== '') {
    el.style.setProperty('filter', value);
  }
}

/**
 * The filter behind `motionBlur`, for places that cannot set `style.filter` on an element, such
 * as view transition pseudo-elements. Returns a CSS `url(#…)` that blurs for `duration` ms and
 * then removes itself (calling `done`), or null when there is nothing to blur.
 */
export function motionBlurFilter(
  doc: Document,
  duration: number,
  amount: number,
  axis: 'x' | 'y',
  done?: () => void,
): string | null {
  return blurFilter(doc, duration, amount, axis, midway, done);
}

function blurFilter(
  doc: Document,
  duration: number,
  amount: number,
  axis: 'x' | 'y',
  curve: BlurCurve,
  done?: () => void,
): string | null {
  const view = doc.defaultView;
  if (!isNonZero(duration) || amount < 0.3 || !view) {
    return null;
  }
  const id = `ruby-mb${++blurId}`;
  const filter = doc.createElementNS(SVG, 'filter');
  Object.entries({
    id,
    x: '-30%',
    y: '-30%',
    width: '160%',
    height: '160%',
    'color-interpolation-filters': 'sRGB',
  }).forEach(([k, v]) => filter.setAttribute(k, v));
  const blur = doc.createElementNS(SVG, 'feGaussianBlur');
  blur.setAttribute('stdDeviation', '0 0');
  filter.append(blur);
  blurDefs(doc).append(filter);
  const t0 = view.performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - t0) / duration);
    const v = (amount * curve(t, now)).toFixed(2);
    blur.setAttribute('stdDeviation', axis === 'x' ? `${v} 0` : `0 ${v}`);
    if (t < 1) {
      view.requestAnimationFrame(tick);
      return;
    }
    done?.();
    filter.remove();
  };
  view.requestAnimationFrame(tick);
  return `url(#${id})`;
}

/**
 * Motion rule 1: points a popup's transform-origin at the centre of the element that opened it,
 * so the popup grows from where the user acted. Call it after the popup is positioned.
 */
export function originFrom(trigger: Element, popup: HTMLElement): void {
  const t = trigger.getBoundingClientRect();
  const p = popup.getBoundingClientRect();
  const sx = nonZeroOr(p.width / popup.offsetWidth, 1);
  const sy = nonZeroOr(p.height / popup.offsetHeight, 1);
  popup.style.setProperty(
    'transform-origin',
    `${(t.left + t.width / 2 - p.left) / sx}px ${(t.top + t.height / 2 - p.top) / sy}px`,
  );
}

/**
 * Writes where a running animation has got to into the element's inline style, so a cut-short
 * animation can hand over without a jump. Skips animations that are not running, and elements that
 * are not rendered, where the browser would throw.
 */
export function commitRunning(animation: Animation): void {
  if (animation.playState !== 'running') {
    return;
  }
  withFallback(
    () => {
      animation.commitStyles();
    },
    () => {
      // Not rendered (display: none or detached): there is nothing on screen to hold.
    },
  );
}
