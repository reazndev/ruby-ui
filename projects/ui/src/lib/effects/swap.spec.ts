import { expect, it } from 'vitest';

import { snapshotSwap } from './swap';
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

it('keeps SVG paint references local to the outgoing copy', () => {
  const host = document.createElement('div');
  host.innerHTML =
    '<svg><linearGradient id="ink"></linearGradient><path fill="url(#ink)"></path></svg>';
  const { ghost } = snapshotSwap(host, host);
  const id = ghost.querySelector('linearGradient')!.id;
  expect(id).not.toBe('ink');
  expect(ghost.querySelector('path')!.getAttribute('fill')).toBe(`url(#${id})`);
});
