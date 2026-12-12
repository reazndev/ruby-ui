import { Provider } from '@angular/core';
import { RubyAnnouncer, RubyHotkeys } from '@reazndev/ruby-ui';

/**
 * Providers for a preview that shows a component with app-wide side effects (the save bar binds
 * ⌘S and Escape and speaks to screen readers): inside the preview those go nowhere, so the page
 * keeps its keys and a screen reader hears nothing from a card.
 */
export const MUTED: Provider[] = [
  { provide: RubyHotkeys, useValue: { bind: () => () => undefined } },
  { provide: RubyAnnouncer, useValue: { polite: () => Promise.resolve(), assertive: () => Promise.resolve(), announce: () => Promise.resolve() } },
];
