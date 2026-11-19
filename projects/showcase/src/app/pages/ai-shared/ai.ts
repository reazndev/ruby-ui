import { DestroyRef, inject } from '@angular/core';
import { RuButton, RuIcon, RuIconButton } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

/** Imports shared by the AI pages. */
export const AI_IMPORTS = [SC_KIT, RuIcon, RuButton, RuIconButton] as const;

/** Shared demo styles: a stage that fills its version box. */
export const AI_STYLES = `
  .ai-fill { width: 100%; min-width: 0; }
  .ai-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .ai-muted { color: var(--fg-3); font-size: 13px; }
`;

export const DEMO_ANSWER = `Ground the composer on a **−2 tray** and raise the card one step, so the send button can sit in the notch.

- The text box grows with each line, up to about ten lines.
- Enter sends, \`Shift+Enter\` starts a new line.
- While an answer streams, send turns into stop.

\`\`\`html
<ru-prompt-composer [streaming]="busy()" (send)="ask($event)" (stop)="cancel()" />
\`\`\`

That keeps one primary action on screen at all times.`;

export const DEMO_SHORT = `Sent. The answer streams in **word by word**, and send turns into stop until it ends.`;

export const DEMO_THOUGHTS =
  'The user wants the layout rules. Start with the layers, then the keyboard model, then a short code sample. The notch only reads if the tray shows through it, so mention the gap. Keep it brief.';

/** Chunks a text the way a model streams it: one to three short tokens at a time. */
function chunks(text: string): string[] {
  const tokens = text.match(/\s*[^\s]{1,5}|\s+/g) ?? [];
  const out: string[] = [];
  for (let i = 0; i < tokens.length; ) {
    const n = 1 + Math.floor(Math.random() * 3);
    out.push(tokens.slice(i, i + n).join(''));
    i += n;
  }
  return out;
}

export interface FakeStream {
  /** Resolves when the whole text has arrived or the stream was stopped. */
  readonly done: Promise<void>;
  stop(): void;
}

/**
 * Plays `text` into `onText` like a model stream: variable gaps between chunks, short bursts and
 * the odd pause while it "thinks". Calls `onText` with everything received so far.
 */
export function fakeStream(text: string, onText: (soFar: string) => void, pace = 1): FakeStream {
  const parts = chunks(text);
  let soFar = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  let finish!: () => void;
  const done = new Promise<void>((resolve) => (finish = resolve));
  const next = (i: number) => {
    if (i >= parts.length) return finish();
    soFar += parts[i];
    onText(soFar);
    const r = Math.random();
    const gap = r < 0.12 ? 0 : r > 0.95 ? 260 + Math.random() * 220 : 22 + Math.random() * 60;
    timer = setTimeout(() => next(i + 1), gap * pace);
  };
  timer = setTimeout(() => next(0), 120 * pace);
  return {
    done,
    stop: () => {
      clearTimeout(timer);
      finish();
    },
  };
}

/** Stops every stream a page started when the page goes away. */
export function streamsOfPage(): (s: FakeStream) => FakeStream {
  const live = new Set<FakeStream>();
  inject(DestroyRef).onDestroy(() => live.forEach((s) => s.stop()));
  return (s) => {
    live.add(s);
    s.done.then(() => live.delete(s));
    return s;
  };
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
