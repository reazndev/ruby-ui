import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type RubyMeasure, RubySizes } from './sizes';

describe('RubySizes.schedule', () => {
  let frames: FrameRequestCallback[];

  beforeEach(() => {
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
  });
  afterEach(() => vi.unstubAllGlobals());

  const flush = () => frames.splice(0).forEach((cb) => cb(0));

  it('runs every read before any write, once per job, in one frame', () => {
    const sizes = new RubySizes();
    const log: string[] = [];
    const job =
      (name: string): RubyMeasure =>
      () => {
        log.push(`read ${name}`);
        return () => log.push(`write ${name}`);
      };
    const a = job('a');
    sizes.schedule(a);
    sizes.schedule(job('b'));
    sizes.schedule(a);
    expect(frames).toHaveLength(1);
    flush();
    expect(log).toEqual(['read a', 'read b', 'write a', 'write b']);
  });

  it('drops a cancelled job', () => {
    const sizes = new RubySizes();
    const job = vi.fn();
    sizes.schedule(job);
    sizes.cancel(job);
    flush();
    expect(job).not.toHaveBeenCalled();
  });

  it('keeps measuring when one job throws', () => {
    vi.stubGlobal('reportError', vi.fn());
    const sizes = new RubySizes();
    const write = vi.fn();
    sizes.schedule(() => {
      throw new Error('broken');
    });
    sizes.schedule(() => write);
    flush();
    expect(write).toHaveBeenCalledOnce();
    expect(reportError).toHaveBeenCalledOnce();
  });
});
