/*
 * A motion blur that follows a speed instead of a timer: scrolled and dragged content blurs along
 * its axis while it travels fast and clears when it slows (motion rule 3). Framework-free.
 */

const SVG = 'http://www.w3.org/2000/svg';
let uid = 0;

export interface LiveBlur {
  /** Sets the blur in px (capped at 1.8, the surface limit); below 0.3 the filter is removed. */
  set(amount: number): void;
  destroy(): void;
}

export function liveBlur(el: HTMLElement, axis: 'x' | 'y' = 'x'): LiveBlur {
  const doc = el.ownerDocument;
  const id = `ruby-lb${++uid}`;
  const host = doc.createElementNS(SVG, 'svg');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  const filter = doc.createElementNS(SVG, 'filter');
  Object.entries({
    id,
    x: '-10%',
    y: '-10%',
    width: '120%',
    height: '120%',
    'color-interpolation-filters': 'sRGB',
  }).forEach(([k, v]) => filter.setAttribute(k, v));
  const blur = doc.createElementNS(SVG, 'feGaussianBlur');
  filter.append(blur);
  host.append(filter);
  doc.body.append(host);
  let on = false;
  return {
    set(amount) {
      const v = doc.documentElement.hasAttribute('data-ruby-reduce-transparency')
        ? 0
        : Math.min(1.8, amount);
      if (v < 0.3) {
        if (on) {
          el.style.setProperty('filter', '');
        }
        on = false;
        return;
      }
      blur.setAttribute('stdDeviation', axis === 'x' ? `${v.toFixed(2)} 0` : `0 ${v.toFixed(2)}`);
      if (!on) {
        el.style.setProperty('filter', `url(#${id})`);
      }
      on = true;
    },
    destroy() {
      if (on) {
        el.style.setProperty('filter', '');
      }
      host.remove();
    },
  };
}
