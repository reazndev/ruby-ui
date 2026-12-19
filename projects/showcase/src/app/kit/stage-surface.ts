import { computed, Injectable, signal } from '@angular/core';
import { type RubyLayerLevel } from '@reazndev/ruby-ui';
import { withStorage } from '@showcase/preferences';

/** What example stages are painted with: the dotted ground, or one of the four layers. */
export type StageSurface = 'dots' | RubyLayerLevel;

/** `key` is the value as text, for menus and storage. */
export const STAGE_SURFACES: ReadonlyArray<{ value: StageSurface; key: string; label: string }> = [
  { value: 'dots', key: 'dots', label: 'Dotted' },
  { value: -2, key: '-2', label: 'Well (−2)' },
  { value: -1, key: '-1', label: 'Field (−1)' },
  { value: 0, key: '0', label: 'Ground (0)' },
  { value: 1, key: '1', label: 'Raised (+1)' },
];

const KEY = 'sc-stage-surface';

function load(): StageSurface {
  const saved = withStorage((storage) => storage.getItem(KEY));
  return STAGE_SURFACES.find((s) => s.key === saved)?.value ?? 'dots';
}

/** One surface for every example stage, kept across visits. */
@Injectable({ providedIn: 'root' })
export class ScStageSurface {
  readonly value = signal<StageSurface>(load());
  readonly current = computed(
    () => STAGE_SURFACES.find((s) => s.value === this.value()) ?? STAGE_SURFACES[0],
  );

  /** Picks a surface by its key. */
  set(key: string | null | undefined): void {
    const surface = STAGE_SURFACES.find((s) => s.key === key);
    if (!surface) {
      return;
    }
    this.value.set(surface.value);
    withStorage((storage) => storage.setItem(KEY, surface.key));
  }
}
