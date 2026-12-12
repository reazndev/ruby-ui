import { RUBY_EASE } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';

/** The old content of a slot, cloned and measured right before the slot changes. */
export interface SwapSnapshot {
  ghost: HTMLElement;
  left: number;
  top: number;
  width: number;
  hostWidth: number;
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

/** Clones `body` (the element that holds the slot's content) before its content changes. */
export function snapshotSwap(host: HTMLElement, body: HTMLElement): SwapSnapshot {
  const ghost = body.cloneNode(true) as HTMLElement;
  ghost.classList.add('ruby-swap-ghost');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  return {
    ghost,
    left: body.offsetLeft,
    top: body.offsetTop,
    width: body.getBoundingClientRect().width,
    hostWidth: host.getBoundingClientRect().width,
  };
}

/**
 * Plays a swap after the content changed (motion rule 2): the ghost of the old content leaves and
 * the new content arrives in the direction of travel, both with a motion blur along the axis.
 * The host's width follows the new content. `host` must be positioned.
 */
export function playSwap(host: HTMLElement, body: HTMLElement, snap: SwapSnapshot, motion: SwapMotion): void {
  const { ghost } = snap;
  const { dir, axis, distance, duration, easing } = motion;
  Object.assign(ghost.style, { left: `${snap.left}px`, top: `${snap.top}px`, width: `${snap.width}px` });
  host.append(ghost);

  const hostWidth = host.getBoundingClientRect().width;
  host.getAnimations().forEach((a) => a.cancel());
  if (Math.abs(hostWidth - snap.hostWidth) > 0.5) {
    host.animate([{ width: `${snap.hostWidth}px` }, { width: `${hostWidth}px` }], { duration, easing: RUBY_EASE.io });
  }

  const translate = axis === 'x' ? 'translateX' : 'translateY';
  const offset = (sign: number) => `${translate}(calc(${distance} * ${sign}))`;
  const [away, hidden] = dir
    ? [{ transform: offset(-dir), opacity: 0 }, { transform: offset(dir), opacity: 0 }]
    : [{ opacity: 0, filter: 'blur(3px)' }, { opacity: 0, filter: 'blur(3px)' }];
  const shown = dir ? { transform: 'none', opacity: 1 } : { opacity: 1, filter: 'blur(0)' };

  ghost
    .animate([shown, away], { duration: duration * 0.75, easing, fill: 'forwards' })
    .finished.then(() => ghost.remove(), () => ghost.remove());
  body.getAnimations().forEach((a) => a.cancel());
  body.animate([hidden, shown], { duration, easing });
  if (dir) {
    motionBlur(ghost, duration * 0.75, 1.2, axis);
    motionBlur(body, duration, 1.2, axis);
  }
}
