import {
  computed,
  DestroyRef,
  inject,
  type Signal,
  signal,
  type WritableSignal,
} from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { skeletonSamples } from '@reazndev/ruby-ui/feedback';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';

/** Imports shared by the disclosure and data display pages: the demo kit plus the live controls. */
export const DISP_IMPORTS = [LAY_IMPORTS, RubySegmented, RubyToggle, RubySwitch] as const;

/** Labelled controls in the settings row, on top of LAY_STYLES. */
const CONTROL_STYLES = `
  .controls { align-items: center; gap: 12px 20px; }
  .ctrl { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg-2); }
  .stack { display: grid; justify-items: start; gap: 20px; width: 100%; }
`;

export const DISP_STYLES = LAY_STYLES + CONTROL_STYLES;

export interface DemoLoad<T> {
  /** True while the fake request runs; a "Loading" switch can also hold it. */
  readonly loading: WritableSignal<boolean>;
  /** The data, or samples of the same shape until the first load lands. */
  readonly items: Signal<readonly T[]>;
}

/**
 * A fake first load for the auto skeleton: sample rows render under the bones, the real rows land
 * after `ms`. Later the page's "Loading" switch holds the skeleton over the real rows.
 */
export function demoLoad<T>(data: readonly T[], sample: T, ms = 1400): DemoLoad<T> {
  const loaded = signal<readonly T[] | null>(null);
  const loading = signal(true);
  const timer = setTimeout(() => {
    loaded.set(data);
    loading.set(false);
  }, ms);
  inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  return { loading, items: computed(() => loaded() ?? skeletonSamples(data.length, sample)) };
}
