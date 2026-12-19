import { cancelAnimations } from '../foundations/dom';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlur } from '../foundations/motion/effects';
import { layoutSize } from '../foundations/shape/box';
import { requireElement } from '../foundations/targets';

/** The old content of a slot, cloned and measured right before the slot changes. */
export interface SwapSnapshot {
  ghost: HTMLElement;
  left: number;
  top: number;
  width: number;
  hostWidth: number;
  /** Where the old content was in its own entrance, when a swap interrupts it. */
  opacity: number;
  transform: string;
}

export interface SwapMotion {
  /** 1 = forward (new content arrives from the right or below), -1 = back, 0 = cross-fade. */
  dir: number;
  axis: 'x' | 'y';
  /** How far content travels, as a CSS length (`12px`, `60%`). */
  distance: string;
  duration: number;
  easing: string;
}

let nextSnapshot = 0;

// A paint server must outlive the original panel, and its ID must be unique during the swap.
function isolatePaint(ghost: HTMLElement): void {
  const suffix = `-swap-${++nextSnapshot}`;
  const paint = new Map<string, string>();
  ghost.removeAttribute('id');
  for (const el of ghost.querySelectorAll('[id]')) {
    if (el instanceof SVGElement) {
      paint.set(el.id, el.id + suffix);
      el.id += suffix;
    } else {
      el.removeAttribute('id');
    }
  }
  if (paint.size === 0) {
    return;
  }
  for (const el of ghost.querySelectorAll('svg, svg *, [style*="url("]')) {
    for (const attr of el.attributes) {
      const value = attr.value;
      if (!value.includes('#')) {
        continue;
      }
      if (attr.localName === 'href' && value.startsWith('#') && paint.has(value.slice(1))) {
        attr.value = '#' + paint.get(value.slice(1))!;
      } else if (value.includes('url(')) {
        attr.value = value.replace(
          /url\((['"]?)#([^)'"]+)\1\)/g,
          (url: string, _: string, id: string) => {
            const replacement = paint.get(id);
            return replacement === undefined ? url : `url(#${replacement})`;
          },
        );
      }
    }
  }
}

/** Clones `body` (the element that holds the slot's content) before its content changes. */
export function snapshotSwap(host: HTMLElement, body: HTMLElement): SwapSnapshot {
  const ghost = requireElement(body.cloneNode(true), HTMLElement);
  const style = getComputedStyle(body);
  ghost.classList.add('ruby-swap-ghost');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  // Inert copies still join radio groups and load embedded media when attached.
  isolatePaint(ghost);
  ghost.querySelectorAll('[name]').forEach((el) => el.removeAttribute('name'));
  const media = 'iframe, video, audio, object, embed';
  const originals = body.querySelectorAll<HTMLElement>(media);
  ghost.querySelectorAll(media).forEach((el, index) => {
    const original = originals[index];
    const box = body.ownerDocument.createElement('span');
    const style = getComputedStyle(original);
    Object.assign(box.style, {
      display: style.display === 'inline' ? 'inline-block' : style.display,
      width: `${original.offsetWidth}px`,
      height: `${original.offsetHeight}px`,
      margin: style.margin,
    });
    el.replaceWith(box);
  });
  return {
    ghost,
    left: body.offsetLeft,
    top: body.offsetTop,
    width: layoutSize(body, style)[0],
    hostWidth: layoutSize(host)[0],
    opacity: parseFloat(style.opacity),
    transform: style.transform,
  };
}

/**
 * Plays a swap after the content changed (motion rule 2): the ghost of the old content leaves and
 * the new content arrives in the direction of travel, both with a motion blur along the axis.
 * The host's width follows the new content. `host` must be positioned.
 */
export function playSwap(
  host: HTMLElement,
  body: HTMLElement,
  snap: SwapSnapshot,
  motion: SwapMotion,
): void {
  const { ghost } = snap;
  const { dir, axis, distance, duration, easing } = motion;
  Object.assign(ghost.style, {
    left: `${snap.left}px`,
    top: `${snap.top}px`,
    width: `${snap.width}px`,
  });
  // Only the newest old content leaves: earlier ghosts of a fast sweep would stack labels.
  host.querySelectorAll(':scope > .ruby-swap-ghost').forEach((g) => g.remove());
  host.append(ghost);

  // Measure the new width with the running tween gone, or it reads the tween's current width.
  cancelAnimations(host);
  const hostWidth = layoutSize(host)[0];
  if (Math.abs(hostWidth - snap.hostWidth) > 0.5) {
    host.animate([{ width: `${snap.hostWidth}px` }, { width: `${hostWidth}px` }], {
      duration,
      easing: RUBY_EASE.io,
    });
  }

  const translate = axis === 'x' ? 'translateX' : 'translateY';
  const offset = (sign: number) => `${translate}(calc(${distance} * ${sign}))`;
  const [away, hidden] =
    dir !== 0
      ? [
          { transform: offset(-dir), opacity: 0 },
          { transform: offset(dir), opacity: 0 },
        ]
      : [
          { opacity: 0, filter: 'blur(3px)' },
          { opacity: 0, filter: 'blur(3px)' },
        ];
  const shown = dir !== 0 ? { transform: 'none', opacity: 1 } : { opacity: 1, filter: 'blur(0)' };
  // The ghost leaves from where the old content was, even if it was still arriving.
  const leaving = {
    ...shown,
    opacity: snap.opacity,
    ...(dir !== 0 && snap.transform !== 'none' && { transform: snap.transform }),
  };

  ghost
    .animate([leaving, away], { duration: duration * 0.75, easing, fill: 'forwards' })
    .finished.then(
      () => ghost.remove(),
      () => ghost.remove(),
    );
  cancelAnimations(body);
  body.animate([hidden, shown], { duration, easing });
  if (dir !== 0) {
    motionBlur(ghost, duration * 0.75, 1.2, axis);
    motionBlur(body, duration, 1.2, axis);
  }
}
