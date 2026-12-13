import { Injectable, signal } from '@angular/core';
import { RubyLayerLevel } from '@reazndev/ruby-ui';

/** What example stages are painted with: the dotted ground, or one of the four layers. */
export type StageSurface = 'dots' | RubyLayerLevel;

export const STAGE_SURFACES: readonly { value: StageSurface; label: string }[] = [
  { value: 'dots', label: 'Dotted' },
  { value: -2, label: 'Well (−2)' },
  { value: -1, label: 'Field (−1)' },
  { value: 0, label: 'Ground (0)' },
  { value: 1, label: 'Raised (+1)' },
];

const KEY = 'sc-stage-surface';

function load(): StageSurface {
  try {
    const saved = localStorage.getItem(KEY);
    return STAGE_SURFACES.find((s) => String(s.value) === saved)?.value ?? 'dots';
  } catch {
    // Storage can be unavailable in private browsing.
    return 'dots';
  }
}

/** One surface for every example stage, kept across visits. */
@Injectable({ providedIn: 'root' })
export class ScStageSurface {
  readonly value = signal<StageSurface>(load());

  set(surface: StageSurface | null): void {
    if (surface === null) return;
    this.value.set(surface);
    try {
      localStorage.setItem(KEY, String(surface));
    } catch {
      // Storage blocked: the surface lasts for this visit only.
    }
  }
}
