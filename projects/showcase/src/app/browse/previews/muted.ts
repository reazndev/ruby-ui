import { type Provider } from '@angular/core';
import { RubyHotkeys } from '@reazndev/ruby-ui/patterns';
import { RubyAnnouncer } from '@reazndev/ruby-ui/services';

/**
 * Providers for a preview that shows a component with app-wide side effects (the save bar binds
 * ⌘S and Escape and speaks to screen readers): inside the preview those go nowhere, so the page
 * keeps its keys and a screen reader hears nothing from a card.
 */
export const MUTED: Provider[] = [
  { provide: RubyHotkeys, useValue: { bind: () => () => undefined } },
  {
    provide: RubyAnnouncer,
    useValue: {
      polite: () => Promise.resolve(),
      assertive: () => Promise.resolve(),
      announce: () => Promise.resolve(),
    },
  },
];
