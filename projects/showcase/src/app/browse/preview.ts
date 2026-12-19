import { computed, effect, inject, Injectable, signal, type Type, untracked } from '@angular/core';
import { RubyMotion } from '@reazndev/ruby-ui';

/** Each gallery entry loads its own standalone preview on demand. */
export interface PreviewEntry {
  load: () => Promise<Type<unknown>>;
}

/** Provided by each browse card. `playing` is true while the card is on screen and motion is on. */
@Injectable()
export class PreviewState {
  private readonly motion = inject(RubyMotion);
  readonly visible = signal(false);
  readonly playing = computed(() => this.visible() && !this.motion.instant());
  readonly hovered = signal(false);
  readonly interacted = signal(false);
}

/** One state change. Returns how long the new state stays, in ms at speed ×1, or nothing for the default. */
export type PreviewStep = () => number | void;

/** Default time each state stays on screen, in ms at speed ×1. */
export const PREVIEW_HOLD = 2200;

/**
 * Begin at step zero and cycle while visible. Hover pauses the loop. Once someone uses a
 * control, leave their choice alone, even if they scroll away and come back.
 */
export function previewLoop(steps: readonly PreviewStep[], hold = PREVIEW_HOLD): void {
  const state = inject(PreviewState);
  const motion = inject(RubyMotion);
  let index = 0;
  effect((onCleanup) => {
    if (state.interacted() || state.hovered()) {
      return;
    }
    if (!state.playing()) {
      if (index !== 0) {
        index = 0;
        untracked(() => steps[0]());
      }
      return;
    }
    const stretch = Math.max(1, motion.factor());
    let timer = setTimeout(function tick() {
      index = (index + 1) % steps.length;
      timer = setTimeout(tick, (steps[index]() ?? hold) * stretch);
    }, hold * stretch);
    onCleanup(() => clearTimeout(timer));
  });
}

/** Steps that type `text` one letter at a time through `set`, then hold the whole text. */
export function typing(text: string, set: (value: string) => void, perLetter = 90): PreviewStep[] {
  return [...text].map((_, i) => () => {
    set(text.slice(0, i + 1));
    return i === text.length - 1 ? PREVIEW_HOLD : perLetter;
  });
}
