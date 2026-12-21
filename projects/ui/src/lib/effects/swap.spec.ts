import { expect, it } from 'vitest';

import { inertCopy, playSwap, snapshotSwap } from './swap';
import { requireElement } from '../foundations/targets';

it('keeps a leaving panel out of radio groups and removes duplicate ids and media', () => {
  const host = document.createElement('div');
  host.innerHTML =
    '<div id="panel"><input type="radio" name="size" checked id="large"><iframe></iframe><video></video></div>';
  const { ghost } = snapshotSwap(host, requireElement(host.firstElementChild, HTMLElement));
  host.append(ghost);
  expect(host.querySelector('input')!.checked).toBe(true);
  expect(ghost.id).toBe('');
  expect(ghost.querySelector('[id], [name], iframe, video')).toBeNull();
});

it('keeps the live choice of a radio group when a checked copy joins the page', () => {
  const form = document.createElement('form');
  form.innerHTML =
    '<label><input type="radio" name="size" checked></label><input type="radio" name="size">';
  const [old, next] = form.querySelectorAll('input');
  const copy = inertCopy(old);
  const wrapped = inertCopy(requireElement(old.parentElement, HTMLElement));
  next.checked = true;
  form.append(copy, wrapped);
  expect(next.checked).toBe(true);
});

it('keeps SVG paint references local to the outgoing copy', () => {
  const host = document.createElement('div');
  host.innerHTML =
    '<svg><linearGradient id="ink"></linearGradient><path fill="url(#ink)"></path></svg>';
  const { ghost } = snapshotSwap(host, host);
  const id = ghost.querySelector('linearGradient')!.id;
  expect(id).not.toBe('ink');
  expect(ghost.querySelector('path')!.getAttribute('fill')).toBe(`url(#${id})`);
});

it('keeps the outgoing grid out of layout without moving the live grid', () => {
  const host = document.createElement('div');
  const grid = document.createElement('div');
  grid.style.position = 'relative';
  host.append(grid);
  const { ghost } = snapshotSwap(host, grid);
  expect(ghost.style.position).toBe('absolute');
  expect(grid.style.position).toBe('relative');
});

/** Gives a jsdom element a laid-out size, which `layoutSize` reads from its computed style. */
function sized(el: HTMLElement, width: number, height: number): void {
  el.style.setProperty('width', `${width}px`);
  el.style.setProperty('height', `${height}px`);
  Object.defineProperty(el, 'offsetWidth', { configurable: true, value: width });
  Object.defineProperty(el, 'offsetHeight', { configurable: true, value: height });
}

/** Records the keyframes an element plays; jsdom has no Web Animations. */
function recorded(el: HTMLElement): Keyframe[][] {
  const calls: Keyframe[][] = [];
  const animation = { finished: Promise.resolve() };
  Object.defineProperty(el, 'animate', {
    configurable: true,
    value: (frames: Keyframe[]) => {
      calls.push(frames);
      return animation;
    },
  });
  return calls;
}

it('eases the host to a longer, taller label in both axes, and only the width by default', () => {
  expect.hasAssertions();
  const motion = { dir: 0, axis: 'x' as const, distance: '8px', duration: 200, easing: 'ease' };
  const host = document.createElement('div');
  const body = document.createElement('span');
  host.append(body);
  recorded(body);

  for (const animateHeight of [true, false]) {
    sized(host, 60, 20);
    const snap = snapshotSwap(host, body);
    recorded(snap.ghost);
    const hostFrames = recorded(host);
    sized(host, 140, 40);
    playSwap(host, body, snap, { ...motion, animateHeight });
    expect(hostFrames).toEqual([
      [
        { boxSizing: 'border-box', width: '60px', ...(animateHeight && { height: '20px' }) },
        { boxSizing: 'border-box', width: '140px', ...(animateHeight && { height: '40px' }) },
      ],
    ]);
  }
});
