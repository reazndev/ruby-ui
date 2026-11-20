import { DOCUMENT, Injectable, inject } from '@angular/core';

/** The user input behind a change, with the point it came from in client px. */
export interface DotCause {
  /** A pointer (click, tap, hover) caused it; otherwise a key did. */
  readonly pointer: boolean;
  readonly x: number;
  readonly y: number;
}

/**
 * Pointer events that can cause a change: press, release, hover and leave. `pointermove` is left
 * out on purpose: it fires on every frame while the mouse travels, so a timer change that renders
 * during any mouse movement would be taken for a touch.
 */
const POINTER_EVENTS = ['pointerdown', 'pointerup', 'click', 'pointerover', 'pointerout'] as const;

type Noted = { pointer: true; x: number; y: number } | { pointer: false };

/**
 * Tells a dot grid which input, if any, caused the frame it is about to show, so the default
 * transition can start where the user acted.
 *
 * Every input event is noted in the capture phase and forgotten two macrotasks later. Angular
 * renders the result of an event in a task it schedules from the handler, which runs after the
 * capture phase, so that render still sees the note; a timer or a data update renders with none.
 */
@Injectable({ providedIn: 'root' })
export class RuDotCause {
  private readonly doc = inject(DOCUMENT);
  private noted: Noted | null = null;

  constructor() {
    const win = this.doc.defaultView;
    if (!win) return;
    const note = (next: Noted) => {
      this.noted = next;
      win.setTimeout(() => win.setTimeout(() => this.noted === next && (this.noted = null)));
    };
    const options = { capture: true, passive: true };
    for (const type of POINTER_EVENTS) {
      this.doc.addEventListener(
        type,
        (e: MouseEvent) => {
          // A click fired by Enter or Space has no pointer behind it; the keydown already counts.
          if (e.type === 'click' && e.detail === 0) return;
          note({ pointer: true, x: e.clientX, y: e.clientY });
        },
        options,
      );
    }
    this.doc.addEventListener('keydown', () => note({ pointer: false }), options);
  }

  /** The input behind the change being rendered now, or null when a timer or data caused it. */
  current(): DotCause | null {
    const noted = this.noted;
    if (!noted) return null;
    if (noted.pointer) return noted;
    // A key acts where focus is once the key has been handled, such as the item an arrow moved to.
    const rect = this.doc.activeElement?.getBoundingClientRect();
    return rect ? { pointer: false, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null;
  }
}
