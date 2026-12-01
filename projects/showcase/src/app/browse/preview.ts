import { Injectable, Signal, Type, effect, inject, signal, untracked } from '@angular/core';
import { RuMotion } from '@reazndev/ruby-ui';

/**
 * The preview contract. A preview is a small standalone component that shows one component in
 * motion inside a browse card. The card provides `PreviewState`; the preview calls `previewLoop`
 * from its constructor with the states to cycle through. Register it in `previews.ts`.
 */
export interface PreviewEntry {
  load: () => Promise<Type<unknown>>;
  /** Card size in the bento: `wide` spans two columns. Default: one column. */
  size?: 'wide';
}

/** Provided by each browse card. `playing` is true while the card is on screen and motion is on. */
@Injectable()
export class PreviewState {
  readonly playing = signal(false);
  /** The card's stage: overlays in a preview attach here instead of the page body. */
  readonly stage = signal<HTMLElement | null>(null);
}

/** One state change. Returns how long the new state stays, in ms at speed ×1, or nothing for the default. */
export type PreviewStep = () => number | void;

/** Default time each state stays on screen, in ms at speed ×1. */
export const PREVIEW_HOLD = 2200;

/**
 * Runs `steps` in a loop while the card plays: step 1 after one hold, then step 2, …, then step 0
 * again. Step 0 is the resting state the preview shows first. A step may return its own hold in ms
 * (typing runs faster than a toggle). Holds stretch with slow speeds so every move finishes; at
 * Instant, or off screen, the loop stands still where it is.
 * Call from an injection context (a preview's constructor).
 */
export function previewLoop(steps: readonly PreviewStep[], hold = PREVIEW_HOLD): void {
  const state = inject(PreviewState);
  const motion = inject(RuMotion);
  let index = 0;
  effect((onCleanup) => {
    if (!state.playing()) {
      // Back to rest when the card leaves view, so nothing (such as a portaled popover) stays open.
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

/** The card's stage element, for overlays that must open inside the card. */
export function previewStage(): Signal<HTMLElement | null> {
  return inject(PreviewState).stage;
}
